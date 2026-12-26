// O caminho de Torrinha a Perus — miniaturas dos marcos. Plantas tiradas dos contornos do OSM; alturas do
// texto de cada lugar quando existe, ou aproximadas por foto.
import { miniatures } from '../js/miniaturas.js';
import { KZ } from '../js/render.js';
import { H } from '../js/terrain.js';

const LIST = [
  ['Estação Cultura', -22.90874, -47.06700, 45, 30, cultura, 0.29],
  ['Catedral Metropolitana de Campinas', -22.90600, -47.06037, 26, 72, catedral, -0.44],
  ['Torre do Castelo', -22.89006, -47.07687, 9, 32, castelo, 0.29],
  ['Ponte Torta', -23.19522, -46.88090, 10, 17, ponteTorta, 0.96],
  ['Estação de Rio Claro', -22.40924, -47.55797, 14, 13, rioClaro, 1.25],
  ['Museu do Café', -23.93223, -46.33005, 14, 44, museuCafe, 1.65, 45],
  ['Torre do Museu do Café', -23.93254, -46.33016, 7, 1, () => {}, 0],
  ['Bondinho do Monte Serrat', -23.93842, -46.32978, 0.1, 40, bondinho, 0, 110],
  ['Cassino do Monte Serrat', -23.93919, -46.33024, 16, 18, cassino, 0.64, 34],
  ['Ponte Pênsil', -23.97546, -46.38883, 60, 24, pensil, 1.67, 125],
  ['Basílica de Aparecida', -22.85046, -45.23376, 75, 109, basilica, 0.165, 125],
  ['Passarela da Fé', -22.8485, -45.23165, 0.1, 40, passarela, 0, 260],
  ['Basílica Velha', -22.84740, -45.22968, 14, 32, basilicaVelha, 1.19, 30],
  ['Catedral de São Carlos', -22.01832, -47.89130, 24, 70, saoCarlos, 0, 45],
  ['Parque do Peão', -20.50969, -48.59594, 118, 22, arena, 0, 150],
  ['Engenho Central', -22.71874, -47.65596, 22, 26, engenho, 0.72, 34],
  ['Convento de Itanhaém', -24.18269, -46.79062, 24, 22, convento, -0.14, 34],
  ['Orelhão de Itu', -23.26356, -47.29985, 2, 8, orelhao, 0, 8],
  ['Moinho Povos Unidos', -22.62320, -47.06017, 12, 39, moinho, 0.5, 22],
  ['Theatro Pedro II', -21.17435, -47.80983, 16, 30, pedroII, 0.71, 36],
  ['Relógio do Sol de Franca', -20.53826, -47.40114, 9, 4, relogioSol, 0.3, 6],
  ['Sobradão do Porto', -23.43246, -45.07001, 8, 18, sobradao, 0.34, 18],
];
export const landmarkObjects = LL2W => miniatures(LIST, LL2W);

const night = P => P.sea === '#14223c';
const tom = (P, d, n) => night(P) ? n : d;
const TIJOLO = P => tom(P, ['#a5452f', '#c05a3f', '#cf6d50'], ['#4c2a26', '#5b332d', '#673b34']);
const CREME = P => tom(P, ['#dccfae', '#f0e6c9', '#f9f1da'], ['#5b5443', '#696150', '#736b59']);
const TELHA = P => tom(P, ['#c65f3c', '#a44a2d'], ['#5a2f28', '#48251f']);
const ZINCO = P => tom(P, ['#8d9196', '#70757b'], ['#35373d', '#2b2d33']);
const vidro = (P, d = '#4b5560') => night(P) ? P.lit : d;

// Estação de Campinas, 1888: tijolo à vista, três corpos e a torre do relógio; atrás, a gare de ferro
function cultura(ctx, T, o, p, P, k) {
  const C = TIJOLO(P), W = CREME(P), R = ZINCO(P), V = vidro(P);
  k.box(0, -18, 118, 13, 0, 7.5, C); k.box(0, -18, 119, 14, 7.5, 8.3, W); k.gable(0, -18, 118, 13, 8.3, 3.5, R, C[1]);
  for (const u of [-52, 52]) { k.box(u, -18, 15, 16, 0, 11, C); k.box(u, -18, 16, 17, 11, 11.8, W); k.gable(u, -18, 15, 16, 11.8, 4, R, C[1]); }
  k.box(0, -18, 30, 17, 0, 12, C); k.box(0, -18, 31, 18, 12, 13, W); k.gable(0, -18, 30, 17, 13, 4.5, R, C[1]);
  k.box(0, -21, 6.5, 6.5, 0, 22, C); k.box(0, -21, 7.4, 7.4, 22, 23, W); k.pyr(0, -21, 6.8, 6.8, 23, 6, R);
  if (p >= 1) {
    for (const [f, v] of [['v', -17.65], ['u', 3.35]]) { const a = f === 'v' ? [0, v] : [v, -21]; k.pane(f, a[0], a[1], 3, 17.6, 20.6, night(P) ? P.lit : '#fffdf4'); k.pane(f, a[0], a[1], 0.5, 19, 20.3, '#3a3a3a'); }
    for (let u = -42; u < 44; u += 5) if (Math.abs(u) > 16) k.pane('v', u, -11.45, 2, 1.5, 6, V);
    for (const u of [-55, -49, 49, 55]) k.pane('v', u, -9.95, 2.2, 1.5, 9, V);
    for (const u of [-10, -5, 5, 10]) k.pane('v', u, -9.45, 2.2, 1.5, 10, V);
  }
  k.gable(0, -3, 150, 11, 5.5, 2, R); k.gable(0, 13, 130, 11, 5.5, 2, R);
  if (p >= 1) for (let u = -62; u <= 62; u += 12) { k.box(u, 2, 0.6, 0.6, 0, 5.5, P.stoneDk); k.box(u, 18, 0.6, 0.6, 0, 5.5, P.stoneDk); }
}

// Catedral: caixa clara de 80 × 30 m e uma só torre, no meio da fachada, que dá para o Largo
function catedral(ctx, T, o, p, P, k) {
  const C = CREME(P), W = tom(P, ['#e6dfcd', '#f8f3e6', '#fffdf6'], ['#6a665c', '#777267', '#817c70']), R = TELHA(P), V = vidro(P, '#46607a');
  k.box(-4, 0, 68, 29, 0, 14, C); k.box(-4, 0, 69, 18, 14, 19, C); k.gable(-4, 0, 69, 19, 19, 5, R, C[1]);
  if (p >= 1) for (let u = -34; u < 28; u += 6) { k.pane('v', u, 14.55, 2, 2, 5.5, V); k.pane('v', u, 14.55, 2.2, 7.5, 12, V); }
  k.box(34, 0, 9, 30, 0, 21, W); k.box(34, 0, 9.8, 31, 21, 22, C);
  k.box(34, 0, 9.4, 14, 22, 26, W); k.gable(34, 0, 9.4, 14, 26, 3.5, W, W[1]);
  if (p >= 1) { for (const v of [-11, -5.5, 5.5, 11]) { k.pane('u', 38.55, v, 2.4, 3, 9, V); k.pane('u', 38.55, v, 2.4, 12, 18, V); } k.pane('u', 38.55, 0, 4, 0, 9, '#5a3a26'); k.pane('u', 38.55, 0, 3, 12, 18, V); }
  k.box(33, 0, 9, 9, 22, 38, W); k.box(33, 0, 10, 10, 38, 39, C);
  k.box(33, 0, 7.6, 7.6, 39, 50, W); k.box(33, 0, 8.4, 8.4, 50, 51, C);
  if (p >= 1) { for (const [z, h, w] of [[29, 7, 2.6], [41, 7, 2.2]]) { const d = z < 39 ? 4.55 : 3.85; k.pane('u', 33 + d, 0, w, z, z + h, V); k.pane('v', 33, d, w, z, z + h, V); } }
  k.box(33, 0, 5, 5, 51, 58, W); k.pyr(33, 0, 5.6, 5.6, 58, 10, tom(P, ['#6f9c8b', '#86b3a1'], ['#33504a', '#3d5d56'])); k.box(33, 0, 0.4, 0.4, 67, 71, P.stoneDk);
}

// Torre do Castelo: caixa-d'água de 27 m, corpo com nervuras e coroa mais larga
function castelo(ctx, T, o, p, P, k) {
  const C = tom(P, ['#d5cdb8', '#eee7d3', '#fbf6e8'], ['#58534a', '#665f55', '#706a5f']), V = vidro(P);
  k.box(0, 0, 13, 13, 0, 4, C); k.box(0, 0, 8.6, 8.6, 4, 18, C);
  if (p >= 1) for (const a of [-2.6, 0, 2.6]) { k.pane('v', a, 4.35, 1, 5, 17, V); k.pane('u', 4.35, a, 1, 5, 17, V); }
  k.box(0, 0, 10.6, 10.6, 18, 24.5, C); k.box(0, 0, 11.4, 11.4, 24.5, 25.3, C); k.box(0, 0, 6, 6, 25.3, 27, C);
  if (p >= 1) for (const a of [-3.4, 0, 3.4]) { k.pane('v', a, 5.35, 1.8, 20.5, 23, V); k.pane('u', 5.35, a, 1.8, 20.5, 23, V); }
  k.box(0, 0, 0.4, 0.4, 27, 32, P.stoneDk);
}

// Ponte Torta: o arco alto de tijolo que sobrou, 17 m sobre o Guapeva
function ponteTorta(ctx, T, o, p, P, k) {
  const C = TIJOLO(P), n = 11, L = 16;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n * L - L / 2, r = 5.6, z = Math.abs(u) < r ? 7 + Math.sqrt(r * r - u * u) : 0;
    k.box(u, 0, L / n + 0.05, 5, z, 16, C);
  }
  k.box(0, 0, 17, 5.6, 16, 17, C);
}

// Estação de Rio Claro, 1911: dois andares no meio, alas baixas e a cobertura da plataforma
function rioClaro(ctx, T, o, p, P, k) {
  const C = CREME(P), B = TIJOLO(P), R = TELHA(P), V = vidro(P);
  k.box(0, 0, 43, 12, 0, 5.5, B); k.box(0, 0, 44, 13, 5.5, 6.2, C); k.gable(0, 0, 43, 12, 6.2, 3, R, B[1]);
  k.box(0, 0, 14, 13, 0, 9.5, B); k.box(0, 0, 15, 14, 9.5, 10.2, C); k.gable(0, 0, 14, 13, 10.2, 3, R, B[1]);
  if (p >= 1) for (const s of [-1, 1]) { for (let u = -18; u < 20; u += 4.5) if (Math.abs(u) > 7) k.pane('v', u, s * 6.05, 1.8, 0.6, 4.4, V); for (const u of [-4, 0, 4]) { k.pane('v', u, s * 6.55, 1.8, 0.6, 4.2, V); k.pane('v', u, s * 6.55, 1.8, 5.8, 8.8, V); } }
}

// Museu do Café, 1922: quatro andares claros de 73 × 25 m e a torre do relógio na esquina da rua XV de Novembro
function museuCafe(ctx, T, o, p, P, k) {
  const C = tom(P, ['#cdc2ab', '#e2d9c4', '#efe8d6'], ['#544f45', '#615b50', '#6b655a']), B = tom(P, ['#b59a84', '#c9ae97', '#d6bda7'], ['#4a4039', '#564b43', '#5f534a']);
  const V = vidro(P, '#5a6470'), R = ZINCO(P), D = tom(P, ['#6f9c8b', '#86b3a1'], ['#33504a', '#3d5d56']);
  k.box(-33.4, 8, 10, 10, 0, 23, C); k.pyr(-33.4, 8, 10.5, 10.5, 23, 4, D);
  k.box(0, 0, 66, 21, 0, 6, B); k.box(0, 0, 66, 21, 6, 19, C); k.box(0, 0, 67.4, 22.4, 19, 20, C); k.box(0, 0, 62, 17, 20, 21.5, R);
  if (p >= 1) {
    for (let u = -30; u <= 26; u += 4.6) for (const [a, b] of [[1.2, 4.8], [7.4, 10.6], [12, 14.4], [15.6, 17.8]]) k.pane('v', u, -10.55, 1.9, a, b, V);
    for (const v of [-7.5, -3.2, 1]) for (const [a, b] of [[1.2, 4.8], [7.4, 10.6], [12, 14.4], [15.6, 17.8]]) k.pane('u', 33.05, v, 1.9, a, b, V);
  }
  const u = 34, v = 7.5, G = [[0, 6, 9.6, B], [6, 21, 9.2, C], [21, 22, 10.2, C], [22, 29, 7.6, C], [29, 29.8, 8.6, C], [29.8, 36, 5.8, C], [36, 36.8, 6.8, C]];
  for (const [a, b, w, c] of G) k.box(u, v, w, w, a, b, c);
  k.pyr(u, v, 5.6, 5.6, 36.8, 5.4, D); k.box(u, v, 0.4, 0.4, 41, 44, P.stoneDk);
  if (p >= 1) {
    for (const [f, a, b, w] of [['u', u + 4.85, v, 3], ['v', u, v - 4.85, 3]]) { const s = f === 'u' ? 1 : -1; k.pane(f, a, b, w, 0, 4.6, V, s); k.pane(f, a, b, 2, 8, 11, V, s); k.pane(f, a, b, 2, 13, 18, V, s); }
    for (const [f, a, b] of [['u', u + 3.85, v], ['v', u, v - 3.85]]) { const s = f === 'u' ? 1 : -1; k.pane(f, a, b, 4, 23.4, 27.4, night(P) ? P.lit : '#fffdf4', s); k.pane(f, a, b, 0.6, 25.2, 27, '#3a3a3a', s); }
    for (const [f, a, b] of [['u', u + 2.95, v], ['v', u, v - 2.95]]) k.pane(f, a, b, 2, 30.6, 35, V, f === 'u' ? 1 : -1);
  }
}

// Bondinho do Monte Serrat, 1927: 242 m de trilho morro acima, com desvio no meio onde os dois carros se cruzam
const TRILHO = [[78, 846], [32, 911], [26, 924], [12, 943], [4, 951], [-33, 998]];
bondinho.livre = TRILHO.slice(1).flatMap(([x, y], i) => [0, 0.2, 0.4, 0.6, 0.8].map(a => [TRILHO[i][0] + (x - TRILHO[i][0]) * a - 22 + 5, TRILHO[i][1] + (y - TRILHO[i][1]) * a - 931 + 5, 13]));
cassino.livre = [[0, 0, 30], [18, 22, 26], [30, 8, 18]];
function bondinho(ctx, T, o, p, P, k) {
  // os pontos do OSM estão em metros a partir de (−23,93; −46,33); aqui passam a contar do meio do trilho
  const Q = TRILHO.map(([x, y]) => [o.x + (x - 22) * 1.0024, o.y + (y - 931)]), S = [];
  for (let i = 0; i < Q.length - 1; i++) for (let a = 0; a < 6; a++) { const x = Q[i][0] + (Q[i + 1][0] - Q[i][0]) * a / 6, y = Q[i][1] + (Q[i + 1][1] - Q[i][1]) * a / 6; S.push([x, y, H(x, y)]); }
  S.push([...Q.at(-1), H(...Q.at(-1))]);
  for (let i = 1; i < S.length - 1; i++) S[i][2] = Math.max(S[i][2], S[0][2] + (S.at(-1)[2] - S[0][2]) * i / S.length * 0.9);
  const linha = (larg, cor) => { ctx.strokeStyle = cor; ctx.lineWidth = Math.max(1, larg * p); ctx.lineJoin = 'round'; ctx.beginPath(); S.forEach((s, i) => { const [a, b] = T(s[0], s[1], s[2] + 1); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); };
  linha(6.5, tom(P, '#c9c2b0', '#4d4a43')); linha(3, tom(P, '#6a5a4c', '#2f2925')); linha(0.8, tom(P, '#b9b4aa', '#5b5850'));
  const R = tom(P, ['#a92c22', '#c93a2c', '#eee6d2'], ['#5a201c', '#6b2822', '#6b655a']), n = S.length;
  for (const [i, lado] of [[Math.floor(n * 0.36), 2.4], [Math.floor(n * 0.66), -2.4]]) {
    const [x, y, z] = S[i], a = [x - o.x + lado, y - o.y + lado], zz = z - o.z + 1;
    k.box(a[0], a[1], 5, 7, zz, zz + 2.6, R); k.box(a[0], a[1], 4.6, 6.6, zz + 2.6, zz + 4.4, vidro(P)); k.box(a[0], a[1], 5.4, 7.6, zz + 4.4, zz + 5, R[2]);
  }
}

// O antigo cassino no alto do morro: branco, de dois andares envidraçados
function cassino(ctx, T, o, p, P, k) {
  const C = tom(P, ['#dcdad2', '#f1efe8', '#fbfaf5'], ['#5f5e5a', '#6d6c67', '#787771']), V = vidro(P, '#5f7480');
  k.box(0, 0, 50, 17, -4, 11, C); k.box(0, 0, 51.5, 18.5, 11, 12, C); k.box(0, 0, 16, 12, 12, 16, C); k.box(0, 0, 17, 13, 16, 16.8, C);
  if (p >= 1) for (const [a, b] of [[1, 4.6], [6, 9.8]]) {
    for (let u = -22; u <= 22; u += 4) k.pane('v', u, 8.55, 3, a, b, V);
    for (const v of [-5.5, -1.8, 1.8, 5.5]) k.pane('u', 25.05, v, 2.8, a, b, V);
  }
}

// Ponte Pênsil, 1914: 180 m entre as torres brancas, tabuleiro baixo de madeira e cabos escuros
function pensil(ctx, T, o, p, P, k) {
  const C = tom(P, ['#cfcdc6', '#ebe9e2', '#f8f7f2'], ['#5b5a56', '#6a6964', '#75746e']), F = tom(P, '#4f5358', '#23262c'), M = tom(P, ['#6f5a45', '#806a53', '#a98f70'], ['#33291f', '#3c3126', '#4a3d30']);
  const q = (u, v, z) => { const [x, y] = k.at(u, v); return T(x, y, o.z + z); };
  const fio = (pts, w) => { ctx.strokeStyle = F; ctx.lineWidth = Math.max(1, w * p); ctx.beginPath(); pts.forEach((c, i) => (i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.stroke(); };
  const alto = u => 4 + 18 * (u / 90) ** 2, lado = v => {
    if (p >= 1) for (let u = -84; u <= 84; u += 6) fio([q(u, v, 1.4), q(u, v, alto(u))], 0.12);
    const c = []; for (let u = -90; u <= 90; u += 5) c.push(q(u, v, alto(u)));
    fio([q(-122, v, 1), ...c, q(122, v, 1)], 0.7);
    fio([q(-90, v, 2.9), q(90, v, 2.9)], 0.3);
    if (p >= 1) for (let u = -90; u < 90; u += 6) fio([q(u, v, 1.4), q(u + 3, v, 2.9), q(u + 6, v, 1.4)], 0.2);
  };
  const torre = u => {
    for (const v of [4.6, -4.6]) { k.box(u, v, 3.4, 2.8, -1, 8, C); k.box(u, v, 3, 2.4, 8, 21, C); k.box(u, v, 3.8, 3.2, 21, 22.4, C); }
    fio([q(u, -4.6, 9), q(u, 4.6, 19)], 0.35); fio([q(u, 4.6, 9), q(u, -4.6, 19)], 0.35); fio([q(u, -4.6, 20), q(u, 4.6, 20)], 0.6); fio([q(u, -4.6, 9), q(u, 4.6, 9)], 0.6);
  };
  torre(-90); lado(3.9); k.box(0, 0, 188, 7.6, 0.2, 1.4, M); lado(-3.9); torre(90);
}

// Basílica de Aparecida: cruz grega de tijolo com quatro fachadas claras de mosaico, cúpula de cobre a 70 m e torre de 109 m
function basilica(ctx, T, o, p, P, k) {
  const C = tom(P, ['#b98a68', '#d0a27e', '#dcb492'], ['#4d3a30', '#5b463a', '#665045']), M = tom(P, ['#d9cdb8', '#efe6d4', '#f7f0e2'], ['#59544a', '#676156', '#716b5f']);
  const R = tom(P, ['#8b8f98', '#6f737c'], ['#363941', '#2c2f36']), V = vidro(P, '#4a5a70'), G = tom(P, ['#5f7f74', '#76988b', '#8fae9f'], ['#2c3f3a', '#354b45', '#3f5650']);
  // roda = corte redondo da cúpula: elipse escura com a metade iluminada por cima
  const roda = (r, z, h, c) => {
    const [x, y] = T(o.x, o.y, o.z + z), [, y1] = T(o.x, o.y, o.z + z + h), a = r * Math.SQRT2 * p, b = a / 2;
    for (const [f, d, e] of [[0, Math.PI, c[0]], [Math.PI * 0.42, Math.PI, c[1]]]) { ctx.fillStyle = e; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, f, d); ctx.ellipse(x, y1, a, b, 0, d, f, true); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = c[2]; ctx.beginPath(); ctx.ellipse(x, y1, a, b, 0, 0, 7); ctx.fill();
  };
  k.box(0, 0, 122, 122, -5, 7, C);                                    // capelas baixas entre os braços
  const braco = (u, v, L, W, eixo) => {
    k.box(u, v, eixo ? W + 18 : L, eixo ? L : W + 18, 7, 18, C);
    k.box(u, v, eixo ? W : L, eixo ? L : W, 7, 32, C);
    // telhado: a cumeeira acompanha o braço
    if (eixo) { for (let i = 0; i < 6; i++) k.box(u, v, W * (1 - i / 6), L, 32 + i * 1.6, 33.6 + i * 1.6, i === 5 ? R[0] : [R[1], R[0], R[0]]); } else k.gable(u, v, L, W, 32, 9.6, R, M[1]);
  };
  const fachada = (f, s) => {                                          // moldura clara e o grande vitral em arco
    const u = f === 'u' ? s * 82 : 0, v = f === 'v' ? s * 82 : 0;
    k.box(u, v, f === 'u' ? 5 : 45, f === 'u' ? 45 : 5, -3, 33, M);
    for (let i = 0; i < 6; i++) { const w = 45 * (1 - (i + 0.5) / 6); k.box(u, v, f === 'u' ? 5 : w, f === 'u' ? w : 5, 33 + i * 1.6, 34.6 + i * 1.6, M); }
    const a = f === 'u' ? u + s * 2.55 : 0, b = f === 'v' ? v + s * 2.55 : 0;
    for (const [w, z0, z1] of [[21, 3, 24], [18, 24, 27], [13, 27, 29.4], [6, 29.4, 30.6]]) k.pane(f, a, b, w, z0, z1, V);
    if (p >= 1) for (const d of [-16, 16]) for (let z = 5; z < 30; z += 6) k.pane(f, f === 'u' ? a : d, f === 'v' ? b : d, 5, z, z + 3.4, tom(P, z % 12 < 6 ? '#b98f5e' : '#8fa3a8', '#4a463e'));
  };
  fachada('v', -1); braco(0, -51, 60, 40, true); fachada('u', -1); braco(-51, 0, 60, 40, false);
  // a torre fica atrás, junto ao braço norte
  k.box(-54, -70, 24, 24, -3, 98, C); k.box(-54, -70, 26, 26, 98, 100, C); k.box(-54, -70, 25, 25, 100, 101, R[0]); k.box(-54, -70, 0.8, 0.8, 101, 109, P.stoneDk); k.box(-54, -70, 4, 0.8, 106, 106.8, P.stoneDk);
  if (p >= 0.5) for (let z = 8; z < 94; z += 7) for (const d of [-8, -4, 0, 4, 8]) { k.pane('u', -41.95, -70 + d, 2, z, z + 4.6, V, 1); k.pane('v', -54 + d, -57.95, 2, z, z + 4.6, V, 1); }
  braco(51, 0, 60, 40, false); braco(0, 51, 60, 40, true);
  k.box(0, 0, 40, 40, 30, 39, C);
  roda(20, 38, 10, C); if (p >= 1) for (let a = 0.15; a < Math.PI; a += 0.3) { const [x, y] = T(o.x, o.y, o.z + 41); ctx.fillStyle = V; ctx.fillRect(Math.round(x + Math.cos(a) * 20 * Math.SQRT2 * p) - p, Math.round(y + Math.sin(a) * 10 * Math.SQRT2 * p - 4 * p), 2 * p, 3.4 * p); }
  for (let i = 0; i < 12; i++) roda(20 * Math.cos(i / 12 * 1.45), 48 + 17 * Math.sin(i / 12 * 1.45), 17 * (Math.sin((i + 1) / 12 * 1.45) - Math.sin(i / 12 * 1.45)) + 0.2, G);
  roda(3, 64.5, 4.5, C); k.box(0, 0, 0.5, 0.5, 69, 74, P.stoneDk);
  fachada('u', 1); fachada('v', 1);
}
basilica.livre = [[0, 0, 125], [70, 70, 60]];

// Passarela da Fé: 392 m em curva, com grades azuis, da igreja velha à nova
const FE = [[317, -360], [299, -356], [288, -354], [277, -352], [266, -348], [257, -343], [247, -335], [237, -325], [229, -314], [223, -301], [219, -289], [215, -262], [211, -235], [207, -208], [203, -181], [199, -154], [194, -124], [191, -110], [186, -100], [180, -90], [173, -84], [163, -77], [125, -60]];
function passarela(ctx, T, o, p, P) {
  const Q = FE.map(([x, y]) => [o.x + x - 220, o.y + y + 210]), z0 = H(...Q[0]) + 3, z1 = H(...Q.at(-1)) + 4, n = Q.length;
  const S = Q.map(([x, y], i) => [x, y, Math.max(H(x, y) + 3, z0 + (z1 - z0) * i / (n - 1))]);
  const linha = (dz, larg, cor, dx = 0) => { ctx.strokeStyle = cor; ctx.lineWidth = Math.max(1, larg * p); ctx.lineJoin = 'round'; ctx.beginPath(); S.forEach((s, i) => { const [a, b] = T(s[0] + dx, s[1] - dx, s[2] + dz); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); };
  for (let i = 2; i < n; i += 3) { const [x, y, z] = S[i], a = T(x, y, z - 1), b = T(x, y, H(x, y)); if (b[1] - a[1] < 3 * p) continue; ctx.fillStyle = tom(P, '#b9b5ab', '#4b4a46'); ctx.fillRect(Math.round(a[0] - 1.6 * p), a[1], Math.max(1, 3.2 * p), b[1] - a[1]); }
  linha(-1.2, 8, tom(P, '#a9a59b', '#45443f')); linha(0, 7, tom(P, '#cbc6ba', '#575550')); linha(1.6, 1, tom(P, '#2f5f9e', '#1d3557'), -2.6); linha(1.6, 1, tom(P, '#3d74b8', '#24426c'), 2.6);
}

// Basílica Velha: fachada branca com cantos de pedra e duas torres
function basilicaVelha(ctx, T, o, p, P, k) {
  const W = tom(P, ['#e2ddd0', '#f6f2e8', '#fdfbf5'], ['#625e55', '#716d63', '#7b776c']), D = tom(P, ['#a8926c', '#bfa980', '#cdb88f'], ['#494030', '#554a39', '#5f5441']), R = TELHA(P), V = vidro(P);
  k.box(-3, 0, 38, 17, 0, 12, W); k.gable(-3, 0, 39, 18, 12, 5, R, W[1]);
  k.box(19, 0, 5, 8, 0, 14, W); k.gable(19, 0, 5.4, 9, 14, 4.5, D, W[1]);
  for (const v of [-7, 7]) { k.box(19, v, 6, 6, 0, 20, W); for (const z of [12.6, 20]) k.box(19, v, 6.9, 6.9, z, z + 0.9, D); k.pyr(19, v, 4.6, 4.6, 20.9, 8, D); k.box(19, v, 0.3, 0.3, 28, 31, P.stoneDk); if (p >= 1) for (const [a, b] of [[1, 5], [7, 10.5], [15, 18.5]]) { k.pane('u', 22.05, v, 2, a, b, V); k.pane('v', 19, v - 3.05, 2, a, b, V, -1); } }
  if (p >= 1) { k.pane('u', 21.55, 0, 3, 0, 5, '#5a3a26'); k.pane('u', 21.55, 0, 2, 8, 11, V); for (let u = -20; u < 14; u += 5) k.pane('v', u, -8.55, 1.8, 5, 9, V); }
}

// corte redondo, para cúpulas: elipse escura com a metade iluminada por cima
function roda(ctx, T, o, p, r, z, h, c, dx = 0, dy = 0) {
  const [x, y] = T(o.x + dx, o.y + dy, o.z + z), [, y1] = T(o.x + dx, o.y + dy, o.z + z + h), a = r * Math.SQRT2 * p, b = a / 2;
  for (const [f, d, e] of [[0, Math.PI, c[0]], [Math.PI * 0.42, Math.PI, c[1]]]) { ctx.fillStyle = e; ctx.beginPath(); ctx.ellipse(x, y, a, b, 0, f, d); ctx.ellipse(x, y1, a, b, 0, d, f, true); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = c[2]; ctx.beginPath(); ctx.ellipse(x, y1, a, b, 0, 0, 7); ctx.fill();
}

// Catedral de São Carlos: a cúpula amarela de 30 m sobre um corpo claro, com o pórtico virado para a avenida
function saoCarlos(ctx, T, o, p, P, k) {
  const C = tom(P, ['#b9b08d', '#d3caa6', '#e2dabb'], ['#4d4a3c', '#5a5646', '#65604f']), V = vidro(P, '#46586a');
  const O = tom(P, ['#c98a1c', '#e8ab33', '#f4c258'], ['#5c4115', '#6e4f1c', '#7d5b24']);
  k.box(0, -3, 27, 45, 0, 17, C); k.box(0, -3, 37, 30, 0, 17, C); k.box(0, -3, 38, 31, 17, 18, C); k.box(0, -3, 29, 29, 18, 21, C);
  k.box(24, -2, 14, 15, 0, 13, C); k.gable(24, -2, 14.6, 16, 13, 4.5, C, C[1]);
  if (p >= 1) {
    for (const v of [-5.5, -2, 1.5]) k.pane('u', 31.05, v, 2.2, 0.4, 9, '#4a3a2c');
    for (const u of [-9, -4.5, 0, 4.5, 9]) k.pane('v', u, 19.55, 2, 4, 13, V);
    for (const v of [-15, 9]) k.pane('u', 18.55, v, 2, 4, 13, V);
  }
  roda(ctx, T, o, p, 15, 21, 8, C, 0, -3);
  if (p >= 1) for (let a = 0.2; a < Math.PI; a += 0.34) { const [x, y] = T(o.x, o.y - 3, o.z + 23.5); ctx.fillStyle = V; ctx.fillRect(Math.round(x + Math.cos(a) * 15 * Math.SQRT2 * p - p * 0.7), Math.round(y + Math.sin(a) * 7.5 * Math.SQRT2 * p - 4 * p), Math.max(1, 1.5 * p), Math.max(1, 4 * p)); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * 1.4, b = (i + 1) / 12 * 1.4; roda(ctx, T, o, p, 15 * Math.cos(a), 29 + 24 * Math.sin(a), 24 * (Math.sin(b) - Math.sin(a)) + 0.2, O, 0, -3); }
  roda(ctx, T, o, p, 3.4, 52.5, 6, O, 0, -3); roda(ctx, T, o, p, 2.2, 58.5, 3, O, 0, -3); k.box(0, -3, 0.5, 0.5, 61, 70, P.stoneDk); k.box(0, -3, 0.5, 3, 66.5, 67.2, P.stoneDk);
}
saoCarlos.livre = [[0, 0, 42], [34, 0, 24]];

// Arena do Parque do Peão: arquibancada em ferradura à volta da pista de areia. Contorno do OSM.
const PEAO = [[116, -26], [105, -31], [92, -47], [74, -60], [56, -68], [36, -74], [15, -79], [-6, -81], [-26, -82], [-45, -79], [-63, -74], [-84, -62], [-99, -47], [-111, -30], [-120, -13], [-122, 8], [-117, 29], [-107, 47], [-91, 60], [-65, 72], [-37, 87], [-12, 89], [15, 91], [40, 88], [62, 83], [87, 72], [103, 58], [114, 45]];
function arena(ctx, T, o, p, P, k) {
  const A = tom(P, '#d9b27c', '#4f4130'), C = tom(P, ['#a9a59b', '#c4c0b5', '#d6d2c7'], ['#47464a', '#525156', '#5c5b60']), cor = tom(P, ['#c8452f', '#e0a52c', '#3f6fa8', '#ded9cc'], ['#5a2a24', '#5e4a20', '#26384f', '#5a5850']);
  ctx.fillStyle = A; ctx.beginPath(); PEAO.forEach(([x, y], i) => { const [a, b] = T(o.x + x, o.y + y, o.z + 0.2); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); ctx.fill();
  const S = [];
  for (let i = 0; i < PEAO.length - 1; i++) {
    const [ax, ay] = PEAO[i], [bx, by] = PEAO[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay) / 6);
    for (let j = 0; j < n; j++) for (let t = 0; t < 6; t++) { const f = 1 - t * 0.062, x = ax + (bx - ax) * j / n, y = ay + (by - ay) * j / n; S.push([x * f, y * f, 15 - t * 2.4, i + t]); }
  }
  S.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  for (const [x, y, h, q] of S) k.box(x, y, 8, 8, 0, h, [C[0], C[1], p >= 0.5 && q % 7 === 3 ? cor[(q / 7 | 0) % 4] : C[2]]);
  // bretes e palco, na abertura
  k.box(96, 14, 16, 46, 0, 9, C); k.box(96, 14, 18, 48, 9, 10.2, cor[0]);
  if (p >= 1) for (let v = -6; v <= 34; v += 5) k.pane('u', 104.05, v, 3, 0.5, 6, '#4a3a2c');
}
arena.livre = [[0, 0, 140]];

// Engenho Central de Piracicaba: o prédio alto de tijolo à vista, hoje teatro
function engenho(ctx, T, o, p, P, k) {
  const C = TIJOLO(P), R = ZINCO(P), V = vidro(P, '#3d3a3a'), W = CREME(P);
  k.box(0, 0, 32, 36, 0, 5, C); k.box(0, 0, 32.6, 36.6, 4.9, 5.4, W); k.box(0, 0, 32, 36, 5.4, 17, C);
  for (let i = 0; i < 6; i++) k.box(0, 0, 32, 36 * (1 - i / 6.5), 17 + i * 1.25, 18.3 + i * 1.25, [C[0], C[1], R[0]]);
  if (p >= 1) for (let v = -15; v <= 15; v += 5) { k.pane('u', 16.35, v, 2.6, 0.4, 3.8, W[1]); for (const z of [6.4, 10, 13.4]) k.pane('u', 16.35, v, 2, z, z + 2.6, V); if (Math.abs(v) < 11) k.pane('u', 16.35, v, 2, 18, 20, V); }
  if (p >= 1) for (let u = -13; u <= 13; u += 5) for (const z of [0.6, 6.4, 10, 13.4]) k.pane('v', u, 18.35, 2, z, z + 2.6, V);
}

// Convento de Itanhaém: igreja branca com frontão curvo, janelas azuis e a ala de pedra ao lado
function convento(ctx, T, o, p, P, k) {
  const W = tom(P, ['#d9d6cc', '#f3f1ea', '#fdfcf8'], ['#5f5e59', '#6e6d67', '#787771']), S = tom(P, ['#7f786c', '#989083', '#a9a194'], ['#3a3833', '#45423c', '#4e4b44']), R = TELHA(P), A = tom(P, '#3f6fa3', '#223a57');
  k.box(-3, -7, 36, 11, 0, 6, S); k.gable(-3, -7, 36.6, 11.6, 6, 3, R, S[1]);
  k.box(-1, 5, 38, 11, 0, 9, W); k.gable(-1, 5, 38.6, 11.6, 9, 4, R, W[1]);
  k.box(18, 5, 2, 12, 0, 10.5, W); k.box(18, 5, 2, 8.6, 10.5, 12.4, W); k.box(18, 5, 2, 4.6, 12.4, 14.2, W); k.box(18, 5, 0.4, 0.4, 14.2, 17, P.stoneDk);
  k.box(17, -3, 3.6, 3.6, 0, 13, W); k.pyr(17, -3, 3.8, 3.8, 13, 4, W);
  if (p >= 1) { k.pane('u', 19.05, 5, 2.4, 0, 4.4, A); for (const v of [1.6, 5, 8.4]) k.pane('u', 19.05, v, 1.6, 6, 8.4, A); k.pane('u', 18.85, -3, 1.4, 9.5, 12, '#3b3a38'); for (let u = -15; u < 15; u += 6) k.pane('v', u, 10.55, 1.6, 4.5, 7, A); }
}
convento.livre = [[0, 0, 30], [16, 16, 22]];

// Orelhão de Itu: o telefone público gigante, de 7 metros
function orelhao(ctx, T, o, p, P, k) {
  const L = tom(P, ['#c8641f', '#ee8432', '#f8a253'], ['#5c3316', '#6c3d1b', '#7a4722']);
  k.box(0, 0, 0.9, 0.9, 0, 4, tom(P, ['#6b7076', '#868b91', '#9ba0a6'], ['#2f3238', '#3a3d44', '#44474e']));
  k.box(0, 0, 3.4, 3.4, 3.6, 6.6, L); k.box(0, 0, 2.4, 2.4, 6.6, 7.3, L);
  if (p >= 1) { k.pane('u', 1.75, 0, 2.2, 3.7, 6, '#3a3a3a'); k.pane('v', 0, 1.75, 2.2, 3.7, 6, '#3a3a3a'); }
}

// Moinho Povos Unidos, Holambra: moinho holandês de 38,5 m, com pás de 25 m
function moinho(ctx, T, o, p, P, k) {
  const C = TIJOLO(P), E = tom(P, ['#6d5a40', '#8a7352', '#a08863'], ['#3a3227', '#463d30', '#504637']), W = CREME(P), V = vidro(P);
  roda(ctx, T, o, p, 7.4, 0, 9, C); roda(ctx, T, o, p, 9.4, 9, 0.7, W);
  for (let i = 0; i < 8; i++) roda(ctx, T, o, p, 6.4 - i * 0.36, 9.7 + i * 1.7, 1.8, E);
  roda(ctx, T, o, p, 4, 23.3, 1.4, W); k.box(0, 0, 8, 6, 24.7, 26.4, E); k.gable(0, 0, 8, 6, 26.4, 2.8, E, E[1]);
  if (p >= 1) { const [x, y] = T(o.x, o.y, o.z); ctx.fillStyle = '#4a3a2c'; ctx.fillRect(Math.round(x + 5 * p), Math.round(y), Math.round(2.2 * p), Math.round(3.4 * p)); ctx.fillStyle = V; for (const [a, z] of [[-6, 4.5], [0, 13], [-3, 18], [3, 18]]) { const [, q] = T(o.x, o.y, o.z + z); ctx.fillRect(Math.round(x + a * p), Math.round(q + 4 * p), Math.round(1.6 * p), Math.round(2 * p)); } }
  // pás em X, num plano virado para quem olha
  const L = tom(P, '#fbf7ea', '#8d8a80'), M = tom(P, '#7a3b2a', '#40241d');
  for (let i = 0; i < 4; i++) {
    const a = 0.6 + i * Math.PI / 2, c = Math.cos(a), n = Math.sin(a), Q = (r, w) => T(o.x + 4.6 - (r * c - w * n) * 0.5, o.y + 1.5 + (r * c - w * n) * 0.86, o.z + 26 + r * n + w * c);
    ctx.fillStyle = L; ctx.beginPath(); [[2.4, 0], [12.5, 0], [12.5, 2], [2.4, 2]].forEach((q, j) => { const [x, y] = Q(...q); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = M; ctx.lineWidth = Math.max(1, 0.45 * p); ctx.beginPath(); ctx.moveTo(...Q(0, 0)); ctx.lineTo(...Q(12.5, 0)); if (p >= 1) for (const r of [5, 7.5, 10]) { ctx.moveTo(...Q(r, 0)); ctx.lineTo(...Q(r, 2)); } ctx.stroke();
  }
}
moinho.livre = [[0, 0, 24]];

// Theatro Pedro II, Ribeirão Preto: fachada clara de quatro andares para a praça e a caixa do palco atrás
function pedroII(ctx, T, o, p, P, k) {
  const C = tom(P, ['#cdbb92', '#e6d6af', '#f2e6c6'], ['#564e3d', '#645b49', '#6e6552']), W = CREME(P), V = vidro(P, '#53606a'), R = ZINCO(P);
  k.box(-22, 0, 16, 29, 0, 24, C); k.box(-22, 0, 16.6, 29.6, 24, 25, W);
  k.box(-2, 0, 24, 29, 0, 17, C); k.gable(-2, 0, 24.4, 29.4, 17, 4, R, C[1]);
  k.box(20, 0, 20, 29, 0, 19, C); k.box(20, 0, 20.8, 29.8, 6.4, 7, W); k.box(20, 0, 20.8, 29.8, 19, 20.2, W); k.box(29.4, 0, 1.6, 12, 20.2, 23.4, W); k.box(29.4, 0, 1.6, 6, 23.4, 25.2, W);
  if (p >= 1) {
    for (const v of [-11, -5.5, 0, 5.5, 11]) { k.pane('u', 30.05, v, 3, 0.3, 5, '#4a3626'); k.pane('u', 30.05, v, 2.4, 8, 13, V); k.pane('u', 30.05, v, 2, 14.4, 17.2, V); }
    for (let u = 12; u < 29; u += 4.4) { k.pane('v', u, 14.55, 2.4, 0.6, 4.8, V); k.pane('v', u, 14.55, 2, 8, 12, V); k.pane('v', u, 14.55, 2, 14.4, 17.2, V); }
    for (let u = -12; u < 9; u += 5) k.pane('v', u, 14.55, 1.8, 8, 13, V);
  }
}

// Relógio do Sol de Franca: coluna com um cubo no topo, e as horas nas faces
function relogioSol(ctx, T, o, p, P, k) {
  const S = tom(P, ['#a59c88', '#c5bca6', '#d8d0bc'], ['#47433a', '#545046', '#5e5a4f']);
  k.box(0, 0, 2.6, 2.6, 0, 0.5, S); k.box(0, 0, 0.9, 0.9, 0.5, 2.5, S); k.box(0, 0, 1.6, 1.6, 2.5, 3.8, S);
  if (p >= 1) { k.pane('u', 0.82, 0, 0.9, 2.8, 3.5, '#5a4a36'); k.pane('v', 0, 0.82, 0.9, 2.8, 3.5, '#5a4a36'); }
}
relogioSol.livre = [[0, 0, 8]];

// Sobradão do Porto, Ubatuba: casarão branco de três andares, com janelas altas e o beiral de telha
function sobradao(ctx, T, o, p, P, k) {
  const W = tom(P, ['#d9d6cc', '#f3f1ea', '#fdfcf8'], ['#5f5e59', '#6e6d67', '#787771']), A = tom(P, '#3f6fa3', '#223a57'), M = tom(P, ['#b98a4a', '#cfa05c', '#dfb372'], ['#4c3c26', '#59472e', '#645036']);
  k.box(0, 0, 14.6, 23, 0, 12.6, W); for (const z of [4.2, 8.6]) k.box(0, 0, 15, 23.4, z, z + 0.4, M); k.box(0, 0, 15.6, 24, 12.6, 13.2, M); k.pyr(0, 0, 16, 24.4, 13.2, 3.6, TELHA(P));
  if (p >= 1) { for (const v of [-9, -4.5, 0, 4.5, 9]) for (const [a, b] of [[0.2, 3.4], [5, 8], [9.3, 12]]) k.pane('u', 7.35, v, 1.8, a, b, A); for (const u of [-5, 0, 5]) for (const [a, b] of [[0.6, 3.2], [5, 8], [9.3, 12]]) k.pane('v', u, 11.55, 1.8, a, b, A); }
}
