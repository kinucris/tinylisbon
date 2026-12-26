// TinyLisbon — câmara, ladrilhos, entrada, interface.
import { controles, telaCheia, virar } from './toque.js';
import { decode, prepareChunk, bridgeObjects, renderTile, makePalette, makeT, drawBuilding, pip, TS, KZ, CUTS } from './render.js';
import { CRAFTS, setFlag } from './aircraft.js';
import { Life } from './life.js';
import { loadTerrain, terreno, faixa, H } from './terrain.js';
import { Game } from './game.js';

// cada cidade tem a sua pasta, com cidade.js e data/ ao lado do index.html
const { CITY } = await import(new URL('cidade.js', document.baseURI).href);
const PLACES = CITY.lugares;
// mapa contínuo (o estado de São Paulo): várias entradas, os mesmos dados, só o que está perto é carregado
const CONT = !!CITY.continuo, DADOS = CITY.dados || 'data/';
setFlag(CITY.bandeira);

const LODS = [2, 1, 0.5, 0.25, 0.125, 0.0625, 0.03125];
const DETAIL_MIN = 0.5;           // abaixo disto usa a visão geral leve
const ZMIN = 1, ZMAX = 4;        // sem afastar: Lisboa vê-se sempre de perto
const $ = id => document.getElementById(id);
const TOQUE = matchMedia('(hover: none) and (pointer: coarse)').matches;
const cv = $('view'), ctx = cv.getContext('2d');

let info, life, game, ov, bridgeObjs, P = makePalette(false, CITY.interior), cityPat = null;
const chunkIdx = new Set();
const chunks = new Map();         // "ix_iy" -> {state, data}
const tiles = new Map();          // "p|tx|ty|night" -> canvas
const cam = { X: 0, Y: 0, z: 1.3 };
const S = { night: false, tilt: false, mode: 'free', keys: new Set(), anim: null, mouse: null, lastHash: 0 };

const W2I = (x, y, z = 0) => [x - y, (x + y) / 2 - z * KZ];
const I2W = (X, Y) => [Y + X / 2, Y - X / 2];
const LL2W = (lat, lon) => [(lon - info.lon0) * info.kx, (info.lat0 - lat) * info.ky];
const groundZ = (x, y) => H(x, y);
const lodFor = z => { for (const p of LODS) if (p <= z * 1.0001) return p; return LODS[LODS.length - 1]; };

// ------------------------------------------------------------ carregamento
async function boot() {
  let lj;
  if (CONT) {
    lj = await fetch(DADOS + 'mapa.json').then(r => r.json());
    for (const [i, a, b] of lj.colunas) for (let j = a; j < b; j++) chunkIdx.add(i + '_' + j);
    for (const [i, j, n] of lj.pacotes) for (let a = i; a < i + n; a++) for (let b = j; b < j + n; b++) pacote.set(a + '_' + b, [i, j, n]);
    celulas = new Set(lj.vida.map(c => c.join('_')));
  } else {
    let ob;
    [lj, ob] = await Promise.all([fetch(DADOS + 'life.json').then(r => r.json()), fetch(DADOS + 'overview.bin').then(r => r.arrayBuffer())]);
    for (const [ix, iy] of lj.chunks) chunkIdx.add(ix + '_' + iy);
    ov = decode(ob); ov.objs = [];
    ov.ground.sort((a, b) => (a.kind === 1 ? -1 : 0) - (b.kind === 1 ? -1 : 0));
  }
  info = lj.info;
  await loadTerrain(info.world, info.relevo, DADOS);
  bridgeObjs = bridgeObjects(lj.bridges);
  const lms = CITY.monumentos ? CITY.monumentos(LL2W) : [];
  for (const o of lms) { CUTS.push([o.x, o.y, o.cut]); bridgeObjs.push(o); }
  for (const b of lj.bridges) for (const t of b.towers) CUTS.push([t[0], t[1], 30]);
  life = new Life(lj, CITY);
  if (CONT) life.dentro = dentro;
  life.craft = localStorage.getItem(CITY.chave + '.aeronave') || 'biplano';
  game = new Game({ life, city: CITY, places: PLACES, LL2W, W2I, chunks, info, toast, openCard, flyTo, S, cam });
  life.after = (g, T, v) => game.draw(g, T, v);
  game.lms = lms;
  window.tl = { life, game, cam, S, info };
  makeCityPattern();
  setupPins(lj);
  buildMinimap();
  if (!await applyHash()) { const [la, lo, z] = CITY.inicio, [x, y] = LL2W(la, lo); await terreno(x - 500, y - 500, x + 500, y + 500); [cam.X, cam.Y] = W2I(x, y, H(x, y)); cam.z = z; }
  const q = new URLSearchParams(location.search);
  if (q.has('noite')) toggleNight();
  if (q.has('maquete')) toggleTilt();
  if (q.has('voar')) setTimeout(toggleFly, 300);
  if (q.has('eletrico')) toggleTram();
  if (q.has('colecao')) game.openPanel();
  requestAnimationFrame(frame);
  if (CONT) {
    fetch(DADOS + 'trilhos.json').then(r => r.json()).then(t => life.setRail(t));
    fetch(DADOS + 'nomes.json').then(r => r.json()).then(addNames);
  } else fetch(DADOS + 'net.json').then(r => r.json()).then(net => { life.setNet(net); });
}

const dentro = (x, y) => chunkIdx.has(Math.floor((x - info.gx0) / info.chunk) + '_' + Math.floor((y - info.gy0) / info.chunk));
// ponto do chão no centro do ecrã
function centro() {
  let [x, y] = I2W(cam.X, cam.Y);
  for (let k = 0, x0 = x, y0 = y; k < 4; k++) { const d = H(x, y) * KZ; x = x0 + d; y = y0 + d; }
  return [x, y];
}

// #x,y,zoom em metros; no mapa contínuo com um 4.º número. Os links antigos de Dois Córregos usavam outra origem.
async function applyHash() {
  const h = location.hash.slice(1).split(',').map(Number);
  if (h.length !== 3 && h.length !== 4 || !h.every(isFinite)) return false;
  if (h.length === 3 && CITY.antigo) { const a = CITY.antigo; [h[0], h[1]] = LL2W(a.lat0 - h[1] / a.ky, a.lon0 + h[0] / a.kx); }
  if (CONT && !dentro(h[0], h[1])) return false;
  await terreno(h[0] - 500, h[1] - 500, h[0] + 500, h[1] + 500);
  const [X, Y] = W2I(h[0], h[1], H(h[0], h[1])); cam.X = X; cam.Y = Y; cam.z = Math.max(ZMIN, Math.min(ZMAX, h[2]));
  return true;
}
addEventListener('hashchange', () => { if (info) applyHash(); });

// Mapa contínuo: os blocos vêm em pacotes de n×n (pipeline/pacotes.py). Guardam-se os últimos por abrir,
// porque quem voa pede a seguir os vizinhos do mesmo pacote.
const pacote = new Map(), abertos = new Map();
function lerBloco(key, ix, iy) {
  if (!CONT) return fetch(`${DADOS}c/${key}.bin`).then(r => r.arrayBuffer());
  const [i, j, n] = pacote.get(key), nome = i + '_' + j + '_' + n;
  let p = abertos.get(nome);
  abertos.delete(nome);
  if (!p) (p = fetch(`${DADOS}c/${nome}.bin`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); })).catch(() => abertos.delete(nome));
  abertos.set(nome, p);
  if (abertos.size > 40) abertos.delete(abertos.keys().next().value);
  return p.then(b => {
    const t = new Uint32Array(b, 0, n * n), q = (ix - i) * n + iy - j;
    let o = n * n * 4;
    for (let k = 0; k < q; k++) o += t[k];
    return b.slice(o, o + t[q]);
  });
}

function loadChunk(key) {
  const c = { state: 'loading', data: null };
  chunks.set(key, c);
  trimChunks();
  const [ix, iy] = key.split('_').map(Number);
  const cx = info.gx0 + ix * info.chunk, cy = info.gy0 + iy * info.chunk;
  Promise.all([lerBloco(key, ix, iy), terreno(cx - 200, cy - 200, cx + 1200, cy + 1200)]).then(([b]) => {
    if (CONT) for (const o of game.lms) if (o.x > cx - 300 && o.x < cx + 1300 && o.y > cy - 300 && o.y < cy + 1300) o.assenta();
    c.data = prepareChunk(decode(b), ix, iy); c.state = 'ready';
  }).catch(() => { c.state = 'error'; c.data = { ground: [], lines: [], objs: [], base: { pts: [0, 0], z: [0] } }; });
}

// trânsito e pássaros por células de 20 km: entram ao chegar a 5 km, saem a 12 km
let celulas = null, celT = 0;
const CEL = 20000, vivas = new Set();
function celulasPerto(now) {
  if (!CONT || now - celT < 500) return;
  celT = now;
  const [x, y] = life.player ? [life.player.x, life.player.y] : centro();
  const longe = (i, j) => Math.hypot(Math.max(i * CEL - x, 0, x - (i + 1) * CEL), Math.max(j * CEL - y, 0, y - (j + 1) * CEL));
  terreno(x - 3000, y - 3000, x + 3000, y + 3000);
  for (let i = Math.floor(x / CEL) - 1; i <= Math.floor(x / CEL) + 1; i++) for (let j = Math.floor(y / CEL) - 1; j <= Math.floor(y / CEL) + 1; j++) {
    const k = i + '_' + j;
    if (!celulas.has(k) || vivas.has(k) || longe(i, j) > 5000) continue;
    vivas.add(k);
    fetch(`${DADOS}v/${k}.json`).then(r => r.json()).then(c => { if (vivas.has(k)) life.addCell(k, c); }, () => vivas.delete(k));
  }
  for (const k of vivas) if (longe(...k.split('_').map(Number)) > 12000) { vivas.delete(k); life.dropCell(k); }
}

// Guarda só os blocos perto da câmara: num mapa grande, ficar com todos enche a memória.
// 1 px² do ecrã a zoom z cobre 1/z² m² de mundo, por isso o limite cresce com o que está à vista.
function trimChunks() {
  const C = info.chunk, vis = innerWidth * innerHeight / (cam.z * cam.z) / (C * C), cap = Math.max(70, Math.ceil(vis * 2.5));
  if (chunks.size <= cap + 20) return;
  const [cx, cy] = I2W(cam.X, cam.Y);
  const far = [];
  for (const [k, c] of chunks) {
    if (c.state === 'loading') continue;
    const [ix, iy] = k.split('_').map(Number);
    far.push([Math.hypot(info.gx0 + (ix + 0.5) * C - cx, info.gy0 + (iy + 0.5) * C - cy), k]);
  }
  far.sort((a, b) => b[0] - a[0]);
  for (const [, k] of far.slice(0, chunks.size - cap)) chunks.delete(k);
}

function tileChunks(p, tx, ty) {
  const X0 = tx * TS / p, X1 = X0 + TS / p;
  let Y0 = ty * TS / p, Y1 = Y0 + TS / p + 490;
  if (CONT) { const [a, b] = faixa(X0, X1, Y0, Y0 + TS / p, KZ); Y1 = Y0 + TS / p + b * KZ + 200; Y0 += a * KZ; }
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [X, Y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) {
    const [x, y] = I2W(X, Y);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const m = 160, C = info.chunk, out = [];
  let missing = false;
  for (let ix = Math.floor((x0 - m - info.gx0) / C); ix <= Math.floor((x1 + m - info.gx0) / C); ix++) {
    for (let iy = Math.floor((y0 - m - info.gy0) / C); iy <= Math.floor((y1 + m - info.gy0) / C); iy++) {
      const k = ix + '_' + iy;
      if (!chunkIdx.has(k)) continue;
      const c = chunks.get(k);
      if (!c) { loadChunk(k); missing = true; continue; }
      if (c.state === 'loading') { missing = true; continue; }
      out.push(c.data);
    }
  }
  return missing ? null : out;
}

function tileKey(p, tx, ty) { return p + '|' + tx + '|' + ty + '|' + (S.night ? 1 : 0); }
function makeTile(p, tx, ty) {
  const detail = p >= DETAIL_MIN;
  const cs = detail ? tileChunks(p, tx, ty) : [ov];
  if (!cs) return false;
  const c = document.createElement('canvas'); c.width = c.height = TS;
  const g = c.getContext('2d', { willReadFrequently: true });
  let pat = null;
  if (!detail && cityPat) { pat = g.createPattern(cityPat, 'repeat'); pat.setTransform(new DOMMatrix().scale(1 / p)); }
  renderTile(g, { p, ox: tx * TS / p, oy: ty * TS / p, tx, ty, chunks: cs, objs: bridgeObjs, P, overview: !detail, cityPattern: pat, world: info.world, fields: CITY.interior, dentro });
  tiles.set(tileKey(p, tx, ty), c);
  if (tiles.size > 420) tiles.delete(tiles.keys().next().value);
  return true;
}

function makeCityPattern() {
  // textura de "cidade vista de longe": telhados, fachadas e ruas em pixels soltos
  const N = 16, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d');
  const cols = [[P.tile, 5], [P.tileDk, 3], [P.facade[0][0], 4], [P.facade[1][0], 2], [P.flat, 3], [P.facade[2][0], 1], [P.facade[4][0], 1], [P.resid, 5], [P.flatDk, 2]];
  const tot = cols.reduce((a, b) => a + b[1], 0);
  for (let i = 0; i < N * N; i++) {
    let r = ((Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1 + 1) % 1 * tot;
    let col = cols[0][0];
    for (const [cc, w] of cols) { if (r < w) { col = cc; break; } r -= w; }
    g.fillStyle = col; g.fillRect(i % N, (i / N) | 0, 1, 1);
  }
  cityPat = c;
}

// ---------------------------------------------------------------- quadro
let last = performance.now(), firstDone = false, frameErr = '';
// um erro num quadro não pode parar o jogo: regista-o uma vez e segue
function frame(now) {
  requestAnimationFrame(frame);
  try { drawFrame(now); } catch (e) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (e.message !== frameErr) { frameErr = e.message; console.error(e); }
  }
}
function drawFrame(now) {
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  stepCamera(dt);
  const p = lodFor(cam.z), s = cam.z / p;
  const W = Math.ceil(innerWidth / s) + 1, H = Math.ceil(innerHeight / s) + 1;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  cv.style.width = (W * s) + 'px'; cv.style.height = (H * s) + 'px';
  const left = Math.round(cam.X * p - innerWidth / s / 2), top = Math.round(cam.Y * p - innerHeight / s / 2);
  const ox = left / p, oy = top / p;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = CITY.interior ? P.campo : P.sea; ctx.fillRect(0, 0, W, H);
  const tx0 = Math.floor(left / TS), ty0 = Math.floor(top / TS), tx1 = Math.floor((left + W) / TS), ty1 = Math.floor((top + H) / TS);
  const need = [];
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = tiles.get(tileKey(p, tx, ty));
    const dx = tx * TS - left, dy = ty * TS - top;
    if (t) { ctx.drawImage(t, dx, dy); continue; }
    need.push([tx, ty, (tx - (tx0 + tx1) / 2) ** 2 + (ty - (ty0 + ty1) / 2) ** 2]);
    // reaproveita um nível mais grosso enquanto o fino não chega
    for (let k = 1; k <= 4; k++) {
      const q = p / 2 ** k; if (q < LODS[LODS.length - 1]) break;
      const f = 2 ** k, TX = Math.floor(tx / f), TY = Math.floor(ty / f);
      const c = tiles.get(tileKey(q, TX, TY));
      if (c) { const sz = TS / f; ctx.drawImage(c, (tx - TX * f) * sz, (ty - TY * f) * sz, sz, sz, dx, dy, TS, TS); break; }
    }
  }
  need.sort((a, b) => a[2] - b[2]);
  const t0 = performance.now();
  for (const [tx, ty] of need) { if (performance.now() - t0 > 14) break; makeTile(p, tx, ty); }
  const view = { p, s, W, H, ox, oy };
  life.mouse = S.mouse ? [S.mouse[0] / s, S.mouse[1] / s] : null;
  life.update(dt, view);
  game.update(dt, view);
  const T = makeT(ox, oy, p);
  life.occ = p >= 0.5 ? (x, y, z) => occlude(x, y, z, T, p) : null;
  life.draw(ctx, T, view, P);
  if (!firstDone && !need.length) { firstDone = true; $('status').classList.add('hide'); }
  $('status').textContent = need.length ? `Desenhando ${CITY.nome}… ${need.length}` : '';
  updatePins(view);
  drawMiniView(view);
  celulasPerto(now);
  updateHud();
  $('cnt').textContent = game.found.size + '/' + game.items.length;
  if (now - S.lastHash > 600 && S.mode === 'free' && !life.player) {
    S.lastHash = now;
    const [x2, y2] = centro();
    const h = `#${Math.round(x2)},${Math.round(y2)},${cam.z.toFixed(2)}${CONT ? ',1' : ''}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
}

function stepCamera(dt) {
  if (S.anim) {
    const a = S.anim; a.t += dt / a.d;
    const k = a.t >= 1 ? 1 : 1 - Math.pow(1 - a.t, 3);
    cam.X = a.X0 + (a.X1 - a.X0) * k; cam.Y = a.Y0 + (a.Y1 - a.Y0) * k;
    cam.z = Math.exp(Math.log(a.z0) + (Math.log(a.z1) - Math.log(a.z0)) * k);
    if (a.t >= 1) S.anim = null;
  }
  const pl = life && life.player;
  if (S.mode === 'tram' && S.follow) {
    const w = S.follow.path.at(S.follow.s, {});
    const [X, Y] = W2I(w.x, w.y, w.z + 2);
    const f = Math.min(1, dt * 3);
    cam.X += (X - cam.X) * f; cam.Y += (Y - cam.Y) * f;
  } else if (pl) {
    const k = S.keys;
    const L = k.has('ArrowLeft') || k.has('a'), R = k.has('ArrowRight') || k.has('d'), U = k.has('ArrowUp') || k.has('w'), D = k.has('ArrowDown') || k.has('s');
    pl.steer = S.stick ? virar(S.stick, pl.hd) : (R ? 1 : 0) - (L ? 1 : 0);
    pl.thr = S.sobe || (U ? 1 : 0) - (D ? 1 : 0);
    const [X, Y] = W2I(pl.x, pl.y, pl.z);
    const f = Math.min(1, dt * 4);
    cam.X += (X - cam.X) * f; cam.Y += (Y - cam.Y) * f;
    pl.boost = k.has('Shift');
    const zt = Math.max(ZMIN, Math.min(2.6, 2.6 * Math.pow(40 / Math.max(40, pl.z - pl.zg), 0.6)));
    cam.z = Math.exp(Math.log(cam.z) + (Math.log(zt) - Math.log(cam.z)) * Math.min(1, dt * 1.5));
  } else if (!S.anim) {
    const k = S.keys, sp = 600 * dt / cam.z;
    if (k.has('ArrowLeft') || k.has('a')) cam.X -= sp;
    if (k.has('ArrowRight') || k.has('d')) cam.X += sp;
    if (k.has('ArrowUp') || k.has('w')) cam.Y -= sp;
    if (k.has('ArrowDown') || k.has('s')) cam.Y += sp;
  }
  const w = info.world;
  const xs = [w[0] - w[3], w[2] - w[1]], ys = [(w[0] + w[1]) / 2, (w[2] + w[3]) / 2];
  cam.X = Math.max(xs[0], Math.min(xs[1], cam.X)); cam.Y = Math.max(ys[0] - 3000, Math.min(ys[1] + 2000, cam.Y));
  // no mapa contínuo a câmara não passeia sobre o papel
  if (CONT && !pl && !S.anim) { if (dentro(...centro())) S.ok = [cam.X, cam.Y]; else if (S.ok) [cam.X, cam.Y] = S.ok; }
}

// redesenha por cima de um veículo os prédios que o escondem de quem olha
// (raio de (x, y, z) na direção do observador: +x, +y e para cima)
function occlude(x, y, z, T, p) {
  const C = info.chunk, reach = Math.max(0, groundZ(x, y) + 110 - z) * KZ;
  if (reach <= 0) return;
  const seen = new Set(), hits = [];
  for (let t = 0; t <= reach + 40; t += 20) {
    const gx = Math.floor((x + t) / 40), gy = Math.floor((y + t) / 40);
    for (const [ci, cj] of [[gx, gy], [gx + 1, gy], [gx, gy + 1]]) {
      const ch = chunks.get(Math.floor((ci * 40 - info.gx0) / C) + '_' + Math.floor((cj * 40 - info.gy0) / C));
      if (!ch || ch.state !== 'ready' || !ch.data.grid) continue;
      const list = ch.data.grid.get(ci * 65536 + cj);
      if (!list) continue;
      for (const b of list) {
        if (seen.has(b) || b.zt <= z) continue;
        seen.add(b);
        const bb = b.bb, tMax = Math.min(reach, (b.zt - z) * KZ);
        if (bb[2] < x || bb[3] < y || bb[0] > x + tMax || bb[1] > y + tMax) continue;
        for (let s = 0.8; s <= tMax; s += 1.2) {
          const px = x + s, py = y + s;
          if (px < bb[0] || py < bb[1] || px > bb[2] || py > bb[3]) continue;
          const zr = z + s / KZ;
          if (zr >= b.zb && zr <= b.zt && pip(b.rings, px, py)) { hits.push(b); break; }
        }
      }
    }
  }
  if (!hits.length) return;
  // o prédio redesenhado não pode tapar os que estão à frente dele: redesenha-os também
  const all = new Set(hits);
  for (const h of hits) {
    const bb = h.bb, ib = h.ib;
    for (let ci = Math.floor(bb[0] / 40); ci <= Math.floor((bb[2] + 80) / 40); ci++) for (let cj = Math.floor(bb[1] / 40); cj <= Math.floor((bb[3] + 80) / 40); cj++) {
      const ch = chunks.get(Math.floor((ci * 40 - info.gx0) / C) + '_' + Math.floor((cj * 40 - info.gy0) / C));
      const list = ch && ch.data && ch.data.grid && ch.data.grid.get(ci * 65536 + cj);
      if (!list) continue;
      for (const o of list) if (o.depth > h.depth && o.ib[0] < ib[2] && o.ib[2] > ib[0] && o.ib[1] < ib[3] && o.ib[3] > ib[1]) all.add(o);
    }
  }
  [...all].sort((a, b) => a.depth - b.depth).forEach(o => drawBuilding(ctx, o, T, p, P));
}

function flyTo(x, y, z = 2, d = 1.4) {
  const [X, Y] = W2I(x, y, H(x, y));
  if (Math.hypot(X - cam.X, Y - cam.Y) > 15000) {        // longe demais para deslizar: chega já perto
    S.anim = null; S.ok = null;
    Promise.resolve(terreno(x - 1000, y - 1000, x + 1000, y + 1000)).then(() => { [cam.X, cam.Y] = W2I(x, y, H(x, y)); cam.z = z; });
    return;
  }
  S.anim = { X0: cam.X, Y0: cam.Y, z0: cam.z, X1: X, Y1: Y, z1: z, t: 0, d };
}

// ------------------------------------------------------------- entrada
const ptrs = new Map();
let pinch = null;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); S.anim = null; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; } });
cv.addEventListener('pointermove', e => {
  S.mouse = [e.clientX, e.clientY];
  const prev = ptrs.get(e.pointerId);
  if (!prev) return;
  if (ptrs.size === 2 && pinch) {
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    const [a, b] = [...ptrs.values()];
    cam.z = Math.max(ZMIN, Math.min(ZMAX, pinch.z * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d));
    return;
  }
  if (!life.player) { cam.X -= (e.clientX - prev[0]) / cam.z; cam.Y -= (e.clientY - prev[1]) / cam.z; }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
});
const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('pointerleave', () => { S.mouse = null; });
cv.addEventListener('wheel', e => {
  e.preventDefault(); S.anim = null;
  const f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
  const nz = Math.max(ZMIN, Math.min(ZMAX, cam.z * f));
  if (!life.player) {
    const mx = e.clientX - innerWidth / 2, my = e.clientY - innerHeight / 2;
    cam.X += mx / cam.z - mx / nz; cam.Y += my / cam.z - my / nz;
  }
  cam.z = nz;
}, { passive: false });
cv.addEventListener('dblclick', e => {
  const mx = e.clientX - innerWidth / 2, my = e.clientY - innerHeight / 2;
  const [x, y] = I2W(cam.X + mx / cam.z, cam.Y + my / cam.z);
  flyTo(x, y, Math.min(ZMAX, cam.z * 2), 0.6);
});
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') { if (e.key === 'Escape') e.target.blur(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Tab'].includes(k)) e.preventDefault();
  if (e.repeat && !['+', '=', '-'].includes(k)) return;
  S.keys.add(k);
  if (game.panelOpen()) { if (k === 'Escape' || k === 'c') game.closePanel(); else game.panelKey(k); return; }
  if (life.player) {
    const pl = life.player;
    if (k === 'r') return life.maneuver('roll');
    if (k === 'l') return life.maneuver('loop');
    if (k === '5' && CONT) { pl.mult = 10; return toast('Velocidade de cruzeiro: 10×, para ir de cidade em cidade'); }
    if (['1', '2', '3', '4'].includes(k)) { pl.mult = +k; return toast(`Velocidade ${k}×`); }
    if (k === 'v') return trocaAeronave();
  }
  if (k === 'p') toggleFly();
  else if (k === 'm') { game.save(); location.href = '../'; }
  else if (k === 'e') { if (S.mode === 'tram') { S.mode = 'free'; } toggleTram(); }
  else if (k === 'n') toggleNight();
  else if (k === 't') toggleTilt();
  else if (k === 'f') cheia.alterna();
  else if (k === 'c') game.openPanel();
  else if (k === 'Escape') { if (!$('card').classList.contains('hide')) closeCard(); else exitMode(); }
  else if (k === '/') { e.preventDefault(); $('q').focus(); }
  else if (k === 'Enter' && S.mode === 'free') { const n = nearestPlace(); if (n) openCard(n.n, n.txt, n.x, n.y); }
  else if (k === 'Tab' && S.mode === 'free') { const n = nextPlace(e.shiftKey ? -1 : 1); openCard(n.n, n.txt, n.x, n.y); }
  else if (k === '+' || k === '=') cam.z = Math.min(ZMAX, cam.z * 1.4);
  else if (k === '-') cam.z = Math.max(ZMIN, cam.z / 1.4);
});
addEventListener('keyup', e => { S.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (e.key === 'Shift') S.keys.delete('Shift'); });
addEventListener('blur', () => S.keys.clear());

// ------------------------------------------------------------- modos
function centerWorld() { return centro(); }
function trocaAeronave() {
  const pl = life.player; if (!pl) return;
  const i = (CRAFTS.findIndex(c => c.id === pl.craft) + 1) % CRAFTS.length;
  pl.craft = life.craft = CRAFTS[i].id; localStorage.setItem(CITY.chave + '.aeronave', pl.craft);
  toast(`Aeronave: ${CRAFTS[i].nome}`);
}
function toggleFly() {
  if (S.mode === 'fly') return exitMode();
  exitMode();
  const [x, y] = centerWorld();
  life.startFly(x, y);
  S.mode = 'fly'; document.body.classList.add('playing');
  $('btn-fly').classList.add('on');
  if (TOQUE) (toque ||= controles({ S, life, game, city: CITY, sair: exitMode, aeronave: trocaAeronave, cheia })).comeca();
  game.startFlight();
}
function toggleTram() {
  if (!CITY.eletrico) return;
  if (S.mode === 'tram') return exitMode();
  exitMode();
  const list = life.trams.filter(t => t.ref === CITY.eletrico);
  S.follow = list[(S.tramIdx = ((S.tramIdx ?? -1) + 1) % list.length)];
  S.mode = 'tram'; document.body.classList.add('playing'); $('btn-tram').classList.add('on');
  cam.z = ZMAX;
  const w = S.follow.path.at(S.follow.s, {});
  [cam.X, cam.Y] = W2I(w.x, w.y, w.z + 2);
}
function exitMode() {
  if (S.mode === 'tram') { S.mode = 'free'; S.follow = null; document.body.classList.remove('playing'); $('btn-tram').classList.remove('on'); return; }
  if (S.mode === 'free') return;
  life.stopPlayer(); S.mode = 'free'; document.body.classList.remove('playing');
  $('btn-fly').classList.remove('on');
  game.endFlight();
}
function toggleNight() {
  S.night = !S.night; P = makePalette(S.night, CITY.interior); makeCityPattern();
  document.body.classList.toggle('night', S.night); $('btn-night').classList.toggle('on', S.night);
}
function toggleTilt() { S.tilt = !S.tilt; document.body.classList.toggle('tilt', S.tilt); $('btn-tilt').classList.toggle('on', S.tilt); }
function updateHud() {
  const pl = life.player, h = $('hud');
  if (S.mode === 'tram' && S.follow) {
    h.classList.remove('hide');
    const t = S.follow, dest = t.dir > 0 ? 'Prazeres' : 'Martim Moniz';
    h.innerHTML = `<b>🚋 Elétrico 28E</b> · rumo a ${dest}${t.stop > 0 ? ' · parada' : ''} · <kbd>E</kbd> próximo elétrico · <kbd>Esc</kbd> sair`;
    return;
  }
  if (!pl) {
    const n = S.mode === 'free' ? nearestPlace() : null;
    if (n && cam.z >= 1) { h.classList.remove('hide'); h.innerHTML = TOQUE ? `📍 <b>${n.n}</b> · toque para ler` : `📍 <b>${n.n}</b> · <kbd>Enter</kbd> ficha · <kbd>Tab</kbd> próximo lugar`; }
    else h.classList.add('hide');
    return;
  }
  h.classList.remove('hide');
  h.innerHTML = game.hud(pl);
}
// ------------------------------------------------------- lugares e busca
let allPlaces = [];
function setupPins(lj) {
  const wrap = $('pins');
  for (const [n, lat, lon, txt] of PLACES) {
    const [x, y] = LL2W(lat, lon);
    const el = document.createElement('button');
    el.className = 'pin'; el.title = n; el.innerHTML = '<i></i>';
    el.onclick = () => openCard(n, txt, x, y);
    wrap.appendChild(el);
    allPlaces.push({ n, x, y, txt, el, cur: true });
  }
  addNames(lj.places);
}
function addNames(list) {
  const tem = new Set(allPlaces.map(p => p.n));
  for (const [n, x, y, k] of list) if (!tem.has(n)) allPlaces.push({ n, x, y, k });
}
function updatePins(v) {
  const show = S.mode === 'free';
  for (const p of allPlaces) {
    if (!p.el) continue;
    const [X, Y] = W2I(p.x, p.y);
    const sy0 = (Y - H(p.x, p.y) * KZ - v.oy) * v.p * v.s, sx = (X - v.ox) * v.p * v.s, sy = sy0;
    const vis = show && sx > -20 && sy > -20 && sx < innerWidth + 20 && sy < innerHeight + 20;
    p.el.style.display = vis ? '' : 'none';
    if (vis) p.el.style.transform = `translate(${sx | 0}px,${sy | 0}px)`;
  }
}
function nearestPlace() {
  let best = null, bd = 170 / cam.z;
  for (const p of allPlaces) { if (!p.cur) continue; const [X, Y] = W2I(p.x, p.y, H(p.x, p.y)); const d = Math.hypot(X - cam.X, Y - cam.Y); if (d < bd) { bd = d; best = p; } }
  return best;
}
let placeIdx = -1;
function nextPlace(d) {
  const list = allPlaces.filter(p => p.cur);
  if (CONT) {                                 // segue a linha do trem a partir do lugar mais próximo
    list.sort((a, b) => a.x + a.y - b.x - b.y);
    const [x, y] = centro();
    if (placeIdx < 0 || Math.hypot(list[placeIdx].x - x, list[placeIdx].y - y) > 3000) {
      let bd = 1e12; list.forEach((p, i) => { const q = Math.hypot(p.x - x, p.y - y); if (q < bd) { bd = q; placeIdx = i; } });
      if (bd > 400) return list[placeIdx];
    }
  }
  placeIdx = (placeIdx + d + list.length) % list.length;
  return list[placeIdx];
}
function openCard(n, txt, x, y, extra = '') {
  $('card-t').textContent = n; $('card-p').textContent = txt; $('card-e').innerHTML = extra; $('card').classList.remove('hide'); $('toast').classList.add('hide');
  if (x !== undefined && S.mode === 'free') flyTo(x, y, Math.max(cam.z, 1.6), 1.1);
}
function closeCard() { $('card').classList.add('hide'); }
$('card-x').onclick = closeCard;
if (TOQUE) {                                 // sem teclado: a ficha fecha com um toque em qualquer ponto dela
  $('card').addEventListener('click', closeCard);
  $('hud').addEventListener('click', () => { const n = S.mode === 'free' && nearestPlace(); if (n) openCard(n.n, n.txt, n.x, n.y); });
}
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
$('q').addEventListener('input', () => {
  const q = norm($('q').value.trim()), ul = $('res');
  ul.innerHTML = '';
  if (q.length < 2) return;
  const hits = allPlaces.filter(p => norm(p.n).includes(q)).sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || norm(a.n).indexOf(q) - norm(b.n).indexOf(q)).slice(0, 8);
  for (const p of hits) {
    const li = document.createElement('li');
    li.innerHTML = `${p.n}${p.cur ? ' <em>ficha</em>' : ''}`;
    li.onclick = () => { $('q').value = ''; ul.innerHTML = ''; exitMode(); if (p.cur) openCard(p.n, p.txt, p.x, p.y); else flyTo(p.x, p.y, 2); };
    ul.appendChild(li);
  }
});
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { const li = $('res').firstChild; if (li) li.click(); } });

// --------------------------------------------------------------- minimapa
let mini;
// mapa contínuo: a imagem já vem pronta e mostra-se uma janela de 30 km à volta da câmara
function buildMiniLocal() {
  const o = info.mini;
  mini = { m: o.e, X0: 0, Y0: 0, MW: 240, MH: 160, o, tem: new Set(o.quadros.map(String)), quadros: new Map() };
  const c = $('mini'); c.width = mini.MW; c.height = mini.MH;
  let j = null;
  const go = e => { if (life.player) return; const r = c.getBoundingClientRect(); S.anim = null; cam.X = j[0] + (e.clientX - r.left) / r.width * mini.MW / o.e; cam.Y = j[1] + (e.clientY - r.top) / r.height * mini.MH / o.e; };
  c.addEventListener('pointerdown', e => { j = [mini.X0, mini.Y0]; go(e); c.setPointerCapture(e.pointerId); c.onpointermove = go; });
  c.addEventListener('pointerup', () => { c.onpointermove = null; });
}
function buildMinimap() {
  if (CONT) return buildMiniLocal();
  const w = info.world, corners = [[w[0], w[1]], [w[2], w[1]], [w[0], w[3]], [w[2], w[3]]].map(([x, y]) => W2I(x, y));
  const X0 = Math.min(...corners.map(c => c[0])), X1 = Math.max(...corners.map(c => c[0]));
  const Y0 = Math.min(...corners.map(c => c[1])), Y1 = Math.max(...corners.map(c => c[1]));
  const MW = 240, m = MW / (X1 - X0), MH = Math.round((Y1 - Y0) * m);
  const base = document.createElement('canvas'); base.width = MW; base.height = MH;
  const g = base.getContext('2d');
  g.fillStyle = CITY.interior ? '#e9e3d2' : '#3d7ea6'; g.fillRect(0, 0, MW, MH);
  g.setTransform(m, m / 2, -m, m / 2, -X0 * m, -Y0 * m);
  const cols = { 1: '#3d7ea6', 2: '#4689b0', 3: '#93c05c', 4: '#5f9140', 7: '#d9c3a8', 8: '#cfcac0', 12: '#b9c98f', 13: '#a9a59d', 5: '#ead59b', 15: '#d0d49c', 16: '#b9c987', 9: '#a6b884' };
  // terra: tudo o que não é mar
  g.fillStyle = '#e6dec8';
  g.fillRect(w[0], w[1], w[2] - w[0], w[3] - w[1]);
  for (const gr of ov.ground) {
    g.fillStyle = cols[gr.kind] || '#e6dec8'; g.beginPath();
    for (const r of gr.rings) { g.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) g.lineTo(r[i], r[i + 1]); g.closePath(); }
    g.fill('evenodd');
  }
  g.lineWidth = 40; g.strokeStyle = '#ffffff';
  for (const l of ov.lines) if (l.kind <= 2) { g.beginPath(); const r = l.pts; g.moveTo(r[0], r[1]); for (let i = 2; i < r.length; i += 2) g.lineTo(r[i], r[i + 1]); g.stroke(); }
  g.lineWidth = 70; g.strokeStyle = '#c0392b';
  for (const b of life.data.bridges) { g.beginPath(); b.deck.forEach((d, i) => i ? g.lineTo(d[0], d[1]) : g.moveTo(d[0], d[1])); g.stroke(); }
  mini = { base, m, X0, Y0, MW, MH };
  const c = $('mini'); c.width = MW; c.height = MH;
  const go = e => { if (life.player) return; const r = c.getBoundingClientRect(); const X = X0 + (e.clientX - r.left) / r.width * MW / m, Y = Y0 + (e.clientY - r.top) / r.height * MH / m; if (S.mode === 'tram') exitMode(); S.anim = null; cam.X = X; cam.Y = Y; };
  c.addEventListener('pointerdown', e => { go(e); c.setPointerCapture(e.pointerId); c.onpointermove = go; });
  c.addEventListener('pointerup', () => { c.onpointermove = null; });
}
function drawMiniView(v) {
  if (!mini) return;
  const g = $('mini').getContext('2d');
  if (mini.o) {
    const o = mini.o, px = Math.round((cam.X - o.x) * o.e - mini.MW / 2), py = Math.round((cam.Y - o.y) * o.e - mini.MH / 2);
    mini.X0 = o.x + px / o.e; mini.Y0 = o.y + py / o.e;
    g.fillStyle = '#e9e3d2'; g.fillRect(0, 0, mini.MW, mini.MH);
    for (let a = px >> 9; a <= (px + mini.MW) >> 9; a++) for (let b = py >> 9; b <= (py + mini.MH) >> 9; b++) {
      const k = a + ',' + b;
      if (!mini.tem.has(k)) continue;
      let q = mini.quadros.get(k);
      if (!q) {
        if (mini.quadros.size > 24) mini.quadros.delete(mini.quadros.keys().next().value);
        mini.quadros.set(k, q = new Image()); q.src = DADOS + `m/${a}_${b}.png`;
      }
      if (q.complete && q.naturalWidth) g.drawImage(q, a * 512 - px, b * 512 - py);
    }
  } else g.drawImage(mini.base, 0, 0);
  const w = innerWidth / cam.z * mini.m, h = innerHeight / cam.z * mini.m;
  const x = (cam.X - mini.X0) * mini.m - w / 2, y = (cam.Y - mini.Y0) * mini.m - h / 2;
  game.drawMini(g, (wx, wy) => { const [X, Y] = W2I(wx, wy); return [(X - mini.X0) * mini.m, (Y - mini.Y0) * mini.m]; });
  g.strokeStyle = '#111'; g.lineWidth = 2; g.strokeRect(x, y, Math.max(3, w), Math.max(3, h));
  g.strokeStyle = '#fff'; g.lineWidth = 1; g.strokeRect(x, y, Math.max(3, w), Math.max(3, h));
}

// ---------------------------------------------------------------- botões
$('btn-fly').onclick = toggleFly;
$('btn-home').onclick = () => { game.save(); location.href = '../'; };
$('btn-coll').onclick = () => game.openPanel();
$('btn-tram').onclick = toggleTram;
if (!CITY.eletrico) $('btn-tram').classList.add('hide');
$('btn-night').onclick = toggleNight;
let toque = null;
const cheia = telaCheia(toast);
{ const b = document.createElement('button'); b.id = 'btn-cheia'; b.title = 'Tela cheia'; b.dataset.k = 'F'; $('btn-tilt').after(b); cheia.liga(b); }
$('btn-tilt').onclick = toggleTilt;
$('btn-share').onclick = () => {
  const url = `${location.origin}${location.pathname}${location.hash}`;
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast('Link copiado'), () => toast(url));
};
$('btn-info').onclick = () => $('about').classList.toggle('hide');
addEventListener('keydown', e => { if (e.key === '?' && e.target.tagName !== 'INPUT') $('about').classList.toggle('hide'); });
$('about-x').onclick = () => $('about').classList.add('hide');
$('btn-zin').onclick = () => { cam.z = Math.min(ZMAX, cam.z * 1.6); };
$('btn-zout').onclick = () => { cam.z = Math.max(ZMIN, cam.z / 1.6); };
let toastT;
function toast(t, ms = 2600) { const el = $('toast'); el.textContent = t; el.classList.remove('hide'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hide'), ms); }

boot().catch(e => { $('status').textContent = 'Erro ao carregar: ' + e.message; console.error(e); });
