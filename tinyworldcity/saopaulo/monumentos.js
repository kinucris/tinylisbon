// São Paulo — miniaturas dos marcos. Plantas tiradas dos contornos do OSM; alturas do OSM ou aproximadas por foto.
import { miniatures } from '../js/miniaturas.js';

const LIST = [
  ['Catedral da Sé', -23.55128, -46.63438, 30, 97, se, 1.99 - Math.PI],
  // a Paulista corre na vertical do ecrã e esconderia o vão: a miniatura gira 13° e o anexo de 70 m fica baixo
  ['MASP', -23.56150, -46.65596, 20, 25, masp, -2.6],
  ['MASP, edifício Pietro Maria Bardi', -23.56179, -46.65537, 12, 8, anexo, -0.807],
  ['Farol Santander', -23.54581, -46.63413, 14, 161, santander, -0.824],
  ['Theatro Municipal', -23.54526, -46.63866, 26, 34, theatro, 2.124 - Math.PI],
  ['Estação da Luz', -23.53510, -46.63532, 40, 60, luz, 0.271],
  ['Museu do Ipiranga', -23.58558, -46.60972, 36, 34, ipiranga, -0.088],
  ['Obelisco do Ibirapuera', -23.58474, -46.65474, 8, 72, obelisco, 0.916],
  ['Monumento às Bandeiras', -23.58005, -46.66069, 10, 11, bandeiras, 0.785],
  ['Mercadão', -23.54174, -46.62942, 45, 26, mercadao, 1.955],
  ['Ponte Estaiada', -23.61271, -46.69894, 12, 138, estaiada, 0],
];
export const landmarkObjects = LL2W => {
  const out = miniatures(LIST, LL2W);
  const e = out.find(o => o.n === 'Ponte Estaiada');       // as pistas vão muito além do raio de corte
  e.ib = [e.ib[0] - 420, e.ib[1] - 60, e.ib[2] + 420, e.ib[3] + 330];
  return out;
};

const night = P => P.sea === '#14223c';
const tom = (P, d, n) => night(P) ? n : d;
const CREME = P => tom(P, ['#d8c9a4', '#e9dcbb', '#f4eacf'], ['#59523f', '#686049', '#726a53']);
const PEDRA = P => tom(P, ['#a9a69c', '#c2bfb4', '#d3d0c6'], ['#4a4a50', '#58585e', '#626268']);
const COBRE = P => tom(P, ['#6f9c8b', '#86b3a1'], ['#33504a', '#3d5d56']);
// pinta as partes da mais distante para a mais próxima de quem olha
function partes(o, L) {
  const a = Math.cos(o.rot) + Math.sin(o.rot), b = Math.cos(o.rot) - Math.sin(o.rot);
  L.sort((p, q) => (p[0] * a + p[1] * b) - (q[0] * a + q[1] * b)).forEach(p => p[2]());
}

// Sé: duas torres de 92 m na fachada, nave longa e a cúpula sobre o cruzeiro
function se(ctx, T, o, p, P, k) {
  const C = PEDRA(P), V = night(P) ? P.lit : '#46607a', R = COBRE(P);
  const torre = v => [49, v, () => {
    k.box(49, v, 13, 13, 0, 52, C); if (p >= 1) for (const z of [12, 26, 40]) { k.pane('v', 49, v + 6.55, 3, z, z + 8, V); k.pane('u', 55.55, v, 3, z, z + 8, V); k.pane('u', 42.45, v, 3, z, z + 8, V); }
    for (const a of [-5.4, 5.4]) for (const b of [-5.4, 5.4]) k.pyr(49 + a, v + b, 2.2, 2.2, 52, 9, C);
    k.box(49, v, 8.6, 8.6, 52, 62, C); k.pyr(49, v, 8.6, 8.6, 62, 30, R); k.box(49, v, 0.6, 0.6, 91, 96, P.stoneDk);
  }];
  partes(o, [torre(-15), torre(15),
    [46, 0, () => { k.box(48, 0, 12, 18, 0, 34, C); k.gable(48, 0, 12, 18, 34, 9, R, C[1]); }],
    [10, 0, () => { k.box(10, 0, 66, 40, 0, 17, C); k.box(10, 0, 66, 19, 17, 30, C); k.gable(10, 0, 66, 20, 30, 8, R, C[1]);
      if (p >= 1) for (let u = -18; u < 42; u += 7) { k.pane('v', u, 20.05, 2.4, 4, 13, V); k.pane('v', u, 9.55, 2.2, 20, 27, V); } }],
    [-30, 0, () => { k.box(-30, 0, 22, 46, 0, 28, C); k.gable(-30, 0, 22, 20, 28, 8, R, C[1]); if (p >= 1) for (const v of [-14, 0, 14]) { k.pane('u', -41.05, v, 4, 8, 22, V); }
      k.box(-30, 0, 17, 17, 28, 42, C); if (p >= 1) for (const a of [-5, 0, 5]) { k.pane('v', -30 + a, 8.55, 2, 31, 39, V); k.pane('u', -38.55, a, 2, 31, 39, V); }
      k.box(-30, 0, 14, 14, 42, 48, R); k.box(-30, 0, 9.5, 9.5, 48, 54, R); k.pyr(-30, 0, 7, 7, 54, 9, R); k.box(-30, 0, 0.5, 0.5, 62, 66, P.stoneDk); }],
    [-49, 0, () => { k.box(-48, 0, 14, 24, 0, 20, C); k.pyr(-48, 0, 14, 24, 20, 8, R); if (p >= 1) for (const v of [-7, 0, 7]) k.pane('u', -55.05, v, 2.4, 5, 15, V); }]]);
}

// MASP: a caixa de vidro pendurada em dois pórticos vermelhos, com o vão livre embaixo
function masp(ctx, T, o, p, P, k) {
  const n = night(P), R = n ? ['#7a2320', '#8f2a26', '#a0332e'] : ['#b52a25', '#d2352e', '#e2483f'], G = n ? [P.lit, P.lit, '#55555c'] : ['#54697a', '#6f8697', '#d9d7cf'], C = PEDRA(P);
  k.box(0, 0, 76, 30, 0, 0.5, C);
  partes(o, [[-37, -9, () => k.box(-37, -9, 3, 4, 0, 24, R)], [37, -9, () => k.box(37, -9, 3, 4, 0, 24, R)]]);
  k.box(0, 0, 70, 29, 8.4, 10, C); k.box(0, 0, 70, 29, 10, 21, G); k.box(0, 0, 71, 30, 21, 22, C);
  if (p >= 1) for (let u = -31.5; u <= 32; u += 7) { k.pane('v', u, 14.55, 0.5, 10, 21, C[2]); k.pane('v', u, -14.55, 0.5, 10, 21, C[2]); }
  k.box(0, -9, 77, 3.4, 22, 25, R);
  partes(o, [[-37, 9, () => k.box(-37, 9, 3, 4, 0, 24, R)], [37, 9, () => k.box(37, 9, 3, 4, 0, 24, R)]]);
  k.box(0, 9, 77, 3.4, 22, 25, R);
}

function anexo(ctx, T, o, p, P, k) { k.box(0, 0, 44, 20, 0, 8, night(P) ? ['#33343a', '#3c3d44', '#45464d'] : ['#5a5b60', '#6b6c72', '#85868c']); }

// Farol Santander (Banespão): degraus art déco até o farol no topo
function santander(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5f5e62', '#6d6c70', '#77767a'] : ['#cfcabd', '#e6e2d6', '#f5f2e8'], V = n ? P.lit : '#7f8b95';
  const S = [[46, 17, 0, 62], [33, 16, 62, 92], [24, 15, 92, 118], [16, 12, 118, 134], [9, 8, 134, 146]];
  for (const [L, W, a, b] of S) {
    k.box(0, 0, L, W, a, b, C);
    if (p >= 0.5) for (let u = -L / 2 + 2.5; u < L / 2 - 1; u += 3.6) { k.pane('v', u, W / 2 + 0.05, 1.3, a + 3, b - 2.5, V); k.pane('v', u, -W / 2 - 0.05, 1.3, a + 3, b - 2.5, V); }
    if (p >= 0.5) for (let v = -W / 2 + 2.5; v < W / 2 - 1; v += 3.6) { k.pane('u', L / 2 + 0.05, v, 1.3, a + 3, b - 2.5, V); k.pane('u', -L / 2 - 0.05, v, 1.3, a + 3, b - 2.5, V); }
  }
  k.box(0, 0, 5, 5, 146, 151, n ? '#ffe9a0' : '#e8dfc4'); k.pyr(0, 0, 5.4, 5.4, 151, 4, C); k.box(0, 0, 0.7, 0.7, 154, 161, P.stoneDk);
}

// Theatro Municipal: foyer na frente, plateia com cúpula e a caixa do palco atrás
function theatro(ctx, T, o, p, P, k) {
  const C = CREME(P), R = COBRE(P), V = night(P) ? P.lit : '#5a5348';
  const jan = (L, W, u0, z0, z1) => { if (p < 1) return; for (let u = -L / 2 + 3; u < L / 2 - 1; u += 5) { k.pane('v', u0 + u, W / 2 + 0.05, 2, z0, z1, V); k.pane('v', u0 + u, -W / 2 - 0.05, 2, z0, z1, V); } for (let v = -W / 2 + 4; v < W / 2 - 2; v += 6) { k.pane('u', u0 + L / 2 + 0.05, v, 2.4, z0, z1, V); k.pane('u', u0 - L / 2 - 0.05, v, 2.4, z0, z1, V); } };
  partes(o, [
    [-30, 0, () => { k.box(-28, 0, 26, 42, 0, 24, C); jan(26, 42, -28, 4, 18); k.gable(-28, 0, 26, 42, 24, 8, R, C[1]); }],
    [4, 0, () => { k.box(4, 0, 38, 50, 0, 17, C); jan(38, 50, 4, 3, 7); jan(38, 50, 4, 9, 15); k.box(4, 0, 26, 28, 17, 21, C); k.pyr(4, 0, 27, 29, 21, 11, R); k.box(4, 0, 4, 4, 29, 33, C); }],
    [34, 0, () => { k.box(33, 0, 20, 54, 0, 19, C); jan(20, 54, 33, 3, 7); jan(20, 54, 33, 9.5, 16); k.box(33, 0, 21, 55, 19, 20, C); }],
    [34, 22, () => k.pyr(33, 22, 13, 11, 20, 6, R)], [34, -22, () => k.pyr(33, -22, 13, 11, 20, 6, R)]]);
}

// Estação da Luz: tijolo inglês, a gare metálica e a torre do relógio
function luz(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5a3a2e', '#694536', '#74503f'] : ['#b8714e', '#cf8a63', '#dd9f7a'], W = CREME(P), R = n ? ['#38393f', '#2f3036'] : ['#7c8086', '#666a70'], V = n ? P.lit : '#4d4339';
  partes(o, [
    [0, -14, () => { k.box(0, -14, 158, 34, 0, 9, W); k.gable(0, -14, 158, 36, 9, 13, R, R[1]); k.gable(0, -14, 156, 8, 20, 3, R, R[1]); }],
    [0, 15, () => { k.box(0, 15, 150, 16, 0, 14, C); k.box(0, 15, 151, 17, 14, 15, W); if (p >= 1) for (let u = -72; u < 74; u += 5) { k.pane('v', u, 23.05, 2.2, 2, 6, V); k.pane('v', u, 23.05, 2.2, 8, 12, V); } }],
    ...[-68, 68].map(u => [u, 16, () => { k.box(u, 16, 15, 19, 0, 18, C); k.pyr(u, 16, 16, 20, 18, 8, R); }]),
    [0, 18, () => { k.box(0, 17, 30, 20, 0, 18, C); k.box(0, 17, 31, 21, 18, 19, W); if (p >= 1) for (const u of [-10, -4, 4, 10]) k.pane('v', u, 27.05, 3, 2, 14, V); }],
    [16, 19, () => { k.box(16, 20, 8, 8, 0, 42, C); k.box(16, 20, 9, 9, 30, 31, W); if (p >= 0.5) for (const [s, a, b] of [['v', 16, 24.05], ['u', 20.05, 20]]) { k.pane(s, a, b, 5, 34, 39.5, '#fffdf6'); k.pane(s, a, b, 1, 36.4, 39, '#23211d'); }
      k.box(16, 20, 9.4, 9.4, 42, 43.5, W); k.box(16, 20, 6, 6, 43.5, 49, C); k.pyr(16, 20, 7, 7, 49, 10, R); }]]);
}

// Museu do Ipiranga: 123 m de palácio amarelo, com colunas no centro e pavilhões nas pontas
function ipiranga(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5f5233', '#6e5f3c', '#786947'] : ['#dcb862', '#edcd7c', '#f5dd9c'], W = n ? ['#6b685f', '#79766c', '#838076'] : ['#e0d8c2', '#f3eddc', '#fffaf0'], V = n ? P.lit : '#5c5341';
  const face = (u, v, L, W2) => { if (p < 1) return; for (let a = -L / 2 + 2.6; a < L / 2 - 1; a += 4.6) for (const [z, y] of [[2.5, 8], [11, 17]]) for (const s of [1, -1]) k.pane('v', u + a, v + s * (W2 / 2 + 0.05), 2, z, y, V); };
  partes(o, [
    ...[-36, 36].map(u => [u, 0, () => { k.box(u, 0, 40, 16, 0, 19, C); k.box(u, 0, 40, 17, 9.4, 10, W); k.box(u, 0, 40.5, 17, 19, 20.4, W); face(u, 0, 40, 16); }]),
    ...[-56, 56].map(u => [u * 1.01, 1, () => { k.box(u, 0, 12, 34, 0, 21, C); k.box(u, 0, 13, 35, 21, 22.4, W); face(u, 0, 12, 34); if (p >= 1) for (let v = -13; v < 14; v += 5) for (const s of [1, -1]) { k.pane('u', u + s * 6.05, v, 2, 2.5, 8, V); k.pane('u', u + s * 6.05, v, 2, 11, 17, V); } }]),
    [0, 2, () => { k.box(0, 0, 34, 26, 0, 23, C); k.box(0, 0, 35, 27, 23, 24.6, W); for (const s of [1, -1]) if (p >= 1) for (let u = -13; u <= 13; u += 4.3) { k.pane('v', u, s * 13.05, 2.4, 2.5, 8.5, V); k.pane('v', u, s * 13.05, 2.4, 11, 19, V); k.pane('v', u + 2.1, s * 13.1, 0.9, 10, 22, W[2]); }
      k.box(0, 0, 20, 16, 24.6, 29, C); k.box(0, 0, 21, 17, 29, 30, W); k.pyr(0, 0, 19, 15, 30, 4, W); }]]);
}

function obelisco(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#77757c', '#85838a', '#8f8d94'] : ['#d5d2c9', '#efede6', '#fbfaf5'];
  k.box(0, 0, 22, 22, 0, 1.2, C); k.box(0, 0, 14, 14, 1.2, 2.4, C);
  for (let i = 0; i < 9; i++) { const w = 8.4 - i * 0.4; k.box(0, 0, w, w * 0.9, 2.4 + i * 7.2, 2.4 + (i + 1) * 7.2, C); }
  k.pyr(0, 0, 4.8, 4.4, 67.2, 4.8, C);
}

// Monumento às Bandeiras: a fila de figuras puxando a canoa, num só bloco de granito
function bandeiras(ctx, T, o, p, P, k) {
  const C = PEDRA(P), L = [];
  k.box(0, 0, 52, 13, 0, 1.4, P.stoneDk);
  for (let i = 0; i < 11; i++) for (const v of [-1.9, 1.9]) { const u = -20 + i * 3.4, h = 4.2 + i * 0.42 + (v > 0 ? 0.5 : 0); L.push([u, v, () => { k.box(u, v, 2.4, 2.8, 1.4, h, C); k.box(u + 0.4, v, 1.4, 1.4, h, h + 1.4, C); }]); }
  for (const v of [-2, 2]) L.push([20, v, () => { k.box(20, v, 6, 3, 1.4, 7.4, C); k.box(20.8, v, 1.8, 1.8, 7.4, 10.8, C); k.box(23.6, v, 1.6, 1.8, 6, 10, C); }]);
  L.push([-24.5, 0, () => { k.box(-23.6, 0, 4, 4.4, 1.4, 4, C); }]);
  partes(o, L);
}

// Mercadão: galpões altos com lanternins, quatro torreões nos cantos e a cúpula
function mercadao(ctx, T, o, p, P, k) {
  const C = CREME(P), n = night(P), R = n ? ['#4c4a48', '#403e3c'] : ['#a9a294', '#8f887b'], V = n ? P.lit : '#7a8fa0', L = [];
  k.box(0, 0, 146, 92, 0, 12, C);
  if (p >= 1) { for (let u = -66; u < 70; u += 8) for (const s of [1, -1]) k.pane('v', u, s * 46.05, 4.4, 2.5, 9.5, V); for (let v = -38; v < 42; v += 8) for (const s of [1, -1]) k.pane('u', s * 73.05, v, 4.4, 2.5, 9.5, V); }
  for (let i = -2; i <= 2; i++) L.push([0, i * 17, () => { k.gable(0, i * 17, 128, 16, 12, 5, R, V); k.gable(0, i * 17, 126, 4.5, 15.6, 2.4, R, V); }]);
  for (const u of [-66, 66]) for (const v of [-40, 40]) L.push([u * 1.2, v * 1.3, () => { k.box(u, v, 14, 12, 0, 18, C); k.box(u, v, 15, 13, 18, 19, C); k.pyr(u, v, 13, 11, 19, 6, COBRE(P)); }]);
  partes(o, L);
}

// Ponte Estaiada: mastro em X de 138 m e os estais amarelos até as duas pistas em curva
function estaiada(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5c5b61', '#6a696f', '#74737a'] : ['#b9b6ac', '#d3d0c6', '#e4e1d8'];
  const Q = (x, y, z) => T(o.x + x, o.y + y, o.z + z);
  const leg = (s, z0, z1) => { for (let z = z0; z < z1; z += 4) { const d = s * (z < 62 ? 21 * (1 - z / 62) : 19 * (z - 62) / 76), [ux, uy] = MASTRO; k.box(ux * d, uy * d, 6, 6, z, z + 4.3, C); } };
  const cabos = pts => { ctx.strokeStyle = n ? '#a8892f' : '#e9bd2e'; ctx.lineWidth = p >= 2 ? 1.2 : 0.8; ctx.beginPath(); pts.forEach(([x, y, z, s], i) => { const h = 72 + (i % 18) * 3.4, d = s * 19 * (h - 62) / 76, a = Q(MASTRO[0] * d, MASTRO[1] * d, h), b = Q(x, y, z); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); }); ctx.stroke(); };
  pistas(ctx, Q, p, C, n);
  cabos(ESTAIS.filter(e => e[0] + e[1] < 0)); leg(-1, 0, 62); leg(1, 0, 62); k.box(0, 0, 8, 8, 58, 66, C); leg(-1, 62, 138); leg(1, 62, 138); cabos(ESTAIS.filter(e => e[0] + e[1] >= 0));
}

// traçado das duas pistas (OSM), em metros a partir do mastro: [x, y, altura do tabuleiro]
const BAIXA = [[217, 42, 9], [174, 25, 11], [137, 14, 12], [100, 6, 12], [63, 3, 12], [19, 4, 12], [-2, 8, 12], [-35, 20, 12], [-65, 34, 12], [-105, 60, 12], [-136, 92, 11], [-171, 135, 9], [-201, 184, 6], [-214, 228, 3], [-224, 272, 1]];
const ALTA = [[-113, -315, 1], [-118, -275, 5], [-118, -230, 10], [-108, -177, 16], [-93, -118, 21], [-68, -64, 23], [-48, -34, 24], [-26, -9, 24], [10, 22, 24], [53, 46, 23], [83, 60, 21], [116, 68, 18], [235, 86, 9]];
const MASTRO = [Math.SQRT1_2, -Math.SQRT1_2];          // as pernas do X abrem na largura do ecrã
// pontos de fixação ao longo de cada pista, a cada ~11 m, e a perna do mastro que os segura
const pontos = (L, s, a, b) => { const out = []; for (let i = a; i < b; i++) { const [p, q] = [L[i], L[i + 1]], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 11)); for (let k = 0; k < n; k++) { const t = k / n; out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, s]); } } return out; };
const ESTAIS = [...pontos(BAIXA, 1, 1, 10), ...pontos(ALTA, -1, 3, 11)];
function pistas(ctx, Q, p, C, n) {
  for (const L of [BAIXA, ALTA]) for (const [w, col, dz] of [[13, C[1], -1.6], [11, n ? '#3c3d44' : '#8d8a85', 0]]) {
    ctx.fillStyle = col;
    for (let i = 0; i < L.length - 1; i++) {
      const [a, b] = [L[i], L[i + 1]], m = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / m * w / 2, ny = (b[0] - a[0]) / m * w / 2;
      const q = [Q(a[0] + nx, a[1] + ny, a[2] + dz), Q(b[0] + nx, b[1] + ny, b[2] + dz), Q(b[0] - nx, b[1] - ny, b[2] + dz), Q(a[0] - nx, a[1] - ny, a[2] + dz)];
      ctx.beginPath(); q.forEach((c, j) => (j ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.closePath(); ctx.fill();
    }
  }
}
