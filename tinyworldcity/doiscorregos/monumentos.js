// Dois Córregos e Jaú — miniaturas dos marcos. Plantas tiradas dos contornos do OSM;
// alturas aproximadas, a partir de fotos.
import { miniatures } from '../js/miniaturas.js';

const LIST = [
  ['Igreja Matriz do Divino Espírito Santo', -22.36668, -48.38091, 24, 41, matriz, -0.576],
  ['Estação Ferroviária de Dois Córregos', -22.37089, -48.37879, 36, 13, estacao, -0.262],
  ['Catedral Nossa Senhora do Patrocínio', -22.29658, -48.55802, 24, 54, catedral, -0.611],
];
export const landmarkObjects = LL2W => miniatures(LIST, LL2W);

const night = P => P.sea === '#14223c';
const VITRAL = '#3f6fa8', TELHA = ['#c65f3c', '#a44a2d'];

// Matriz: fachada para nordeste, torre central com relógio, nave e transepto com telhado de barro
function matriz(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5d5847', '#6b6552', '#746e5a'] : ['#e3d6a6', '#f1e6bd', '#f8efcd'];
  const W = n ? ['#77757c', '#85838a', '#8f8d94'] : ['#dedbd2', '#f4f1e8', '#fffdf6'], R = n ? ['#5a2f28', '#48251f'] : TELHA, V = n ? P.lit : VITRAL;
  k.box(-1, 0, 41, 21, 0, 1.4, P.stoneDk);
  k.box(-10, 0, 13, 30, 1.4, 12, C);                         // transepto
  k.box(0, 0, 38, 17, 1.4, 12, C);                           // nave
  k.gable(-1, 0, 36, 18, 12, 5, R, C[1]);
  for (const v of [-13, 13]) k.pyr(-10, v, 13.4, 8, 12, 3.4, R);
  if (p >= 1) for (const u of [-14, -10, -6]) k.pane('v', u, 15.05, 1.6, 4, 9, V);
  if (p >= 1) for (const u of [0, 4, 8, 12]) k.pane('v', u, 8.55, 1.5, 4, 9, V);
  k.box(16, 0, 9, 8.4, 0.8, 25, C);                          // torre
  k.box(16, 0, 9.8, 9.2, 17, 18, W); k.box(16, 0, 9.8, 9.2, 25, 26, W);
  k.box(16, 0, 7, 6.6, 26, 32, C); k.box(16, 0, 7.8, 7.4, 32, 33, W);
  k.box(16, 0, 4.6, 4.4, 33, 36, W); k.pyr(16, 0, 4.8, 4.6, 36, 3.2, W);
  k.box(16, 0, 0.5, 0.5, 39, 41.5, P.stoneDk);
  if (p >= 1) {
    k.pane('u', 20.55, 0, 2.6, 1, 6, n ? '#2b2018' : '#6b4630');
    k.pane('u', 20.55, 0, 3.6, 9.5, 13, V);
    for (const z of [19.5]) { k.pane('u', 20.55, 0, 3, z, z + 4, V); k.pane('v', 16, 4.25, 3, z, z + 4, V); }
    k.pane('v', 16, 4.25, 2.6, 11, 14.5, V);
    for (const [s, a, b] of [['u', 19.55, 0], ['v', 16, 3.35]]) { k.pane(s, a, b, 3, 27.4, 30.4, '#fffdf6'); k.pane(s, a, b + (s === 'v' ? 0.02 : 0), 0.7, 28.6, 30, '#23211d'); }
  }
}

// Estação de 1912: corpo longo e simétrico, pavilhão central com relógio e a gare do lado dos trilhos
function estacao(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5d5545', '#6b6250', '#756c59'] : ['#e6d8b4', '#f3e8c9', '#f9f1da'], R = n ? ['#5a2f28', '#48251f'] : TELHA;
  const A = n ? ['#3b2c2a', '#312422'] : ['#8a5444', '#6d4034'], V = n ? P.lit : '#5d4334';
  k.box(0, -8, 80, 13, 0, 7, C);
  k.gable(0, -8, 78, 12, 7, 2.6, R, C[1]);
  k.box(0, -13.6, 80, 1, 7, 8.4, C);                          // platibanda da rua
  k.box(0, -12.5, 17, 6, 0, 10, C); k.box(0, -14, 9, 2, 10, 13, C);
  if (p >= 1) { k.pane('v', 0, -12.95, 2.4, 10.4, 12.6, '#fffdf6'); for (let u = -37; u < 38; u += 5) k.pane('v', u, -1.45, 1.6, 1.4, 4.6, V); }
  k.box(0, 6, 80, 15, 0, 1, P.stoneDk);                       // plataforma
  for (let u = -38; u <= 38; u += 9.5) k.box(u, 12.6, 0.6, 0.6, 1, 6.4, A[1]);
  k.gable(0, 6, 80, 15.6, 6.4, 3.2, A, A[1]);                 // cobertura metálica
  k.gable(0, 6, 78, 4, 9.2, 1.4, A, A[1]);                    // lanternim
}

// Catedral de Jaú: neogótica, torre alta na fachada nordeste com agulha e quatro pináculos
function catedral(ctx, T, o, p, P, k) {
  const n = night(P), C = n ? ['#5a5450', '#68615c', '#726b66'] : ['#cdb9a6', '#e2d1bf', '#eee0d1'];
  const S = n ? ['#4c4744', '#55504c', '#5e5854'] : ['#b7a491', '#cbb8a5', '#d8c7b5'], R = n ? ['#5a2f28', '#48251f'] : TELHA, V = n ? P.lit : VITRAL;
  k.box(-5, 0, 15, 26, 0, 13, C);                             // transepto
  k.box(-17, 0, 9, 11, 0, 13, C);                             // abside
  k.box(0, 0, 34, 13, 0, 17, C);
  for (const v of [-10, 10]) k.pyr(-5, v, 15.4, 8, 13, 4.5, R);
  k.gable(-1, 0, 33, 14, 17, 7, R, C[1]);
  if (p >= 1) for (const u of [-9, -5, -1]) k.pane('v', u, 13.05, 1.8, 3.5, 10, V);
  if (p >= 1) for (const u of [5, 9]) k.pane('v', u, 6.55, 1.5, 4, 13, V);
  for (const v of [-6, 6]) { k.box(16, v, 5, 5, 0, 22, C); k.pyr(16, v, 5.2, 5.2, 22, 6, S); if (v < 0) tower(); }
  function tower() {
    k.box(16.5, 0, 9, 9, 0, 32, C); k.box(16.5, 0, 9.8, 9.8, 21, 22, S); k.box(16.5, 0, 9.8, 9.8, 32, 33.2, S);
    k.box(16.5, 0, 6.6, 6.6, 33.2, 39, C);
    const q = [[13, -3.5], [20, -3.5], [13, 3.5], [20, 3.5]];
    const pin = ([u, v]) => { k.box(u, v, 1.6, 1.6, 33.2, 37, S); k.pyr(u, v, 1.8, 1.8, 37, 4, S); };
    q.slice(0, 2).forEach(pin); k.pyr(16.5, 0, 6.2, 6.2, 39, 13, S); k.box(16.5, 0, 0.4, 0.4, 51.5, 54, P.stoneDk); q.slice(2).forEach(pin);
    if (p >= 1) {
      k.pane('u', 21.05, 0, 3, 0, 6, n ? '#2b2018' : '#5b4032'); k.pane('u', 21.05, 0, 4.4, 9, 18, V); k.pane('u', 21.05, 0, 2, 24, 30, V);
      k.pane('v', 16.5, 4.55, 2, 24, 30, V);
      k.pane('u', 19.85, 0, 2.6, 34.6, 37.2, '#fffdf6'); k.pane('v', 16.5, 3.35, 2.6, 34.6, 37.2, '#fffdf6');
    }
  }
}
