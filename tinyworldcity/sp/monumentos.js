// O caminho de Torrinha a Perus — miniaturas dos marcos. Plantas tiradas dos contornos do OSM; alturas do
// texto de cada lugar quando existe, ou aproximadas por foto.
import { miniatures } from '../js/miniaturas.js';

const LIST = [
  ['Estação Cultura', -22.90874, -47.06700, 45, 30, cultura, 0.29],
  ['Catedral Metropolitana de Campinas', -22.90600, -47.06037, 26, 72, catedral, -0.44],
  ['Torre do Castelo', -22.89006, -47.07687, 9, 32, castelo, 0.29],
  ['Ponte Torta', -23.19522, -46.88090, 10, 17, ponteTorta, 0.96],
  ['Estação de Rio Claro', -22.40924, -47.55797, 14, 13, rioClaro, 1.25],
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
