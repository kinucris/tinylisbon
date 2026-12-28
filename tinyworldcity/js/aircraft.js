// Tiny World — aeronaves do jogador: biplano com a bandeira do país, hidroavião e disco voador.
// Cada uma é uma lista de polígonos em coordenadas locais (f frente, r direita, u cima),
// o que deixa rodar o tonneau (roll) e o looping (pitch) só girando os pontos.
export const CRAFTS = [
  { id: 'biplano', nome: 'Biplano' },
  { id: 'hidro', nome: 'Hidroavião' },
  { id: 'disco', nome: 'Disco voador' },
];

// bandeira na deriva: a: faixa de trás, b: faixa da frente, c: centro, w: pontas das asas
const FLAGS = {
  pt: { a: '#046a38', b: '#da291c', c: '#ffcc29', w: '#da291c' },
  br: { a: '#009739', b: '#009739', c: '#fedd00', d: '#012169', w: '#009739' },
};
let FL = FLAGS.pt, qual = 'pt';
export function setFlag(id) { const antes = qual; qual = FLAGS[id] ? id : 'pt'; FL = FLAGS[qual]; return antes; }      // devolve a que estava
// pintura escolhida pelo jogador (roteiros.js): { f: fuselagem e faixas, w: asas }, ou null para a de cada aeronave
let PIN = null;
export function setPintura(p) { const antes = PIN; PIN = p && p.f ? p : null; return antes; }
const tom = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// f0..f1: comprimento da deriva; u0..u1: altura
function flag(P, f0, f1, f1t, u0, u1) {
  const m = f0 + (f1 - f0) * 0.4;
  P.push({ c: FL.a, pts: [[f0, 0, u0], [m, 0, u0], [m, 0, u1], [f0, 0, u1]] });
  P.push({ c: FL.b, pts: [[m, 0, u0], [f1, 0, u0], [f1t, 0, u1], [m, 0, u1]] });
  const cf = FL.d ? (f0 + f1t) / 2 + 0.1 : m, cu = (u0 + u1) / 2;
  if (FL.d) {                                               // losango amarelo e círculo azul
    P.push({ c: FL.c, pts: [[cf - 1.2, 0, cu], [cf, 0, cu - 1.1], [cf + 1.2, 0, cu], [cf, 0, cu + 1.1]] });
    P.push({ c: FL.d, pts: [[cf - 0.45, 0, cu - 0.45], [cf + 0.45, 0, cu - 0.45], [cf + 0.45, 0, cu + 0.45], [cf - 0.45, 0, cu + 0.45]] });
  } else P.push({ c: FL.c, pts: [[cf - 0.3, 0, cu - 0.35], [cf + 0.3, 0, cu - 0.35], [cf + 0.3, 0, cu + 0.35], [cf - 0.3, 0, cu + 0.35]] });
}

function biplane(t, night) {
  let W = night ? '#b7a46a' : '#f2e3b3', Wd = night ? '#8f7f50' : '#d9c58e', F = night ? '#8a2a22' : '#c0392b', Fd = night ? '#6a1f19' : '#932a1f';
  if (PIN) { const n = night ? .7 : 1; W = tom(PIN.w, n); Wd = tom(PIN.w, n * .88); F = tom(PIN.f, n); Fd = tom(PIN.f, n * .77); }
  const P = [];
  const rect = (f0, f1, r0, r1, u, c) => P.push({ c, pts: [[f0, r0, u], [f1, r0, u], [f1, r1, u], [f0, r1, u]] });
  rect(-1.6, 1.6, -10, 10, 0, Wd);                           // asa de baixo
  rect(-9, -6.5, -3.6, 3.6, 0.9, Wd);                        // estabilizador
  P.push({ c: Fd, pts: [[7, -1, 0], [-9, -0.4, 0.4], [-9, -0.4, 1.6], [7, -1, 1.8]] });   // lados da fuselagem
  P.push({ c: Fd, pts: [[7, 1, 0], [-9, 0.4, 0.4], [-9, 0.4, 1.6], [7, 1, 1.8]] });
  P.push({ c: F, pts: [[7, -1, 1.8], [-9, -0.4, 1.6], [-9, 0.4, 1.6], [7, 1, 1.8]] });     // dorso
  P.push({ c: '#3a3a3a', pts: [[2.5, -0.7, 1.85], [0.5, -0.7, 1.85], [0.5, 0.7, 1.85], [2.5, 0.7, 1.85]] }); // cabine
  flag(P, -9, -6, -6.6, 1.6, 4.6);
  rect(-1.6, 1.6, -10, 10, 3.2, W);                          // asa de cima
  P.push({ c: FL.w, pts: [[-1.2, -9.6, 3.21], [1.2, -9.6, 3.21], [1.2, -7.6, 3.21], [-1.2, -7.6, 3.21]] });
  P.push({ c: FL.w, pts: [[-1.2, 7.6, 3.21], [1.2, 7.6, 3.21], [1.2, 9.6, 3.21], [-1.2, 9.6, 3.21]] });
  const a = t * 40;                                          // hélice
  P.push({ line: true, c: '#555', pts: [[7.2, Math.cos(a) * 2.6, 0.9 + Math.sin(a) * 2.6], [7.2, -Math.cos(a) * 2.6, 0.9 - Math.sin(a) * 2.6]] });
  for (const r of [-6, 6]) P.push({ line: true, c: '#6b5a3a', pts: [[0, r, 0], [0, r, 3.2]] });   // montantes
  return P;
}

function seaplane(t, night) {
  let B = night ? '#5d7fa6' : '#f4f4f0', Bd = night ? '#46617f' : '#cfd3d6', S = night ? '#2f4b74' : '#1f5fae';
  if (PIN) { const n = night ? .7 : 1; B = tom(PIN.w, n); Bd = tom(PIN.w, n * .85); S = tom(PIN.f, n); }
  const P = [];
  for (const r of [-3.2, 3.2]) P.push({ c: Bd, pts: [[6, r - 0.6, -3], [-5, r - 0.6, -3], [-5, r + 0.6, -3], [6, r + 0.6, -3]] });   // flutuadores
  for (const r of [-3.2, 3.2]) P.push({ line: true, c: '#777', pts: [[1, r, -3], [1, r * 0.3, 0]] });
  P.push({ c: Bd, pts: [[8, -1.1, 0], [-10, -0.4, 0.6], [-10, -0.4, 1.8], [8, -1.1, 2]] });
  P.push({ c: Bd, pts: [[8, 1.1, 0], [-10, 0.4, 0.6], [-10, 0.4, 1.8], [8, 1.1, 2]] });
  P.push({ c: B, pts: [[8, -1.1, 2], [-10, -0.4, 1.8], [-10, 0.4, 1.8], [8, 1.1, 2]] });
  P.push({ c: S, pts: [[8, -1.12, 1], [-10, -0.42, 1.1], [-10, -0.42, 1.3], [8, -1.12, 1.3]] });
  P.push({ c: B, pts: [[-10, -4, 1.7], [-8, -4, 1.7], [-8, 4, 1.7], [-10, 4, 1.7]] });
  flag(P, -10, -7, -7.8, 1.8, 5);
  P.push({ c: B, pts: [[-1.8, -12, 2.6], [1.8, -12, 2.6], [1.8, 12, 2.6], [-1.8, 12, 2.6]] });   // asa alta
  P.push({ c: S, pts: [[-1.8, -12, 2.61], [1.8, -12, 2.61], [1.8, -10, 2.61], [-1.8, -10, 2.61]] });
  P.push({ c: S, pts: [[-1.8, 10, 2.61], [1.8, 10, 2.61], [1.8, 12, 2.61], [-1.8, 12, 2.61]] });
  const a = t * 40;
  P.push({ line: true, c: '#555', pts: [[8.2, Math.cos(a) * 2.4, 1 + Math.sin(a) * 2.4], [8.2, -Math.cos(a) * 2.4, 1 - Math.sin(a) * 2.4]] });
  return P;
}

function ufo(t, night) {
  const P = [], N = 16;
  const ring = (R, u) => Array.from({ length: N }, (_, i) => [Math.cos(i / N * 6.283) * R, Math.sin(i / N * 6.283) * R, u]);
  P.push({ c: night ? '#4b5060' : '#8d939c', pts: ring(9, 0) });
  P.push({ c: PIN ? tom(PIN.f, night ? .7 : 1) : night ? '#6c7484' : '#c5cad1', pts: ring(7.5, 0.9) });
  P.push({ c: PIN ? tom(PIN.w, night ? .7 : 1) : night ? '#6fd3c4' : '#9fe6dc', pts: ring(3.8, 2.6) });
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * 6.283 + t * 2, on = ((t * 4 + i) | 0) % 2 === 0;
    P.push({ dot: true, c: on ? '#ffe45c' : '#ff5ad2', pts: [[Math.cos(a) * 8.4, Math.sin(a) * 8.4, 0.5]] });
  }
  return P;
}

const SHAPES = { biplano: biplane, hidro: seaplane, disco: ufo };

// roll: ângulo do tonneau (em torno do eixo f); pitch: ângulo do looping (em torno do eixo r)
export function drawAircraft(ctx, T, kind, x, y, z, dx, dy, roll, pitch, t, zg, night, p) {
  const polys = (SHAPES[kind] || biplane)(t, night);
  const rx = -dy, ry = dx, cr = Math.cos(roll), sr = Math.sin(roll), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const S = 1.9;                                              // um pouco maior que o real, para se ver bem
  const W = ([f, r, u]) => {
    let r1 = r * cr - u * sr, u1 = r * sr + u * cr;          // tonneau
    const f2 = f * cp - u1 * sp, u2 = f * sp + u1 * cp;      // looping
    return [x + (dx * f2 + rx * r1) * S, y + (dy * f2 + ry * r1) * S, u2 * S];
  };
  const world = polys.map(pl => ({ ...pl, w: pl.pts.map(W) }));
  // sombra no chão
  if (z - zg > 1) {
    ctx.fillStyle = night ? 'rgba(0,0,10,0.35)' : 'rgba(40,40,30,0.25)';
    for (const pl of world) {
      if (pl.line || pl.dot) continue;
      ctx.beginPath();
      pl.w.forEach(([a, b], i) => { const q = T(a, b, zg); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.closePath(); ctx.fill();
    }
  }
  // de baixo para cima e de trás para a frente
  world.sort((a, b) => avg(a.w, 2) - avg(b.w, 2) || (avg(a.w, 0) + avg(a.w, 1)) - (avg(b.w, 0) + avg(b.w, 1)));
  for (const pl of world) {
    const q = pl.w.map(([a, b, c]) => T(a, b, z + c));
    if (pl.dot) { ctx.fillStyle = pl.c; ctx.fillRect(Math.round(q[0][0]) - 1, Math.round(q[0][1]) - 1, 2, 2); continue; }
    if (pl.line) { ctx.strokeStyle = pl.c; ctx.lineWidth = Math.max(1, p * 0.5); ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.stroke(); continue; }
    ctx.fillStyle = pl.c; ctx.beginPath();
    q.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b));
    ctx.closePath(); ctx.fill();
  }
}
function avg(w, k) { let s = 0; for (const v of w) s += v[k]; return s / w.length; }
