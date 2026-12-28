// TinyLisbon — câmara, ladrilhos, entrada, interface.
import { controles, telaCheia, virar } from './toque.js';
import { decode, prepareChunk, bridgeObjects, renderTile, makePalette, makeT, drawBuilding, pip, TS, KZ, CUTS } from './render.js';
import { CRAFTS, setFlag, setPintura } from './aircraft.js';
import { Life } from './life.js';
import { loadTerrain, terreno, base, faixa, H } from './terrain.js';
import { Game } from './game.js';
import { pega } from './rede.js';
import { T } from './inicio/idioma.js';
import { cfg, quieto } from './jogo/ajustes.js';
import * as tela from './jogo/tela.js';

// cada cidade tem a sua pasta, com cidade.js e data/ ao lado do index.html
const { CITY } = await import(new URL('cidade.js', document.baseURI).href);
const PLACES = CITY.lugares;
// mapa contínuo (o estado de São Paulo): várias entradas, os mesmos dados, só o que está perto é carregado
const CONT = !!CITY.continuo, DADOS = CITY.dados || 'data/';
setFlag(CITY.bandeira);
// o que a tela (jogo/tela.js) pode pedir ao motor; ela entra no HTML antes de tudo o que vem a seguir
const J = { CITY, CONT, terreno, H };
tela.monta(J);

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
// qualidade alta: em telas de alta definição, um nível mais fino enquanto cada pixel do desenho ocupar ao menos um da tela
const lodFor = z => { const k = S.fino ? Math.min(2, devicePixelRatio || 1) : 1; for (const p of LODS) if (p <= z * k * 1.0001) return p; return LODS[LODS.length - 1]; };

// ------------------------------------------------------------ carregamento
async function boot() {
  let lj;
  if (CONT) {
    lj = await pega(DADOS + 'mapa.json');
    for (const [i, a, b] of lj.colunas) for (let j = a; j < b; j++) chunkIdx.add(i + '_' + j);
    for (const [i, j, n] of lj.pacotes) for (let a = i; a < i + n; a++) for (let b = j; b < j + n; b++) pacote.set(a + '_' + b, [i, j, n]);
    celulas = new Set(lj.vida.map(c => c.join('_')));
  } else {
    let ob;
    [lj, ob] = await Promise.all([pega(DADOS + 'life.json'), pega(DADOS + 'overview.bin', 'arrayBuffer')]);
    for (const [ix, iy] of lj.chunks) chunkIdx.add(ix + '_' + iy);
    ov = decode(ob); ov.objs = [];
    ov.ground.sort((a, b) => (a.kind === 1 ? -1 : 0) - (b.kind === 1 ? -1 : 0));
  }
  info = lj.info;
  await loadTerrain(info.world, info.relevo, DADOS, CITY.relevo);
  bridgeObjs = bridgeObjects(lj.bridges);
  const lms = CITY.monumentos ? CITY.monumentos(LL2W) : [];
  for (const o of lms) { CUTS.push([o.x, o.y, o.cut]); bridgeObjs.push(o); }
  for (const b of lj.bridges) for (const t of b.towers) CUTS.push([t[0], t[1], 30]);
  life = new Life(lj, CITY);
  if (CONT) life.dentro = dentro;
  life.craft = localStorage.getItem(CITY.chave + '.aeronave');
  if (!CRAFTS.some(c => c.id === life.craft)) life.craft = 'biplano';
  game = new Game({ life, city: CITY, places: PLACES, LL2W, W2I, chunks, info, S, ...tela.liga });
  life.after = (g, T, v) => game.draw(g, T, v);
  game.lms = lms;
  window.tl = { dentro, teto, life, game, cam, S, info, cfg };
  Object.assign(J, { life, game, cam, S, info, voar: toggleFly, pousa: exitMode, bonde: toggleTram, noite: toggleNight, maquete: toggleTilt, aeronave: trocaAeronave, voa: flyTo, centro, perto: nearestPlace, cheia, base: baseLisboa, dentro, cena, nivel: lodFor, zoom: f => { S.anim = null; cam.z = Math.max(ZMIN, Math.min(ZMAX, cam.z * f)); }, vai, W2I, teto, setPintura });
  makeCityPattern();
  if (!CONT) J.nomes = lj.places;
  buildMinimap();
  if (!await applyHash()) { const [la, lo, z] = CITY.inicio, [x, y] = LL2W(la, lo); await terreno(x - 500, y - 500, x + 500, y + 500); [cam.X, cam.Y] = W2I(x, y, H(x, y)); cam.z = z; }
  const q = new URLSearchParams(location.search);
  if (q.has('noite') || cfg.noite) toggleNight(null, true);
  if (q.has('maquete') || cfg.maquete) toggleTilt(null, true);
  tela.pronta();
  if (q.has('roteiro')) tela.roteiro(q.get('roteiro'), q.has('auto')); else if (q.has('voar')) setTimeout(toggleFly, 300);
  if (q.has('eletrico')) toggleTram();
  if (q.has('cinema')) tela.faz('cinema');
  if (q.has('colecao')) game.openPanel();
  requestAnimationFrame(frame);
  if (CONT) {
    pega(DADOS + 'trilhos.json').then(t => life.setRail(t)).catch(() => {});      // sem trens, o jogo segue
  } else pega(DADOS + 'net.json').then(net => { life.setNet(net); }).catch(() => {});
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
  if (!CONT) return pega(`${DADOS}c/${key}.bin`, 'arrayBuffer');
  const [i, j, n] = pacote.get(key), nome = i + '_' + j + '_' + n;
  let p = abertos.get(nome);
  abertos.delete(nome);
  if (!p) (p = pega(`${DADOS}c/${nome}.bin`, 'arrayBuffer')).catch(() => abertos.delete(nome));
  abertos.set(nome, p);
  if (abertos.size > 40) abertos.delete(abertos.keys().next().value);
  return p.then(b => {
    const t = new Uint32Array(b, 0, n * n), q = (ix - i) * n + iy - j;
    let o = n * n * 4;
    for (let k = 0; k < q; k++) o += t[k];
    return b.slice(o, o + t[q]);
  });
}

const falhou = new Set();
function loadChunk(key) {
  const c = { state: 'loading', data: null };
  chunks.set(key, c);
  trimChunks();
  const [ix, iy] = key.split('_').map(Number);
  const cx = info.gx0 + ix * info.chunk, cy = info.gy0 + iy * info.chunk;
  Promise.all([lerBloco(key, ix, iy), terreno(cx - 200, cy - 200, cx + 1200, cy + 1200)]).then(([b]) => {
    if (CONT) for (const o of game.lms) if (o.x > cx - 300 && o.x < cx + 1300 && o.y > cy - 300 && o.y < cy + 1300) o.assenta();
    c.data = prepareChunk(decode(b), ix, iy); c.state = 'ready';
    if (falhou.delete(key)) tiles.clear();                       // o pedaço que faltava chegou: redesenha
  }).catch(() => {
    c.state = 'error'; c.data = { ground: [], lines: [], objs: [], base: { pts: [0, 0], z: [0] } };
    if (!falhou.size) tela.toast(T('Sem internet: um pedaço do mapa não chegou. Tentando de novo…', 'No connection: part of the map did not arrive. Trying again…'), 5000);
    falhou.add(key);
    setTimeout(() => { if (chunks.get(key) === c) loadChunk(key); else falhou.delete(key); }, 6000);
  });
}

// trânsito e pássaros por células de 20 km: entram ao chegar a 5 km, saem a 12 km
let celulas = null, celT = 0;
const CEL = 20000, vivas = new Set();
function celulasPerto(now) {
  if (!CONT || now - celT < 500) return;
  celT = now;
  const [x, y] = life.player ? [life.player.x, life.player.y] : centro();
  const longe = (i, j) => Math.hypot(Math.max(i * CEL - x, 0, x - (i + 1) * CEL), Math.max(j * CEL - y, 0, y - (j + 1) * CEL));
  terreno(x - 3000, y - 3000, x + 3000, y + 3000)?.catch(() => {});
  for (let i = Math.floor(x / CEL) - 1; i <= Math.floor(x / CEL) + 1; i++) for (let j = Math.floor(y / CEL) - 1; j <= Math.floor(y / CEL) + 1; j++) {
    const k = i + '_' + j;
    if (!celulas.has(k) || vivas.has(k) || longe(i, j) > 5000) continue;
    vivas.add(k);
    pega(`${DADOS}v/${k}.json`).then(c => { if (vivas.has(k)) life.addCell(k, c); }, () => vivas.delete(k));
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
  if (CONT && base(Y0 + X0 / 2, Y0 - X1 / 2, Y0 + TS / p + 2500 * KZ + X1 / 2, Y0 + TS / p + 2500 * KZ - X0 / 2)) return null;   // sem a base do relevo não se sabe que chão aparece aqui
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
  mede(now);
  if (S.eco && now - last < 30) return;                          // econômica: 30 quadros por segundo
  try { drawFrame(now); } catch (e) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (e.message !== frameErr) { frameErr = e.message; console.error(e); }
  }
}
// qualidade automática: se o aparelho não dá conta por alguns segundos seguidos, passa para a econômica
let mT = 0, mN = 0, mRuim = 0, mAnt = 0;
function mede(now) {
  if (S.eco || cfg.qual !== 'auto' || !firstDone || document.hidden || now - mAnt > 1000) { mT = now; mN = 0; mAnt = now; return; }
  mAnt = now; mN++;
  if (now - mT < 3000) return;
  mRuim = mN / (now - mT) * 1000 < 32 ? mRuim + 1 : 0; mT = now; mN = 0;
  if (mRuim >= 2) { S.lento = true; qualidade(); }
}
function qualidade() {
  S.eco = cfg.qual === 'eco' || cfg.qual === 'auto' && !!S.lento; S.fino = cfg.qual === 'alta';
  if (life) life.parte = cfg.calma ? 0.2 : S.eco ? 0.4 : 1;
}
J.qualidade = qualidade; qualidade();
// os ladrilhos da janela left,top,W,H (em pixels do nível p). Faz os que faltam, até 14 ms por vez, e devolve quantos ainda faltavam
function ladrilhos(ctx, p, left, top, W, H) {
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
  return need.length;
}
// a mesma cena numa imagem à parte, sem nada do jogo por cima (cartão-postal e foto do modo cinema): W×H pixels do nível p, com X, Y no meio.
// Devolve quantos ladrilhos faltavam: quem chama repete até zero.
function cena(c, { X, Y, p, W, H, onde }) {
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  const g = c.getContext('2d'), left = Math.round(X * p - W / 2), top = Math.round(Y * p - H / 2), ox = left / p, oy = top / p;
  g.imageSmoothingEnabled = false; g.fillStyle = CITY.interior ? P.campo : P.sea; g.fillRect(0, 0, W, H);
  const falta = ladrilhos(g, p, left, top, W, H), Tc = makeT(ox, oy, p), occ = life.occ, limpo = S.limpo;
  life.occ = p >= 0.5 ? (x, y, z) => occlude(x, y, z, Tc, p, g) : null; S.limpo = true;
  const pl = life.player; if (pl && onde) life.player = { ...pl, ...onde };        // no cartão de um lugar, o avião passa ao lado dele
  try { life.draw(g, Tc, { p, s: 1, W, H, ox, oy }, P); } finally { life.occ = occ; S.limpo = limpo; life.player = pl; }
  return falta;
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
  const falta = ladrilhos(ctx, p, left, top, W, H);
  const view = { p, s, W, H, ox, oy };
  life.mouse = S.mouse ? [S.mouse[0] / s, S.mouse[1] / s] : null;
  life.update(dt, view);
  game.update(dt, view);
  const Tc = makeT(ox, oy, p);
  life.occ = p >= 0.5 ? (x, y, z) => occlude(x, y, z, Tc, p) : null;
  life.draw(ctx, Tc, view, P);
  if (!firstDone && !falta) { firstDone = true; $('status').classList.add('hide'); }
  const espera = falta && !firstDone ? T(`Desenhando ${CITY.nome}… ${falta}`, `Drawing ${CITY.nome}… ${falta}`) : '';
  if (S.espera !== espera) $('status').textContent = S.espera = espera;
  updatePins(view);
  if (now - miniT > (life.player ? 70 : 40)) { miniT = now; drawMiniView(); }
  celulasPerto(now);
  tela.quadro(now);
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
    if (pl.auto && (L || R || U || D || S.stick || S.sobe)) J.assume?.();       // mexeu no manche: o comando volta para a pessoa
    if (!pl.auto) pl.steer = cfg.sens * (S.stick ? virar(S.stick, pl.hd) : (R ? 1 : 0) - (L ? 1 : 0));
    pl.thr = S.sobe || (U ? 1 : 0) - (D ? 1 : 0);
    let [X, Y] = W2I(pl.x, pl.y, pl.z);
    if (pl.olha) { const [a, b] = W2I(pl.olha.x, pl.olha.y, pl.olha.z); X = (X + a * 2) / 3; Y = (Y + b * 2) / 3; }      // passeio: enquanto dá a volta, a câmera olha para o lugar
    if (S.folga) { X += S.folga[0] / cam.z; Y += S.folga[1] / cam.z; }     // com a ficha aberta, o avião fica na parte livre da tela
    const f = Math.min(1, dt * 4);
    cam.X += (X - cam.X) * f; cam.Y += (Y - cam.Y) * f;
    pl.boost = !pl.auto && k.has('Shift');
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
function occlude(x, y, z, T, p, g = ctx) {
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
  [...all].sort((a, b) => a.depth - b.depth).forEach(o => drawBuilding(g, o, T, p, P));
}

// a altura do que há de mais alto num raio de uns 60 m: chão, prédio, monumento ou torre de ponte. Só conhece os blocos já abertos.
function teto(x, y) {
  const C = info.chunk, i = Math.floor(x / 40), j = Math.floor(y / 40); let z = groundZ(x, y);
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) for (const o of chunks.get(Math.floor((a * 40 - info.gx0) / C) + '_' + Math.floor((b * 40 - info.gy0) / C))?.data?.grid?.get(a * 65536 + b) || []) if (o.zt > z) z = o.zt;
  for (const o of game.lms) if (Math.hypot(o.x - x, o.y - y) < o.cut + 40) z = Math.max(z, o.z + o.h);
  for (const b of life.data.bridges) for (const t of b.towers) if (Math.hypot(t[0] - x, t[1] - y) < 140) z = Math.max(z, 200);
  return z;
}

function flyTo(x, y, z = 2, d = 1.4) {
  let [X, Y] = W2I(x, y, H(x, y));
  if (S.folga) { X += S.folga[0] / z; Y += S.folga[1] / z; }
  if (quieto() || Math.hypot(X - cam.X, Y - cam.Y) > 15000) {        // longe demais para deslizar: chega já perto
    S.anim = null; S.ok = null;
    Promise.resolve(terreno(x - 1000, y - 1000, x + 1000, y + 1000)).then(() => { [cam.X, cam.Y] = W2I(x, y, H(x, y)); cam.z = z; }).catch(() => tela.toast(T('Sem internet: não deu para chegar lá agora.', 'No connection: could not get there just now.')));
    return;
  }
  S.anim = { X0: cam.X, Y0: cam.Y, z0: cam.z, X1: X, Y1: Y, z1: z, t: 0, d };
}

// ------------------------------------------------------------- entrada
const ptrs = new Map();
let pinch = null, guia = null;        // guia: onde o dedo encostou no modo cinema; arrastar dali vira o avião
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); S.anim = null; guia = S.limpo && life?.player && ptrs.size === 1 && e.pointerType === 'touch' ? [e.clientX, e.clientY] : null; if (ptrs.size === 2) { S.stick = null; const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cam.z }; } });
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
  if (guia) { const x = e.clientX - guia[0], y = e.clientY - guia[1], n = Math.hypot(x, y); S.stick = n > 14 ? [x / n, y / n] : null; }
  if (!life.player) { cam.X -= (e.clientX - prev[0]) / cam.z; cam.Y -= (e.clientY - prev[1]) / cam.z; }
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
});
const up = e => { ptrs.delete(e.pointerId); if (guia) guia = S.stick = null; if (ptrs.size < 2) pinch = null; };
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
  if (!life || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, foco = e.target.tagName;
  if (/INPUT|SELECT/.test(foco)) { if (k === 'Escape') { e.target.blur(); tela.esc(); } return; }
  if (/BUTTON|A/.test(foco) && (k === ' ' || k === 'Enter')) return;      // quem navega pelo teclado aperta o botão
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(k)) e.preventDefault();
  if (e.repeat && !['+', '=', '-'].includes(k)) return;
  S.keys.add(k);
  if (tela.tecla(k)) return;
  if (life.player) {
    const pl = life.player;
    if (k === 'r') return life.maneuver('roll');
    if (k === 'l') return life.maneuver('loop');
    if (k === '5' && CONT) { pl.mult = 10; return tela.toast(T('Velocidade de cruzeiro: 10×, para ir de cidade em cidade', 'Cruise speed: 10×, to go from town to town')); }
    if (['1', '2', '3', '4'].includes(k)) { pl.mult = +k; return; }
    }
  if (k === 'v') return trocaAeronave();
  if (k === 'p') toggleFly();
  else if (k === 'm') { game.save(); location.href = '../'; }
  else if (k === 'e') { if (S.mode === 'tram') { S.mode = 'free'; } toggleTram(); }
  else if (k === 'n') toggleNight();
  else if (k === 't') toggleTilt();
  else if (k === 'f') cheia.alterna();
  else if (k === 'c') game.openPanel();
  else if (k === 'Escape') exitMode();
  else if (k === 'Enter' && S.mode === 'free') { const n = nearestPlace(); if (n) game.abreFicha(n); }
  else if (k === 'Tab' && S.mode === 'free' && foco === 'BODY') { e.preventDefault(); game.abreFicha(nextPlace(e.shiftKey ? -1 : 1)); }
  else if (k === '+' || k === '=') cam.z = Math.min(ZMAX, cam.z * 1.4);
  else if (k === '-') cam.z = Math.max(ZMIN, cam.z / 1.4);
});
addEventListener('keyup', e => { S.keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key); if (e.key === 'Shift') S.keys.delete('Shift'); });
addEventListener('blur', () => S.keys.clear());

// ------------------------------------------------------------- modos
function centerWorld() { return centro(); }
function trocaAeronave(id) {
  const i = typeof id === 'string' ? CRAFTS.findIndex(c => c.id === id) : (CRAFTS.findIndex(c => c.id === life.craft) + 1) % CRAFTS.length;
  life.craft = CRAFTS[i].id; if (life.player) life.player.craft = life.craft;
  try { localStorage.setItem(CITY.chave + '.aeronave', life.craft); } catch (e) { /* sem gravação */ }
  tela.mudou();
  if (typeof id !== 'string') tela.toast(T(CRAFTS[i].nome, { biplano: 'Biplane', hidro: 'Seaplane', disco: 'Flying saucer' }[life.craft]));
}
function toggleFly() {
  if (S.mode === 'fly') return exitMode();
  exitMode();
  const [x, y] = centerWorld();
  life.startFly(x, y);
  S.mode = 'fly'; document.body.classList.add('playing');
  S.rastro = [];
  if (TOQUE) (J.toque ||= controles({ S, life })).comeca();
  game.startFlight(); S.voou = true;
}
// a página inicial oferece "Continuar meu último voo" a partir deste ponto
function guardaVoo() {
  if (!S.voou) return;
  game.save();
  const p = life.player, [x, y] = p ? [p.x, p.y] : centro();
  try { localStorage.setItem('tinyworld.ultimo', JSON.stringify([location.pathname.split('/').filter(Boolean).at(-1), Math.round(x), Math.round(y)])); } catch (e) { /* sem gravação */ }
}
addEventListener('pagehide', guardaVoo);
document.addEventListener('visibilitychange', () => { if (document.hidden) guardaVoo(); });
function toggleTram() {
  if (!CITY.eletrico) return;
  if (S.mode === 'tram') return exitMode();
  exitMode();
  const list = life.trams.filter(t => t.ref === CITY.eletrico);
  S.follow = list[(S.tramIdx = ((S.tramIdx ?? -1) + 1) % list.length)];
  S.mode = 'tram'; document.body.classList.add('playing'); 
  cam.z = ZMAX;
  const w = S.follow.path.at(S.follow.s, {});
  [cam.X, cam.Y] = W2I(w.x, w.y, w.z + 2);
}
function exitMode() {
  if (S.mode === 'tram') { S.mode = 'free'; S.follow = null; document.body.classList.remove('playing'); return; }
  if (S.mode === 'free') return;
  life.stopPlayer(); S.mode = 'free'; document.body.classList.remove('playing');
  S.destino = null;
  game.endFlight();
}
function toggleNight(e, inicio) {
  S.night = !S.night; P = makePalette(S.night, CITY.interior); makeCityPattern();
  document.body.classList.toggle('night', S.night);
  if (!inicio) tela.mudou('noite', S.night);
}
function toggleTilt(e, inicio) { S.tilt = !S.tilt; document.body.classList.toggle('tilt', S.tilt); if (!inicio) tela.mudou('maquete', S.tilt); }
// leva o avião (ou a câmera, se ninguém voa) direto a um ponto, com o relevo já carregado
async function vai(x, y) {
  await terreno(x - 1000, y - 1000, x + 1000, y + 1000);
  const p = life.player, z = H(x, y); S.anim = null; S.ok = null; S.rastro = [];
  if (p) Object.assign(p, { x, y, zg: z, z: z + 90 });
  [cam.X, cam.Y] = W2I(x, y, p ? z + 90 : z);
}
// ------------------------------------------------------- lugares
// os alfinetes só existem no HTML enquanto estão à vista
const pinos = new Map(), wrap = $('pins');
function updatePins(v) {
  if (S.mode !== 'free') { if (pinos.size) { for (const el of pinos.values()) el.remove(); pinos.clear(); } return; }
  const [x, y] = centro(), vistos = new Set();
  for (const p of game.vizinhos(x, y, innerWidth / 2 / cam.z + innerHeight / cam.z + 600)) {
    const [X, Y] = W2I(p.px, p.py), sx = (X - v.ox) * v.p * v.s, sy = (Y - H(p.px, p.py) * KZ - v.oy) * v.p * v.s;
    if (sx < -20 || sy < -20 || sx > innerWidth + 20 || sy > innerHeight + 30) continue;
    let el = pinos.get(p.i);
    if (!el) {
      el = document.createElement('button'); el.className = 'pin'; el.title = p.n; el.setAttribute('aria-label', p.n); el.innerHTML = '<i></i>';
      el.onclick = () => game.abreFicha(p); wrap.appendChild(el); pinos.set(p.i, el);
    }
    el.classList.toggle('tem', game.found.has(p.i)); el.style.transform = `translate(${sx | 0}px,${sy | 0}px)`; vistos.add(p.i);
  }
  for (const [i, el] of pinos) if (!vistos.has(i)) { el.remove(); pinos.delete(i); }
}
function nearestPlace() {
  let best = null, bd = 170 / cam.z;
  for (const p of game.vizinhos(...centro(), 1500)) { const [X, Y] = W2I(p.px, p.py, H(p.px, p.py)), d = Math.hypot(X - cam.X, Y - cam.Y); if (d < bd) { bd = d; best = p; } }
  return best;
}
let placeIdx = -1;
function nextPlace(d) {
  const list = [...game.items];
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
// --------------------------------------------------------------- minimapa
// Uma janela à volta da câmera sobre a imagem do mapa: a de São Paulo já vem pronta em quadros, a de Lisboa é desenhada aqui.
// O oeste e o leste ficam como na tela do jogo: o norte aponta para cima e para a direita.
let mini, miniT = 0;
function buildMinimap() {
  const c = $('mini'), o = info.mini;
  mini = CONT ? { m: o.e, o, tem: new Set(o.quadros.map(String)), quadros: new Map() } : baseLisboa(900);
  Object.assign(mini, { X0: 0, Y0: 0, MW: 0, MH: 0, d: 1 });
  new ResizeObserver(() => { const w = c.clientWidth, h = c.clientHeight; if (!w) return; mini.MW = w; mini.MH = h; mini.d = Math.min(3, devicePixelRatio || 1); c.width = w * mini.d; c.height = h * mini.d; }).observe(c);
  let j = null;
  const go = e => { const r = c.getBoundingClientRect(); S.anim = null; cam.X = j[0] + (e.clientX - r.left) / r.width * mini.MW / mini.m; cam.Y = j[1] + (e.clientY - r.top) / r.height * mini.MH / mini.m; };
  c.addEventListener('pointerdown', e => { if (life.player) return tela.abre('destino'); if (S.mode === 'tram') exitMode(); j = [mini.X0, mini.Y0]; go(e); c.setPointerCapture(e.pointerId); c.onpointermove = go; });
  for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, () => { c.onpointermove = null; });
}
function baseLisboa(MW) {
  const w = info.world, corners = [[w[0], w[1]], [w[2], w[1]], [w[0], w[3]], [w[2], w[3]]].map(([x, y]) => W2I(x, y));
  const X0 = Math.min(...corners.map(c => c[0])), X1 = Math.max(...corners.map(c => c[0]));
  const Y0 = Math.min(...corners.map(c => c[1])), Y1 = Math.max(...corners.map(c => c[1]));
  const m = MW / (X1 - X0), MH = Math.round((Y1 - Y0) * m);
  const base = document.createElement('canvas'); base.width = MW; base.height = MH;
  const g = base.getContext('2d');
  g.fillStyle = '#3d7ea6'; g.fillRect(0, 0, MW, MH);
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
  return { base, m, x: X0, y: Y0, w: MW, h: MH };
}
function drawMiniView() {
  if (!mini || !mini.MW || !cfg.radar) return;
  const g = $('mini').getContext('2d'), { MW, MH, m } = mini, pl = life.player, C = pl ? W2I(pl.x, pl.y) : [cam.X, cam.Y];
  g.setTransform(mini.d, 0, 0, mini.d, 0, 0); g.imageSmoothingEnabled = false;
  const o = mini.o || mini, px = Math.round((C[0] - o.x) * m - MW / 2), py = Math.round((C[1] - o.y) * m - MH / 2);
  mini.X0 = o.x + px / m; mini.Y0 = o.y + py / m;
  g.fillStyle = CONT ? '#e9e3d2' : '#3d7ea6'; g.fillRect(0, 0, MW, MH);
  if (mini.o) {
    for (let a = px >> 9; a <= (px + MW) >> 9; a++) for (let b = py >> 9; b <= (py + MH) >> 9; b++) {
      const k = a + ',' + b;
      if (!mini.tem.has(k)) continue;
      let q = mini.quadros.get(k);
      if (!q) {
        if (mini.quadros.size > 24) mini.quadros.delete(mini.quadros.keys().next().value);
        mini.quadros.set(k, q = new Image()); q.src = DADOS + `m/${a}_${b}.png`;
      }
      if (q.complete && q.naturalWidth) g.drawImage(q, a * 512 - px, b * 512 - py);
    }
  } else g.drawImage(mini.base, -px, -py);
  const M = (x, y) => { const [X, Y] = W2I(x, y); return [(X - mini.X0) * m, (Y - mini.Y0) * m]; };
  if (pl && cfg.rastro && S.rastro.length > 1) {
    g.beginPath(); for (const [x, y] of S.rastro) g.lineTo(...M(x, y)); g.lineTo(...M(pl.x, pl.y));
    g.setLineDash([4, 3]); g.lineWidth = 2; g.strokeStyle = '#a8421f'; g.stroke(); g.setLineDash([]);
  }
  game.drawMini(g, M, ...(pl ? [pl.x, pl.y] : centro()), (MW / 2 + MH) / m);
  if (!pl) {
    const w = innerWidth / cam.z * m, h = innerHeight / cam.z * m, x = MW / 2 - w / 2, y = MH / 2 - h / 2;
    g.lineWidth = 3; g.strokeStyle = '#16364a'; g.strokeRect(x, y, Math.max(3, w), Math.max(3, h)); g.lineWidth = 1.2; g.strokeStyle = '#fff'; g.strokeRect(x, y, Math.max(3, w), Math.max(3, h));
    return;
  }
  // o destino: um alvo, ou uma seta na borda quando está fora da janela
  const near = game.nearest(pl);
  if (near) {
    const [x, y] = M(near.it.x, near.it.y), dx = x - MW / 2, dy = y - MH / 2, k = Math.min(1, (MW / 2 - 12) / Math.abs(dx || 1), (MH / 2 - 12) / Math.abs(dy || 1));
    g.save(); g.translate(MW / 2 + dx * k, MH / 2 + dy * k); g.lineWidth = 2; g.strokeStyle = '#16364a'; g.fillStyle = '#f7c613'; g.beginPath();
    if (k < 1) { g.rotate(Math.atan2(dy, dx)); g.moveTo(9, 0); g.lineTo(-6, -7); g.lineTo(-6, 7); g.closePath(); } else g.arc(0, 0, 6, 0, 7);
    g.stroke(); g.fill(); g.restore();
  }
  // o avião, na direção em que voa
  g.save(); g.translate(MW / 2, MH / 2); g.rotate(Math.atan2((pl.dx + pl.dy) / 2, pl.dx - pl.dy) || 0);
  g.beginPath(); g.moveTo(11, 0); g.lineTo(-8, -8); g.lineTo(-4, 0); g.lineTo(-8, 8); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#a8421f'; g.fill(); g.restore();
}

const cheia = telaCheia(tela.toast);
boot().catch(e => { console.error(e); tela.falhou(); });
