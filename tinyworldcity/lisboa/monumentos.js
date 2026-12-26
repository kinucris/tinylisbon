// TinyLisbon — miniaturas dos monumentos, montadas com caixas e pirâmides.
// Cada uma substitui o prédio genérico do OSM no mesmo sítio (raio `cut`).
import { miniatures } from '../js/miniaturas.js';

// [nome, lat, lon, raio de corte (m), altura total (m), desenho, rotação (rad)]
const LIST = [
  ['Torre de Belém', 38.69157, -9.21596, 28, 36, belem, 0],
  ['Padrão dos Descobrimentos', 38.69361, -9.20573, 32, 52, padrao, 0],
  ['Cristo Rei', 38.67860, -9.17134, 30, 110, cristo, 0],
  ['Elevador de Santa Justa', 38.71213, -9.13940, 8, 45, justa, 0],
  ['Arco da Rua Augusta', 38.70847, -9.13664, 16, 31, arco, 0.32],
];

export const landmarkObjects = LL2W => miniatures(LIST, LL2W);

// Torre de Belém: baluarte hexagonal virado ao rio (sul) e torre de 4 pisos a norte
function belem(ctx, T, o, p, P, k) {
  const S = P.stone;
  k.box(0, 2, 30, 4, 0, 1.2, P.stoneDk);                  // embasamento na água
  k.box(0, 6, 22, 16, 0, 9, S);                           // baluarte
  k.box(0, 15, 14, 4, 0, 9, S);                           // proa do baluarte
  k.crenels(0, 6, 22, 16, 9, 1.3);
  for (const [u, v] of [[-10, 13], [10, 13], [-10, -1], [10, -1]]) { k.box(u, v, 2.6, 2.6, 6.5, 11, S); k.pyr(u, v, 2.8, 2.8, 11, 2.6, P.stoneDk); }
  k.box(0, -6, 12, 12, 0, 30, S);                         // torre
  k.box(0, -6, 12.6, 12.6, 21, 22.2, P.stoneDk);          // varanda do 3.º piso
  k.box(0, -6, 10, 10, 30, 33, S);                        // terraço
  k.crenels(0, -6, 12, 12, 30, 1.2);
  k.crenels(0, -6, 10, 10, 33, 1.0);
  for (const [u, v] of [[-6, 0], [6, 0], [6, -12]]) { k.box(u, v, 2.2, 2.2, 26, 31, S); k.pyr(u, v, 2.4, 2.4, 31, 2.4, P.stoneDk); }
  if (p >= 1) for (const z of [6, 13, 18, 25]) { k.dot(0, 0.05, z, P.win, Math.max(1, p | 0), Math.max(2, p * 1.5 | 0)); k.dot(6.05, -6, z, P.win, Math.max(1, p | 0), Math.max(2, p * 1.5 | 0)); }
}

// Padrão dos Descobrimentos: proa de caravela com as figuras a descer para o rio
function padrao(ctx, T, o, p, P, k) {
  const S = P.stone;
  k.box(0, 0, 20, 50, 0, 1, P.plaza);
  k.box(0, -14, 8, 12, 0, 52, S);                         // lâmina com a espada
  k.box(0, -14, 9, 3, 40, 46, P.stoneDk);                 // braços da cruz/espada
  for (let i = 0; i < 7; i++) {                           // degraus das figuras
    const v = -8 + i * 4, h = 44 - i * 6;
    k.box(-3.2, v, 2.8, 4, 1, h, S); k.box(3.2, v, 2.8, 4, 1, h, S);
  }
  k.box(0, 5, 3.4, 30, 1, 10, P.stoneDk);                 // quilha
}

// Cristo Rei: pórtico de 75 m e a estátua de braços abertos
function cristo(ctx, T, o, p, P, k) {
  const S = P.stone;
  k.box(0, 0, 26, 26, 0, 4, P.plaza);
  k.box(-6, 0, 6, 18, 4, 75, S); k.box(6, 0, 6, 18, 4, 75, S);
  k.box(0, 0, 18, 18, 70, 82, S);                         // plataforma
  k.box(0, 0, 8, 8, 82, 86, P.stoneDk);
  k.box(0, 0, 4, 3.5, 86, 106, S);                        // corpo
  k.box(0, 0, 26, 2.4, 100, 103, S);                      // braços
  k.box(0, 0, 2.6, 2.6, 106, 109.5, S);                   // cabeça
}

// Elevador de Santa Justa: torre neogótica de ferro com o passadiço para o Carmo
function justa(ctx, T, o, p, P, k) {
  const I = P.iron;
  k.box(0, 0, 7, 7, 0, 38, I);
  k.box(0, 0, 8, 8, 38, 40, P.ironDk);
  k.box(0, 0, 6, 6, 40, 44, I);
  k.pyr(0, 0, 6.4, 6.4, 44, 3, P.ironDk);
  k.box(-14, -3, 22, 2.6, 34, 36.2, I);                   // passadiço para oeste
  if (p >= 1) for (let z = 4; z < 36; z += 5) { k.dot(3.55, 0, z, P.lit, 1, Math.max(2, p * 2 | 0)); k.dot(0, 3.55, z, P.lit, 1, Math.max(2, p * 2 | 0)); }
}

// Arco da Rua Augusta: dois pilares, ático com relógio e o grupo escultórico
function arco(ctx, T, o, p, P, k) {
  const S = P.stone;
  k.box(-9, 0, 7, 9, 0, 22, S); k.box(9, 0, 7, 9, 0, 22, S);
  k.box(0, 0, 25, 9, 16, 24, S);                           // arco (vão por baixo)
  k.box(0, 0, 13, 7, 24, 27, P.stoneDk);                   // ático
  k.box(0, 0, 9, 4, 27, 29, S);
  k.box(0, 0, 3, 3, 29, 31.5, P.bronze);                   // Glória
  if (p >= 1) k.dot(0, 4.55, 25.5, P.win, Math.max(2, p | 0), Math.max(2, p | 0));
}
