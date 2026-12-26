// TinyLisbon — paleta, decodificação dos blocos e desenho isométrico em pixel art.
// Mundo em metros: x para leste, y para sul. Isométrico 2:1:
//   X = x - y      Y = (x + y)/2 - z*KZ
import { H, Hn, TER, faixa } from './terrain.js';
export const KZ = 1.15;
export const TS = 256;                       // lado do ladrilho em pixels de arte

// ------------------------------------------------------------------ paleta
const DAY = {
  land: '#e6dec8', sea: '#3d7ea6', seaHi: '#5c9cc2', seaLo: '#356f93', water: '#4689b0',
  park: '#93c05c', park2: '#82b14f', forest: '#5f9140', sand: '#ead59b', plaza: '#ddd3bf',
  resid: '#e2d8c3', indus: '#d3cfc6', cemet: '#a6b884', pitch: '#62a84c', parking: '#c8c3b8',
  aero: '#b9c98f', apron: '#bab6ae', pier: '#c3baa8', farm: '#d0d49c', campo: '#b9c987',
  case: '#9a9182', road: '#f6f3ec', major: '#f8e8b2', motor: '#f3c886', foot: '#e9dfca',
  rail: '#6e665d', tram: '#8b8276', runway: '#5d5b58', runMark: '#f2f2ee',
  tree1: '#4f8a39', tree2: '#3b6c2c', tree3: '#71ab4c', cypress: '#2f5a2c', treeS1: '#3b6f31', treeS2: '#28491f', treeL1: '#609c42', treeL3: '#8abf60', trunk: '#6b4a30',
  win: '#4b5764', outline: '#5a4a40',
  tile: '#c65f3c', tileLt: '#dc7a50', tileDk: '#a44a2d', ridge: '#e89468',
  flat: '#d9d6cf', flatDk: '#b7b4ac', metal: '#9ba4a9', metalDk: '#7f878c', dome: '#8aa598', domeDk: '#6c8579',
  red: '#c0392b', redLt: '#d9543f', redDk: '#932a1f', conc: '#d8d4cc', concDk: '#b0aba2', asphalt: '#57534f',
  lit: '#ffd46b', lamp: '#ffe9a8', edge: '#d3cab2',
  stoneA: '#f3ead3', stoneB: '#d5c8a6', stoneT: '#fbf5e4', stDkA: '#d9cdb0', stDkB: '#b8ab8c',
  ironA: '#5d6168', ironB: '#45484e', ironT: '#6e737b', ironDkA: '#3c3f44', ironDkB: '#2e3034', bronzeA: '#6f8f72', bronzeB: '#557259',
};
// fachadas: [face sul (clara), face leste (média)]
const FACADE = [
  ['#f4f0e7', '#d8d2c5'], ['#f0e1b9', '#d3c297'], ['#f1cf68', '#d0a948'], ['#dc9a4b', '#b97c36'],
  ['#ecb2a8', '#cb8f86'], ['#e58b6b', '#c26e51'], ['#a9c5dd', '#87a4be'], ['#cbc9c3', '#aaa8a1'],
  ['#c26b49', '#9e5237'], ['#babdc1', '#979ba0'], ['#90b5ca', '#7095aa'], ['#e5ddcc', '#c4bba6'],
  ['#a0d1be', '#7faf9c'],
];
const GROUND_KEYS = ['land', 'park', 'park2', 'forest', 'sand', 'plaza', 'resid', 'indus', 'cemet', 'pitch', 'parking', 'aero', 'apron', 'farm', 'campo', 'case', 'road', 'major', 'motor', 'foot', 'rail', 'tram', 'water'];
const NIGHT_TINT = [18, 22, 46];
function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function toHex(r) { return '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
function nightOf(c, k = 0.7) { const r = hex(c); return toHex(r.map((v, i) => v * (1 - k) + NIGHT_TINT[i] * k * 0.9 + (i === 2 ? 10 : 0))); }

export function makePalette(night, fields = false) {
  const P = {}, F = [];
  for (const k in DAY) P[k] = night && !['lit', 'lamp'].includes(k) ? nightOf(DAY[k]) : DAY[k];
  if (night) { P.sea = '#14223c'; P.seaHi = '#1f3557'; P.seaLo = '#101b31'; P.water = '#172843'; P.win = '#232a3d'; }
  for (const f of FACADE) F.push(night ? f.map(c => nightOf(c, 0.66)) : f);
  P.facade = F;
  P.stone = [P.stoneA, P.stoneB, P.stoneT]; P.stoneDk = [P.stDkA, P.stDkB, P.stoneA];
  P.iron = [P.ironA, P.ironB, P.ironT]; P.ironDk = [P.ironDkA, P.ironDkB, P.ironA]; P.bronze = [P.bronzeA, P.bronzeB, P.bronzeA];
  if (fields) {                       // cana nova, cana alta, terra roxa preparada, pasto
    ['#d0d49c', '#a9c06a', '#c39a72', '#c3cf86'].forEach((c, i) => { P['fd' + i] = night ? nightOf(c) : c; });
    ['#bcc584', '#8fab55', '#ad835d', '#b3c274'].forEach((c, i) => { P['rw' + i] = night ? nightOf(c) : c; });
  }
  const list = new Set();
  for (const k in P) if (typeof P[k] === 'string') list.add(P[k]);
  for (const f of F) f.forEach(c => list.add(c));
  // variantes sombreadas do chão (sombreado das colinas: multiply 0.9/0.8, screen 0.1)
  for (const k of GROUND_KEYS) {
    const c = hex(P[k]);
    list.add(toHex(c.map(v => v * 0.9))); list.add(toHex(c.map(v => v * 0.8))); list.add(toHex(c.map(v => v + (255 - v) * 0.1)));
  }
  P.quant = [...list].map(hex);
  P.night = night;
  return P;
}

// ----------------------------------------------------------- decodificação
export function decode(buf) {
  const u8 = new Uint8Array(buf);
  let i = 4;
  const rv = () => { let r = 0, s = 1, b; do { b = u8[i++]; r += (b & 127) * s; s *= 128; } while (b & 128); return r; };
  const sv = () => { const v = rv(); return v % 2 ? -(v + 1) / 2 : v / 2; };
  const unit = rv() / 100, ox = sv(), oy = sv();
  const ring = () => {
    const n = rv(), a = new Float32Array(n * 2);
    let px = 0, py = 0;
    for (let k = 0; k < n; k++) { px += sv(); py += sv(); a[2 * k] = ox + px * unit; a[2 * k + 1] = oy + py * unit; }
    return a;
  };
  const out = { ground: [], lines: [], buildings: [], points: [], ox, oy };
  const ns = rv();
  for (let s = 0; s < ns; s++) {
    const typ = rv(), cnt = rv();
    for (let c = 0; c < cnt; c++) {
      if (typ === 1) {
        const kind = rv(), nr = rv(), rings = [];
        for (let r = 0; r < nr; r++) rings.push(ring());
        out.ground.push({ kind, rings });
      } else if (typ === 2) {
        const kind = rv(), flags = rv(), w = rv() / 2;
        out.lines.push({ kind, flags, w, pts: ring() });
      } else if (typ === 3) {
        const kind = rv(), col = rv(), roof = rv(), h = rv() / 10, mh = rv() / 10, nr = rv(), rings = [];
        for (let r = 0; r < nr; r++) rings.push(ring());
        out.buildings.push({ kind, col, roof, h, mh, rings });
      } else {
        const kind = rv(), x = ox + sv() * unit, y = oy + sv() * unit;
        out.points.push({ kind, x, y });
      }
    }
  }
  return out;
}

// ------------------------------------------------------ preparação do bloco
export function hash(a, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function pip(rings, x, y) {
  let ins = false;
  for (const r of rings) {
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const yi = r[i + 1], yj = r[j + 1];
      if ((yi > y) !== (yj > y) && x < (r[j] - r[i]) * (y - yi) / (yj - yi) + r[i]) ins = !ins;
    }
  }
  return ins;
}
function bboxOf(rings) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const r of rings) for (let i = 0; i < r.length; i += 2) {
    if (r[i] < x0) x0 = r[i]; if (r[i] > x1) x1 = r[i];
    if (r[i + 1] < y0) y0 = r[i + 1]; if (r[i + 1] > y1) y1 = r[i + 1];
  }
  return [x0, y0, x1, y1];
}
// caixa isométrica [X0, Y0, X1, Y1] de uma pegada com altura
function isoBox(rings, z0, z1) {
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  for (const r of rings) for (let i = 0; i < r.length; i += 2) {
    const X = r[i] - r[i + 1], Y = (r[i] + r[i + 1]) / 2;
    if (X < X0) X0 = X; if (X > X1) X1 = X; if (Y < Y0) Y0 = Y; if (Y > Y1) Y1 = Y;
  }
  return [X0, Y0 - z1 * KZ, X1, Y1 - z0 * KZ];
}

export const G = { SEA: 1, WATER: 2, PARK: 3, FOREST: 4, SAND: 5, PLAZA: 6, RESID: 7, INDUS: 8, CEMET: 9, PITCH: 10, PARKING: 11, AERO: 12, APRON: 13, PIER: 14, FARM: 15, CAMPO: 16 };
const G_ORDER = { 16: 0, 1: 0, 7: 1, 8: 1, 15: 1, 12: 1, 9: 2, 4: 2, 3: 3, 5: 3, 10: 4, 11: 4, 6: 4, 13: 4, 2: 5, 14: 6 };
const G_COL = { 1: 'sea', 2: 'water', 3: 'park', 4: 'forest', 5: 'sand', 6: 'plaza', 7: 'resid', 8: 'indus', 9: 'cemet', 10: 'pitch', 11: 'parking', 12: 'aero', 13: 'apron', 14: 'pier', 15: 'farm', 16: 'campo' };

// densifica um anel/linha (passos <= maxL m) e calcula a altitude de cada vértice
function densify(r, closed, maxL = 16) {
  const xs = [], n = r.length / 2, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % n, x0 = r[2 * i], y0 = r[2 * i + 1], x1 = r[2 * j], y1 = r[2 * j + 1];
    const k = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / maxL));
    for (let t = 0; t < k; t++) xs.push(x0 + (x1 - x0) * t / k, y0 + (y1 - y0) * t / k);
  }
  if (!closed) xs.push(r[2 * n - 2], r[2 * n - 1]);
  const pts = new Float32Array(xs), z = new Float32Array(pts.length / 2);
  for (let i = 0; i < z.length; i++) z[i] = H(pts[2 * i], pts[2 * i + 1]);
  return { pts, z };
}

// zonas onde o prédio do OSM dá lugar a uma miniatura (monumentos, torres das pontes)
export const CUTS = [];
export const CLAREIRAS = [];      // [x, y, raio] sem árvores: trilhos no meio da mata, fachadas de miniaturas
export const DECKS = [];          // pontos (de 20 em 20 m) dos tabuleiros das grandes pontes
export function prepareChunk(d, cx, cy) {
  // mapa contínuo: cada bloco traz o seu quadrado de terra, porque fora dos blocos só há papel
  if (TER.folha) { const x = d.ox, y = d.oy, C = 1000; d.base = densify([x, y, x + C, y, x + C, y + C, x, y + C], true, 40); }
  const objs = [];
  d.buildings = d.buildings.filter(b => { const r = b.rings[0]; let sx = 0, sy = 0; for (let k = 0; k < r.length; k += 2) { sx += r[k]; sy += r[k + 1]; } sx /= r.length / 2; sy /= r.length / 2; return !CUTS.some(([x, y, c]) => (sx - x) ** 2 + (sy - y) ** 2 < c * c || (b.h > 12 && (sx - x) ** 2 + (sy - y) ** 2 < 4 * c * c && pip(b.rings, x, y))); });
  for (const g of d.ground) {
    // o mar fica plano em 0 m; o resto acompanha o relevo
    g.dr = g.rings.map(r => { const q = densify(r, true); if (g.kind === G.SEA) q.z.fill(0); return q; });
  }
  // as linhas que correm sobre as grandes pontes não se pintam no chão (o tabuleiro já as mostra)
  d.lines = d.lines.filter(l => {
    if (!(l.flags & 1) || !DECKS.length) return true;
    const r = l.pts, m = (r.length / 4 | 0) * 2;
    return !DECKS.some(([x, y]) => (r[m] - x) ** 2 + (r[m + 1] - y) ** 2 < 900);
  });
  for (const l of d.lines) { const q = densify(l.pts, false); l.dp = q.pts; l.dz = q.z; }
  d.buildings.forEach((b, i) => {
    const r = b.rings[0];
    let sx = 0, sy = 0; const n = r.length / 2;
    let base = 1e9;
    for (let k = 0; k < r.length; k += 2) { sx += r[k]; sy += r[k + 1]; base = Math.min(base, H(r[k], r[k + 1])); }
    b.cx = sx / n; b.cy = sy / n;
    b.depth = b.cx + b.cy;
    b.base = base; b.zb = base + b.mh; b.zt = base + b.h;
    b.ib = isoBox(b.rings, b.zb, b.zt + (b.roof === 1 ? 2 : 0));
    b.bb = bboxOf(b.rings);
    b.id = cx * 100003 + cy * 7919 + i;
    b.t = 'b';
    objs.push(b);
  });
  // grelha de 40 m dos prédios (para o teste de oclusão dos veículos)
  d.grid = new Map();
  for (const o of objs) {
    if (o.t !== 'b') continue;
    const bb = o.bb;
    for (let i = Math.floor(bb[0] / 40); i <= Math.floor(bb[2] / 40); i++) for (let j = Math.floor(bb[1] / 40); j <= Math.floor(bb[3] / 40); j++) {
      const k = i * 65536 + j; let l = d.grid.get(k); if (!l) d.grid.set(k, l = []); l.push(o);
    }
  }
  // nem na água, nem em campos e praças, nem dentro de um prédio ou de uma miniatura
  const wet = d.ground.filter(g => g.kind === G.WATER || g.kind === G.PITCH || g.kind === G.PLAZA || g.kind === G.PARKING).map(g => [g.rings, bboxOf(g.rings)]);
  const free = (x, y) => {
    for (const [r, b] of wet) if (x > b[0] && x < b[2] && y > b[1] && y < b[3] && pip(r, x, y)) return false;
    const near = d.grid.get(Math.floor(x / 40) * 65536 + Math.floor(y / 40));
    if (near) for (const o of near) { const b = o.bb; if (x > b[0] && x < b[2] && y > b[1] && y < b[3] && pip(o.rings, x, y)) return false; }
    return !CUTS.some(([cx, cy, c]) => (x - cx) ** 2 + (y - cy) ** 2 < c * c * 0.5);
  };
  // árvores: nós do OSM + parques preenchidos
  const trees = [];
  for (const p of d.points) if (p.kind === 1) trees.push(mkTree(p.x, p.y, 0));
  for (const g of d.ground) {
    if (g.kind !== G.PARK && g.kind !== G.FOREST && g.kind !== G.CEMET) continue;
    const sp = g.kind === G.FOREST ? 7 : g.kind === G.CEMET ? 10 : 12;
    const [x0, y0, x1, y1] = bboxOf(g.rings);
    if ((x1 - x0) * (y1 - y0) / (sp * sp) > 30000) continue;
    for (let gx = Math.floor(x0 / sp) * sp; gx < x1; gx += sp) {
      for (let gy = Math.floor(y0 / sp) * sp; gy < y1; gy += sp) {
        const hh = hash(gx | 0, gy | 0, 7);
        if (g.kind === G.PARK && hh < 0.35) continue;
        const x = gx + hash(gx | 0, gy | 0, 1) * sp * 0.8, y = gy + hash(gx | 0, gy | 0, 2) * sp * 0.8;
        if (pip(g.rings, x, y) && free(x, y)) trees.push(mkTree(x, y, g.kind === G.CEMET ? 2 : g.kind === G.FOREST ? 1 : 0));
      }
    }
  }
  for (const t of trees) if (!CLAREIRAS.some(([x, y, r]) => (t.x - x) ** 2 + (t.y - y) ** 2 < r * r)) objs.push(t);
  d.ground.sort((a, b) => G_ORDER[a.kind] - G_ORDER[b.kind]);
  d.objs = objs;
  return d;
}
function mkTree(x, y, v) {
  const h = hash(x | 0, y | 0, 3), z = H(x, y);
  // encosta virada para a sombra ou para a luz, para a mata das serras não ficar lisa
  const gx = (H(x + 40, y) - H(x - 40, y)) / 80, gy = (H(x, y + 40) - H(x, y - 40)) / 80;
  const d = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / Math.hypot(gx, gy, 1) - LIGHT[2], luz = d < -0.12 ? -1 : d > 0.07 ? 1 : 0;
  const r = v === 2 ? 1.6 : 2.6 + h * 2.2, ht = v === 2 ? 9 + h * 4 : 5 + h * 4;
  return { t: 't', x, y, z, r, h: ht, v, luz, depth: x + y, ib: [x - y - r * 1.5, (x + y) / 2 - (z + ht + r) * KZ, x - y + r * 1.5, (x + y) / 2 - z * KZ + 1] };
}

// ---------------------------------------------------- objetos das pontes
export function bridgeObjects(bridges) {
  const objs = [];
  for (const b of bridges) for (const d of b.deck) DECKS.push(d);
  for (const b of bridges) {
    const D = b.deck, n = D.length, W = b.width;
    const t1 = b.towers[0][2], t2 = b.towers[1][2], a1 = b.anchors[0][2], a2 = b.anchors[1][2];
    const susp = b.type === 'suspension';
    const zAt = s => { const i = Math.max(0, Math.min(n - 1, s / b.step)); const k = Math.floor(i), f = i - k; return D[k][2] * (1 - f) + D[Math.min(n - 1, k + 1)][2] * f; };
    const cable = s => {
      if (s < a1 || s > a2) return null;
      const H = b.towerH;
      if (s >= t1 && s <= t2) { const mid = (t1 + t2) / 2, half = (t2 - t1) / 2, u = (s - mid) / half; return zAt(s) + 4 + (H - zAt(s) - 4) * u * u; }
      if (s < t1) { const u = (s - a1) / (t1 - a1); return zAt(a1) + 2 + (H - zAt(a1) - 2) * Math.pow(u, 1.7); }
      const u = (a2 - s) / (a2 - t2); return zAt(a2) + 2 + (H - zAt(a2) - 2) * Math.pow(u, 1.7);
    };
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = D[i], [x1, y1] = D[i + 1];
      const g0 = H(x0, y0), g1 = H(x1, y1);
      const z0 = Math.max(D[i][2], g0 + 0.3), z1 = Math.max(D[i + 1][2], g1 + 0.3);
      const s0 = i * b.step, s1 = (i + 1) * b.step;
      const zt = Math.max(z0, z1);
      if (Math.max(z0 - g0, z1 - g1) < 1.5) continue;     // em terra: a estrada já está no chão
      const seg = { t: 'bs', b, x0, y0, z0, x1, y1, z1, s0, s1, W, susp, zg: Math.min(g0, g1), depth: (x0 + x1 + y0 + y1) / 2 };
      if (susp) { seg.c0 = cable(s0); seg.c1 = cable(s1); }
      else {
        const near = [t1, t2].reduce((m, t) => Math.abs(s0 - t) < Math.abs(s0 - m) ? t : m, t1);
        if (Math.abs(s0 - near) < 205 && Math.abs(s0 - near) > 8) seg.stay = b.towers[near === t1 ? 0 : 1];
      }
      seg.pier = Math.floor(s0 / b.pierStep) !== Math.floor(s1 / b.pierStep) && zt - seg.zg > 4 &&
        !(Math.abs(s0 - t1) < 30 || Math.abs(s0 - t2) < 30);
      const hz = Math.max(zt, seg.c0 || 0, seg.c1 || 0, seg.stay ? b.towerH : 0);
      const pad = W + 4;
      seg.ib = [Math.min(x0 - y0, x1 - y1) - pad, Math.min(x0 + y0, x1 + y1) / 2 - hz * KZ - pad,
        Math.max(x0 - y0, x1 - y1) + pad, Math.max(x0 + y0, x1 + y1) / 2 + pad];
      if (seg.stay) { const [tx, ty] = seg.stay; seg.ib[0] = Math.min(seg.ib[0], tx - ty - pad); seg.ib[2] = Math.max(seg.ib[2], tx - ty + pad); seg.ib[1] = Math.min(seg.ib[1], (tx + ty) / 2 - b.towerH * KZ - pad); }
      objs.push(seg);
    }
    for (const [tx, ty, ts] of b.towers) {
      const k = Math.min(n - 2, Math.floor(ts / b.step));
      const dx = D[k + 1][0] - D[k][0], dy = D[k + 1][1] - D[k][1], L = Math.hypot(dx, dy) || 1;
      objs.push({ t: 'tw', b, x: tx, y: ty, dx: dx / L, dy: dy / L, zd: zAt(ts), zg: H(tx, ty), H: b.towerH, W, susp, depth: tx + ty + 1,
        ib: [tx - ty - W - 10, (tx + ty) / 2 - b.towerH * KZ - 6, tx - ty + W + 10, (tx + ty) / 2 + W] });
    }
  }
  return objs;
}

// ------------------------------------------------------------ desenho
// T(x, y, z) -> [sx, sy] em pixels de arte do ladrilho/ecrã
export function makeT(ox, oy, p) {
  return (x, y, z = 0) => [((x - y) - ox) * p, ((x + y) / 2 - z * KZ - oy) * p];
}
function polyS(ctx, pts) { ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); }

// caixa orientada (veículos, torres, pilares)
export function drawBox(ctx, T, x, y, dx, dy, L, W, z0, z1, top, ca, cb) {
  const nx = -dy, ny = dx, hl = L / 2, hw = W / 2;
  const c = [[x - dx * hl - nx * hw, y - dy * hl - ny * hw], [x + dx * hl - nx * hw, y + dy * hl - ny * hw],
    [x + dx * hl + nx * hw, y + dy * hl + ny * hw], [x - dx * hl + nx * hw, y - dy * hl + ny * hw]];
  for (let i = 0; i < 4; i++) {
    const a = c[i], b = c[(i + 1) % 4], ex = b[0] - a[0], ey = b[1] - a[1];
    if (ey - ex <= 0) continue;
    ctx.fillStyle = -ex > ey ? ca : cb;
    ctx.beginPath(); polyS(ctx, [T(a[0], a[1], z0), T(b[0], b[1], z0), T(b[0], b[1], z1), T(a[0], a[1], z1)]); ctx.fill();
  }
  ctx.fillStyle = top;
  ctx.beginPath(); polyS(ctx, c.map(q => T(q[0], q[1], z1))); ctx.fill();
}

export function drawBuilding(ctx, b, T, p, P) {
  const fc = P.facade[b.col] || P.facade[0];
  const walls = [];
  for (const r of b.rings) {
    const n = r.length / 2;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, x0 = r[2 * i], y0 = r[2 * i + 1], x1 = r[2 * j], y1 = r[2 * j + 1];
      const dx = x1 - x0, dy = y1 - y0;
      if (dy - dx <= 0) continue;
      walls.push([x0, y0, x1, y1, dx, dy, x0 + x1 + y0 + y1]);
    }
  }
  walls.sort((a, c) => a[6] - c[6]);
  const z0 = b.zb, z1 = b.zt, small = b.kind === 8 || b.kind === 9;
  for (const [x0, y0, x1, y1, dx, dy] of walls) {
    const lightSide = -dx > dy;
    ctx.fillStyle = lightSide ? fc[0] : fc[1];
    ctx.beginPath(); polyS(ctx, [T(x0, y0, z0), T(x1, y1, z0), T(x1, y1, z1), T(x0, y0, z1)]); ctx.fill();
    // janelas
    if (p >= 1 && !small && z1 - z0 > 4) {
      const len = Math.hypot(dx, dy); if (len < 2.6) continue;
      const ux = dx / len, uy = dy / len;
      const [ax, ay] = T(x0, y0, z0);
      ctx.setTransform((ux - uy) * p, (ux + uy) / 2 * p, 0, -KZ * p, ax, ay);
      const floors = Math.floor((z1 - z0 - 1.2) / 3.1), cols = Math.floor((len - 1.2) / 3);
      const off = (len - cols * 3) / 2 + 0.9;
      for (let f = 0; f < floors; f++) {
        for (let c = 0; c < cols; c++) {
          if (P.night) ctx.fillStyle = hash(b.id, f * 31 + c, x0 | 0) < 0.28 ? P.lit : P.win;
          else ctx.fillStyle = P.win;
          ctx.fillRect(off + c * 3, 1.0 + f * 3.1, 1.2, 1.6);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  // telhado
  const roofPts = b.rings.map(r => { const a = []; for (let i = 0; i < r.length; i += 2) a.push(T(r[i], r[i + 1], z1)); return a; });
  const path = () => { ctx.beginPath(); for (const a of roofPts) polyS(ctx, a); };
  const R = b.roof;
  if (R === 1) {
    path(); ctx.fillStyle = P.tileDk; ctx.fill('evenodd');
    if (p >= 0.5) {
      const r = b.rings[0], n = r.length / 2;
      let best = 0, rx = 1, ry = 0;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, dx = r[2 * j] - r[2 * i], dy = r[2 * j + 1] - r[2 * i + 1], L = dx * dx + dy * dy; if (L > best) { best = L; rx = dx; ry = dy; } }
      const L = Math.sqrt(best) || 1; rx /= L; ry /= L;
      let nx = -ry, ny = rx; if (nx + ny < 0) { nx = -nx; ny = -ny; }
      ctx.save(); path(); ctx.clip('evenodd');
      const c = [b.cx, b.cy], F = 400;
      ctx.fillStyle = P.tile; ctx.beginPath();
      polyS(ctx, [T(c[0] - rx * F, c[1] - ry * F, z1), T(c[0] + rx * F, c[1] + ry * F, z1), T(c[0] + rx * F + nx * F, c[1] + ry * F + ny * F, z1), T(c[0] - rx * F + nx * F, c[1] - ry * F + ny * F, z1)]);
      ctx.fill();
      ctx.strokeStyle = P.ridge; ctx.lineWidth = 1; ctx.beginPath();
      const a = T(c[0] - rx * F, c[1] - ry * F, z1), e = T(c[0] + rx * F, c[1] + ry * F, z1);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
      ctx.restore();
    }
  } else {
    const top = R === 2 ? P.metal : R === 4 ? P.dome : P.flat, dk = R === 2 ? P.metalDk : R === 4 ? P.domeDk : P.flatDk;
    path(); ctx.fillStyle = top; ctx.fill('evenodd');
    if (p >= 1 && R !== 4) { ctx.strokeStyle = dk; ctx.lineWidth = 1; path(); ctx.stroke(); }
  }
  if (p >= 0.5) { ctx.strokeStyle = P.outline; ctx.lineWidth = p >= 1 ? 1 : 0.6; path(); ctx.stroke(); }
}

function drawTree(ctx, t, T, p, P) {
  const [bx, by] = T(t.x, t.y, t.z), [cx, cy] = T(t.x, t.y, t.z + t.h);
  const R = t.r * p, s = t.luz < 0, l = t.luz > 0, copa = s ? P.treeS1 : l ? P.treeL1 : P.tree1;
  if (R < 1) { ctx.fillStyle = s ? P.treeS2 : l ? P.tree1 : P.tree2; ctx.fillRect(Math.round(cx), Math.round(cy), 1, 1); return; }
  if (p >= 1) { ctx.fillStyle = P.trunk; ctx.fillRect(Math.round(bx), cy, Math.max(1, p * 0.5), by - cy); }
  if (t.v === 2) { // cipreste
    ctx.fillStyle = P.cypress; ctx.beginPath(); ctx.ellipse(cx, cy + R, R, R * 3.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = P.tree2; ctx.beginPath(); ctx.ellipse(cx - R * 0.3, cy + R * 0.6, R * 0.45, R * 2.2, 0, 0, 7); ctx.fill();
    return;
  }
  ctx.fillStyle = s ? P.treeS2 : l ? P.tree2 : t.v === 1 ? P.cypress : P.tree2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
  ctx.fillStyle = copa; ctx.beginPath(); ctx.arc(cx - R * 0.22, cy - R * 0.25, R * 0.72, 0, 7); ctx.fill();
  if (R > 2) { ctx.fillStyle = s ? P.tree1 : l ? P.treeL3 : P.tree3; ctx.beginPath(); ctx.arc(cx - R * 0.42, cy - R * 0.45, R * 0.32, 0, 7); ctx.fill(); }
}

function drawBridgeSeg(ctx, s, T, p, P) {
  const red = s.b.color === 'red';
  const cTop = P.asphalt, cSideA = red ? P.redLt : P.conc, cSideB = red ? P.red : P.concDk;
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, hw = s.W / 2;
  const depth = red ? 9 : 3;
  // pilar
  if (s.pier) {
    const zb = Math.min(s.z0, s.z1) - depth;
    if (zb > s.zg) {
      for (const o of red ? [-hw + 2, hw - 2] : [0]) drawBox(ctx, T, s.x0 + nx * o, s.y0 + ny * o, ux, uy, red ? 4 : 5, red ? 4 : s.W * 0.55, s.zg, zb, P.conc, P.conc, P.concDk);
    }
  }
  // cabos e pendurais: o lado de trás vai antes do tabuleiro, o da frente depois
  const cables = front => {
    if (!(s.susp && s.c0 != null && s.c1 != null)) return;
    ctx.strokeStyle = P.red; ctx.lineWidth = p >= 1 ? 1.4 : 1; ctx.beginPath();
    for (const o of [hw, -hw]) {
      if (((nx + ny) * o > 0) !== front) continue;
      const a = T(s.x0 + nx * o, s.y0 + ny * o, s.c0), b = T(s.x1 + nx * o, s.y1 + ny * o, s.c1);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      if (p >= 0.5 && s.c0 > s.z0 + 2) {
        const d = T(s.x0 + nx * o, s.y0 + ny * o, s.z0 + 1);
        ctx.moveTo(Math.round(a[0]) + 0.5, a[1]); ctx.lineTo(Math.round(a[0]) + 0.5, d[1]);   // pendural na vertical exata
      }
    }
    ctx.stroke();
    ctx.lineWidth = 1;
  };
  cables(false);
  // face lateral visível + tabuleiro
  const A = [s.x0 + nx * hw, s.y0 + ny * hw], B = [s.x1 + nx * hw, s.y1 + ny * hw], C = [s.x1 - nx * hw, s.y1 - ny * hw], D = [s.x0 - nx * hw, s.y0 - ny * hw];
  for (const [a, b, za, zb] of [[D, C, s.z0, s.z1], [B, A, s.z1, s.z0]]) {
    const ex = b[0] - a[0], ey = b[1] - a[1];
    if (ey - ex <= 0) continue;
    ctx.fillStyle = -ex > ey ? cSideA : cSideB;
    ctx.beginPath(); polyS(ctx, [T(a[0], a[1], za - depth), T(b[0], b[1], zb - depth), T(b[0], b[1], zb), T(a[0], a[1], za)]); ctx.fill();
    if (red && p >= 0.5) { // treliça
      ctx.strokeStyle = P.redDk; ctx.lineWidth = 1; ctx.beginPath();
      const q0 = T(a[0], a[1], za - depth), q1 = T(b[0], b[1], zb), q2 = T(b[0], b[1], zb - depth), q3 = T(a[0], a[1], za);
      ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.moveTo(q3[0], q3[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke();
    }
  }
  ctx.fillStyle = cTop; ctx.beginPath(); polyS(ctx, [T(A[0], A[1], s.z0), T(B[0], B[1], s.z1), T(C[0], C[1], s.z1), T(D[0], D[1], s.z0)]); ctx.fill();
  ctx.strokeStyle = red ? P.red : P.concDk; ctx.lineWidth = 1; ctx.beginPath();
  let q = T(A[0], A[1], s.z0 + 1), r = T(B[0], B[1], s.z1 + 1); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]);
  q = T(D[0], D[1], s.z0 + 1); r = T(C[0], C[1], s.z1 + 1); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke();
  cables(true);
  if (s.stay) {
    const [tx, ty] = s.stay, H = s.b.towerH * 0.94;
    ctx.strokeStyle = P.flat; ctx.lineWidth = 1; ctx.beginPath();
    for (const o of [hw, -hw]) {
      const a = T(s.x0 + nx * o, s.y0 + ny * o, s.z0), b = T(tx + nx * o, ty + ny * o, H);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
  }
}

function drawTower(ctx, t, T, p, P) {
  const red = t.b.color === 'red', nx = -t.dy, ny = t.dx, hw = t.W / 2 + 2;
  const cA = red ? P.redLt : P.conc, cB = red ? P.red : P.concDk, top = red ? P.redLt : P.flat;
  const legs = [-1, 1].map(sg => [t.x + nx * hw * sg, t.y + ny * hw * sg]);
  legs.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]));
  const beams = red ? [t.zd - 12, t.zd + 35, t.zd + 75, t.H - 4] : [t.zd - 6, t.H * 0.72];
  const drawBeam = z => drawBox(ctx, T, t.x, t.y, nx, ny, hw * 2, red ? 5 : 6, z - (red ? 4 : 5), z, top, cA, cB);
  drawBox(ctx, T, legs[0][0], legs[0][1], t.dx, t.dy, red ? 8 : 10, red ? 6 : 7, t.zg, t.H, top, cA, cB);
  for (const z of beams) drawBeam(z);
  drawBox(ctx, T, legs[1][0], legs[1][1], t.dx, t.dy, red ? 8 : 10, red ? 6 : 7, t.zg, t.H, top, cA, cB);
}

// --------------------------------------------------------------- ladrilho
const L_COL = { 1: 'motor', 2: 'motor', 3: 'major', 4: 'major', 5: 'road', 6: 'road', 7: 'road', 8: 'plaza', 9: 'foot' };
// lavoura: talhões de 240 m, cada um com o seu tom e a direção das fileiras
const CELL = 240;
function drawFields(ctx, SX, SY, ox, oy, p, P) {
  const w = TS / p, X = [ox, ox + w];
  const [zl, zh] = TER.folha ? faixa(ox, ox + w, oy, oy + w, KZ) : [0, 340], top = (zh - zl) * KZ;
  oy += zl * KZ;
  const i0 = Math.floor((oy + ox / 2) / CELL) - 1;
  const x0 = Math.floor((X[0] / 2 + oy) / CELL) - 1, x1 = Math.ceil((X[1] / 2 + oy + w + top) / CELL) + 1;
  for (let i = Math.min(i0, x0); i <= x1; i++) {
    const j0 = Math.floor((i * CELL - X[1]) / CELL) - 1, j1 = Math.ceil(((i + 1) * CELL - X[0]) / CELL) + 1;
    for (let j = j0; j <= j1; j++) {
      const x = i * CELL, y = j * CELL, zc = H(x + CELL / 2, y + CELL / 2), sy = SY(x + CELL / 2, y + CELL / 2, zc);
      if (sy < -(CELL / 2 + 70) * p || sy > TS + (CELL / 2 + 70) * p) continue;
      const h = Math.abs((i * 73856093) ^ (j * 19349663)) % 997, tone = h % 4, flip = (h >> 3) % 2;
      const pt = (a, b) => { const X = x + (flip ? b : a), Y = y + (flip ? a : b); return [SX(X, Y), SY(X, Y, H(X, Y))]; };
      const n = 6, q = [];
      for (let k = 0; k <= n; k++) q.push(pt(k * CELL / n, 0));
      for (let k = 1; k <= n; k++) q.push(pt(CELL, k * CELL / n));
      for (let k = n - 1; k >= 0; k--) q.push(pt(k * CELL / n, CELL));
      for (let k = n - 1; k > 0; k--) q.push(pt(0, k * CELL / n));
      ctx.fillStyle = P['fd' + tone]; ctx.beginPath(); q.forEach((c, k) => (k ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.closePath(); ctx.fill();
      if (tone === 3) continue;
      ctx.strokeStyle = P['rw' + tone]; ctx.lineWidth = Math.max(1, 1.6 * p); ctx.beginPath();
      for (let b = 6; b < CELL; b += 12) for (let k = 0; k <= n; k++) { const c = pt(k * CELL / n, b); k ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }
      ctx.stroke();
    }
  }
}

export function renderTile(ctx, opt) {
  const { p, ox, oy, chunks, objs, P, overview } = opt;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = P.land; ctx.fillRect(0, 0, TS, TS);
  const SX = (x, y) => ((x - y) - ox) * p, SY = (x, y, z) => ((x + y) / 2 - z * KZ - oy) * p;
  if (TER.folha) {
    ctx.fillStyle = P.edge; ctx.fillRect(0, 0, TS, TS);
    ctx.fillStyle = P.land; ctx.beginPath();
    for (const c of chunks) {
      const { pts: r, z } = c.base;
      ctx.moveTo(SX(r[0], r[1]), SY(r[0], r[1], z[0]));
      for (let i = 2; i < r.length; i += 2) ctx.lineTo(SX(r[i], r[i + 1]), SY(r[i], r[i + 1], z[i >> 1]));
      ctx.closePath();
    }
    ctx.fill();
  } else if (opt.world) { // fora do recorte do mapa: papel
    const w = opt.world;
    ctx.fillStyle = P.edge; ctx.beginPath(); ctx.rect(-10, -10, TS + 20, TS + 20);
    const c = [[w[0], w[1]], [w[2], w[1]], [w[2], w[3]], [w[0], w[3]]];
    c.forEach(([x, y], i) => i ? ctx.lineTo(SX(x, y), SY(x, y, 0)) : ctx.moveTo(SX(x, y), SY(x, y, 0)));
    ctx.closePath(); ctx.fill('evenodd');
  }
  const ground = [];
  for (const c of chunks) for (const g of c.ground) ground.push(g);
  ground.sort((a, b) => G_ORDER[a.kind] - G_ORDER[b.kind]);
  const farm = !overview && p >= 1 && opt.fields ? new Path2D() : null;
  for (let gi = 0; gi < ground.length; gi++) {
    const g = ground[gi];
    ctx.fillStyle = (opt.cityPattern && (g.kind === 7 || g.kind === 8)) ? opt.cityPattern : (P[G_COL[g.kind]] || P.land);
    ctx.beginPath();
    for (const { pts: r, z } of g.dr || g.rings.map(r => ({ pts: r, z: new Float32Array(r.length / 2) }))) {
      ctx.moveTo(SX(r[0], r[1]), SY(r[0], r[1], z[0]));
      for (let i = 2; i < r.length; i += 2) ctx.lineTo(SX(r[i], r[i + 1]), SY(r[i], r[i + 1], z[i >> 1]));
      ctx.closePath();
      if (farm && g.kind === G.FARM) { farm.moveTo(SX(r[0], r[1]), SY(r[0], r[1], z[0])); for (let i = 2; i < r.length; i += 2) farm.lineTo(SX(r[i], r[i + 1]), SY(r[i], r[i + 1], z[i >> 1])); farm.closePath(); }
    }
    ctx.fill('evenodd');
    if (farm && g.kind === G.FARM && ground[gi + 1]?.kind !== G.FARM) { ctx.save(); ctx.clip(farm, 'evenodd'); drawFields(ctx, SX, SY, ox, oy, p, P); ctx.restore(); }
  }
  // linhas
  const lines = [];
  for (const c of chunks) for (const l of c.lines) lines.push(l);
  const ORD = k => k === 14 ? -3 : k === 12 || k === 13 ? -2 : k === 9 ? -1 : k === 10 || k === 11 ? 20 : 10 - k;
  lines.sort((a, b) => ORD(a.kind) - ORD(b.kind));
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const stroke = (l, w, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(w * p, 1.1); ctx.beginPath();
    const r = l.dp || l.pts, z = l.dz;
    ctx.moveTo(SX(r[0], r[1]), SY(r[0], r[1], z ? z[0] : 0));
    for (let i = 2; i < r.length; i += 2) ctx.lineTo(SX(r[i], r[i + 1]), SY(r[i], r[i + 1], z ? z[i >> 1] : 0));
    ctx.stroke();
  };
  for (const l of lines) {
    if (l.kind === 14) stroke(l, l.w, P.water);
    else if (l.kind === 12 || l.kind === 13) stroke(l, l.w, P.runway);
  }
  if (p >= 0.5) for (const l of lines) if (l.kind >= 1 && l.kind <= 8 && !(l.kind === 7 && p < 1)) stroke(l, l.w + 2.2, P.case);
  for (const l of lines) {
    const k = l.kind;
    if (k === 9 && p >= 1) stroke(l, l.w, P.foot);
    else if (k >= 1 && k <= 8) { if (k === 7 && p < 0.5) continue; stroke(l, l.w, P[L_COL[k]]); }
  }
  for (const l of lines) {
    if (l.kind === 10) { stroke(l, 3.2, P.rail); }
    else if (l.kind === 11 && p >= 0.5) stroke(l, 1.4, P.tram);
    else if (l.kind === 12 && p >= 0.25) { ctx.setLineDash([30 * p, 30 * p]); stroke(l, 1, P.runMark); ctx.setLineDash([]); }
  }
  if (!overview) shadeHills(ctx, ox, oy, p, opt.dentro);
  // lampiões à noite
  if (P.night && p >= 0.5) {
    ctx.fillStyle = P.lamp;
    const sz = Math.max(1, Math.round(1.2 * p));
    for (const l of lines) {
      if (l.kind < 1 || l.kind > 6) continue;
      const r = l.pts;
      let acc = 0;
      for (let i = 2; i < r.length; i += 2) {
        const dx = r[i] - r[i - 2], dy = r[i + 1] - r[i - 1], L = Math.hypot(dx, dy);
        for (let s = (30 - acc % 30); s < L; s += 30) {
          const x = r[i - 2] + dx * s / L, y = r[i - 1] + dy * s / L;
          ctx.fillRect(Math.round(SX(x, y)), Math.round(SY(x, y, H(x, y))), sz, sz);
        }
        acc += L;
      }
    }
  }
  // objetos com altura, por profundidade
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const T = makeT(ox, oy, p);
  const X0 = ox, Y0 = oy, X1 = ox + TS / p, Y1 = oy + TS / p;
  const list = [];
  const take = o => { const b = o.ib; if (b[2] >= X0 && b[0] <= X1 && b[3] >= Y0 && b[1] <= Y1) list.push(o); };
  if (!overview) for (const c of chunks) for (const o of c.objs) { if (o.t === 't' && p < 0.25) continue; take(o); }
  for (const o of objs) take(o);
  list.sort((a, b) => a.depth - b.depth);
  for (const o of list) {
    if (o.t === 'b') drawBuilding(ctx, o, T, p, P);
    else if (o.t === 't') drawTree(ctx, o, T, p, P);
    else if (o.t === 'bs') drawBridgeSeg(ctx, o, T, p, P);
    else if (o.t === 'tw') drawTower(ctx, o, T, p, P);
    else if (o.t === 'lm') o.draw(ctx, T, p, P);
  }
  quantize(ctx, P, opt.tx, opt.ty, p);
}

// sombreado das colinas: cada célula de 20 m do relevo escurece (multiply) ou
// clareia (screen) o chão já pintado; a quantização devolve tudo à paleta.
const LIGHT = (() => { const v = [-0.62, -0.2, 0.76], n = Math.hypot(...v); return v.map(c => c / n); })();
function shadeHills(ctx, ox, oy, p, dentro) {
  if (!TER.ready) return;
  const rx = TER.folha ? 0 : TER.x0, ry = TER.folha ? 0 : TER.y0, c = TER.folha ? TER.fina : TER.cell;
  const [zl, zh] = faixa(ox, ox + TS / p, oy, oy + TS / p, KZ);
  const X0 = ox, X1 = ox + TS / p, Y0 = oy + zl * KZ, Y1 = oy + TS / p + zh * KZ;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [X, Y] of [[X0, Y0], [X1, Y0], [X0, Y1], [X1, Y1]]) {
    const x = Y + X / 2, y = Y - X / 2;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const livre = !!TER.folha;
  const i0 = Math.max(livre ? -1e6 : 0, Math.floor((x0 - rx) / c)), i1 = Math.min(livre ? 1e6 : TER.nx - 2, Math.ceil((x1 - rx) / c));
  const j0 = Math.max(livre ? -1e6 : 0, Math.floor((y0 - ry) / c)), j1 = Math.min(livre ? 1e6 : TER.ny - 2, Math.ceil((y1 - ry) / c));
  const paths = [new Path2D(), new Path2D(), new Path2D()];
  const flat = LIGHT[2];
  let any = false;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    if (livre) {                                  // folha guardada, sem chão desenhado: fica papel
      const x = i * c, y = j * c, X = x - y;
      if (X < X0 - 2 * c || X > X1 + 2 * c || !dentro(x + c / 2, y + c / 2)) continue;
    }
    const z00 = Hn(i, j), z10 = Hn(i + 1, j), z01 = Hn(i, j + 1), z11 = Hn(i + 1, j + 1);
    if (z00 + z10 + z01 + z11 < 2) continue;
    if (livre && Math.min(z00, z10, z01, z11) < TER.mar + 3) continue;   // beira do mar: a sombra da encosta cairia na água
    const gx = (z10 + z11 - z00 - z01) / (2 * c), gy = (z01 + z11 - z00 - z10) / (2 * c);
    const d = (-gx * LIGHT[0] - gy * LIGHT[1] + LIGHT[2]) / Math.hypot(gx, gy, 1) - flat;
    const lv = d < -0.16 ? 1 : d < -0.05 ? 0 : d > 0.05 ? 2 : -1;
    if (lv < 0) continue;
    const xa = rx + i * c, ya = ry + j * c;
    const q = [[xa, ya, z00], [xa + c, ya, z10], [xa + c, ya + c, z11], [xa, ya + c, z01]].map(([x, y, z]) => [((x - y) - ox) * p, ((x + y) / 2 - z * KZ - oy) * p]);
    if (Math.max(q[0][0], q[1][0], q[2][0], q[3][0]) < 0 || Math.min(q[0][0], q[1][0], q[2][0], q[3][0]) > TS) continue;
    if (Math.max(q[0][1], q[1][1], q[2][1], q[3][1]) < 0 || Math.min(q[0][1], q[1][1], q[2][1], q[3][1]) > TS) continue;
    const P2 = paths[lv];
    P2.moveTo(q[0][0], q[0][1]); P2.lineTo(q[1][0], q[1][1]); P2.lineTo(q[2][0], q[2][1]); P2.lineTo(q[3][0], q[3][1]); P2.closePath();
    any = true;
  }
  if (!any) return;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgb(230,230,230)'; ctx.fill(paths[0]);
  ctx.fillStyle = 'rgb(204,204,204)'; ctx.fill(paths[1]);
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = 'rgb(26,26,26)'; ctx.fill(paths[2]);
  ctx.restore();
}

// tira os tons intermediários do antialiasing: tudo volta para a paleta
const qcache = new Map();
function quantize(ctx, P, tx, ty, p) {
  const img = ctx.getImageData(0, 0, TS, TS), d = img.data, pal = P.quant;
  const key = P.night ? 'n' : 'd';
  let cache = qcache.get(key); if (!cache) { cache = new Map(); qcache.set(key, cache); }
  const sea = hex(P.sea), seaHi = hex(P.seaHi), seaLo = hex(P.seaLo);
  for (let i = 0; i < d.length; i += 4) {
    const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let c = cache.get(k);
    if (c === undefined) {
      let best = 1e9; c = 0;
      for (let j = 0; j < pal.length; j++) {
        const q = pal[j], dr = q[0] - d[i], dg = q[1] - d[i + 1], db = q[2] - d[i + 2];
        const dd = dr * dr * 2 + dg * dg * 3 + db * db;
        if (dd < best) { best = dd; c = j; }
      }
      cache.set(k, c);
    }
    let q = pal[c];
    if (q === sea || (q[0] === sea[0] && q[1] === sea[1] && q[2] === sea[2])) {
      const px = (i >> 2) % TS, py = (i >> 2) / TS | 0;
      const gx = tx * TS + px, gy = ty * TS + py;
      const h = hash(gx >> 1, gy, p * 8 | 0);
      if (h < 0.025) q = seaHi; else if (h > 0.985) q = seaLo;
    }
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
}
