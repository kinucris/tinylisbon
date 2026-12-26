// Tiny World — relevo (Copernicus GLO-30, sem prédios, 20 m por célula, ou `rel.celula`).
// PNG cinza: 1 nível = 1 m. Com `rel.escala` (cidades altas): (R·256 + G)·escala metros
// acima de `rel.base`, para o mapa ficar perto do zero.
// H(x, y) devolve a altitude do chão em metros, com interpolação bilinear.
export const TER = { ready: false, cell: 20, x0: 0, y0: 0, nx: 1, ny: 1, a: new Float32Array(1) };

export async function loadTerrain(world, rel = null) {
  const cell = (rel && rel.celula) || 20;
  const img = new Image();
  img.src = 'data/relevo.png';
  await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, img.width, img.height).data;
  const a = new Float32Array(img.width * img.height);
  for (let i = 0; i < a.length; i++) a[i] = rel ? (d[i * 4] * 256 + d[i * 4 + 1]) * rel.escala : d[i * 4];
  Object.assign(TER, { ready: true, cell, x0: world[0], y0: world[1], nx: img.width, ny: img.height, a });
}

export function H(x, y) {
  if (!TER.ready) return 0;
  let u = (x - TER.x0) / TER.cell, v = (y - TER.y0) / TER.cell;
  if (u < 0) u = 0; else if (u > TER.nx - 1.001) u = TER.nx - 1.001;
  if (v < 0) v = 0; else if (v > TER.ny - 1.001) v = TER.ny - 1.001;
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, n = TER.nx, a = TER.a, k = j * n + i;
  return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + n] * (1 - fu) + a[k + n + 1] * fu) * fv;
}
// altitude num nó da grelha (sem interpolar)
export function Hn(i, j) {
  if (i < 0) i = 0; else if (i >= TER.nx) i = TER.nx - 1;
  if (j < 0) j = 0; else if (j >= TER.ny) j = TER.ny - 1;
  return TER.a[j * TER.nx + i];
}
