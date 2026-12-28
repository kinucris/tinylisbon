// Tiny World — relevo (Copernicus GLO-30, sem prédios, 20 m por célula, ou `rel.celula`).
// PNG cinza: 1 nível = 1 m. Com `rel.escala` (cidades altas): (R·256 + G)·escala metros
// acima de `rel.base`, para o mapa ficar perto do zero.
// H(x, y) devolve a altitude do chão em metros, com interpolação bilinear.
// Num mapa contínuo (`rel.folha`) esta grelha é só a base grossa, também em partes; o relevo fino vem em folhas de 10 km,
// pedidas por `terreno()`. `TER.v` sobe a cada folha: quem guarda alturas sabe que as deve refazer.
import { pixels } from './rede.js';
export const TER = { ready: false, cell: 20, x0: 0, y0: 0, nx: 1, ny: 1, a: new Float32Array(1), v: 0, folha: 0 };
const folhas = new Map();             // "i_j" -> { a, p, uso }
let existe = null, pasta = '', escala = 1, ultima = null, relogio = 0;

export async function loadTerrain(world, rel = null, dados = 'data/', corte = null) {
  if (corte) return emPartes(rel, dados, corte);
  const cell = (rel && rel.celula) || 20;
  const img = await pixels(dados + 'relevo.png'), d = img.data;
  const a = new Float32Array(img.width * img.height);
  for (let i = 0; i < a.length; i++) a[i] = rel ? (d[i * 4] * 256 + d[i * 4 + 1]) * rel.escala : d[i * 4];
  Object.assign(TER, { ready: true, cell, x0: world[0], y0: world[1], nx: img.width, ny: img.height, a });
}

// mapa contínuo: a base grossa vem em partes de 120 km (pipeline/relevo_partes.py), pedidas por `base()`
const partes = new Map();             // "i_j" -> { ok, p }
let P = null;
function emPartes(rel, dados, corte) {
  P = corte; pasta = dados; escala = rel.escala; existe = new Set(rel.folhas.map(f => f.join('_')));
  Object.assign(TER, { ready: true, nx: P.nx, ny: P.ny, a: new Float32Array(P.nx * P.ny), desvio: new Float32Array(P.nx * P.ny), mar: -rel.base, folha: rel.folha, fina: rel.celula, n: rel.folha / rel.celula + 1, cell: rel.grossa, x0: rel.gx, y0: rel.gy });
}
// a base cobre a caixa? Se não, pede o que falta e devolve a promessa; null quando já está tudo
export function base(x0, y0, x1, y1) {
  if (!P) return null;
  const L = P.n * TER.cell, falta = [], i1 = Math.min((P.nx - 1) / P.n | 0, Math.floor((x1 - TER.x0) / L)), j1 = Math.min((P.ny - 1) / P.n | 0, Math.floor((y1 - TER.y0) / L));
  for (let i = Math.max(0, Math.floor((x0 - TER.x0) / L)); i <= i1; i++) for (let j = Math.max(0, Math.floor((y0 - TER.y0) / L)); j <= j1; j++) {
    const k = i + '_' + j;
    if (!P.lista.includes(k)) continue;
    let q = partes.get(k);
    if (!q) {
      partes.set(k, q = { ok: false });
      q.p = pixels(`${pasta}g/${k}.png`).then(({ data: d, width: w, height: h }) => {
        for (let v = 0; v < h; v++) for (let u = 0, de = v * w * 4, para = (j * P.n + v) * P.nx + i * P.n; u < w; u++, de += 4, para++) {
          TER.a[para] = (d[de] * 256 + d[de + 1]) * escala; TER.desvio[para] = d[de + 2] * 4;
        }
        q.ok = true; TER.v++;
      }, e => { partes.delete(k); throw e; });
      q.p.catch(() => {});
    }
    if (!q.ok) falta.push(q.p);
  }
  return falta.length ? Promise.all(falta) : null;
}

// garante o relevo fino dentro da caixa; devolve null se já lá está, ou uma promessa
export function terreno(x0, y0, x1, y1) {
  if (!TER.folha) return null;
  const F = TER.folha, falta = [], b = base(x0 - 5000, y0 - 5000, x1 + 5000, y1 + 5000);
  if (b) falta.push(b);
  for (let i = Math.floor(x0 / F); i <= Math.floor(x1 / F); i++) for (let j = Math.floor(y0 / F); j <= Math.floor(y1 / F); j++) {
    const k = i + '_' + j;
    if (!existe.has(k)) continue;
    let f = folhas.get(k);
    if (!f) {
      folhas.set(k, f = { a: null, uso: 0 });
      f.p = pixels(`${pasta}r/${k}.png`).then(({ data: d }) => {
        const a = new Float32Array(d.length / 4);
        for (let q = 0; q < a.length; q++) a[q] = (d[q * 4] * 256 + d[q * 4 + 1]) * escala;
        f.a = a; ultima = null; TER.v++;
        if (folhas.size > 40) {
          const [velha] = [...folhas].filter(([, o]) => o.a).sort((p, q) => p[1].uso - q[1].uso)[0];
          if (velha !== k) folhas.delete(velha);
        }
      }, e => { folhas.delete(k); throw e; });
      f.p.catch(() => {});
    }
    f.uso = ++relogio;
    if (!f.a) falta.push(f.p);
  }
  return falta.length ? Promise.all(falta) : null;
}

// altitudes possíveis do chão que aparece na caixa de ecrã isométrica [X0, X1] × [Y0, Y1]: aperta a
// partir do mapa inteiro, porque o chão visto só pode estar entre o mínimo e o máximo da faixa que resta
export function faixa(X0, X1, Y0, Y1, KZ) {
  if (!TER.folha) return [0, 300 / KZ];
  let lo = 0, hi = 2500;
  for (let volta = 0; volta < 5; volta++) {
    const a = Y0 + lo * KZ, b = Y1 + hi * KZ, c = TER.cell;
    const i0 = Math.max(0, Math.floor((a + X0 / 2 - TER.x0) / c)), i1 = Math.min(TER.nx - 1, Math.ceil((b + X1 / 2 - TER.x0) / c));
    const j0 = Math.max(0, Math.floor((a - X1 / 2 - TER.y0) / c)), j1 = Math.min(TER.ny - 1, Math.ceil((b - X0 / 2 - TER.y0) / c));
    let mn = 1e9, mx = -1e9;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = TER.x0 + i * c - TER.y0 - j * c;
      if (X < X0 - 2 * c || X > X1 + 2 * c) continue;
      const k = j * TER.nx + i, z = TER.a[k], d = TER.desvio[k];
      if (z - d < mn) mn = z - d; if (z + d > mx) mx = z + d;
    }
    if (mx < mn) return [0, 0];
    lo = Math.max(lo, mn); hi = Math.min(hi, mx);
  }
  return [lo, hi];
}

export function H(x, y) {
  if (!TER.ready) return 0;
  if (TER.folha) {
    const F = TER.folha, fi = Math.floor(x / F), fj = Math.floor(y / F);
    let f = ultima;
    if (!f || f.i !== fi || f.j !== fj) {
      const o = folhas.get(fi + '_' + fj);
      f = o && o.a ? (ultima = { i: fi, j: fj, a: o.a }) : null;
    }
    if (f) {
      const n = TER.n, u = (x - fi * F) / TER.fina, v = (y - fj * F) / TER.fina;
      const i = Math.min(n - 2, u | 0), j = Math.min(n - 2, v | 0), fu = u - i, fv = v - j, k = j * n + i, a = f.a;
      return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + n] * (1 - fu) + a[k + n + 1] * fu) * fv;
    }
  }
  let u = (x - TER.x0) / TER.cell, v = (y - TER.y0) / TER.cell;
  if (u < 0) u = 0; else if (u > TER.nx - 1.001) u = TER.nx - 1.001;
  if (v < 0) v = 0; else if (v > TER.ny - 1.001) v = TER.ny - 1.001;
  const i = u | 0, j = v | 0, fu = u - i, fv = v - j, n = TER.nx, a = TER.a, k = j * n + i;
  return (a[k] * (1 - fu) + a[k + 1] * fu) * (1 - fv) + (a[k + n] * (1 - fu) + a[k + n + 1] * fu) * fv;
}
// altitude num nó da grelha (sem interpolar)
export function Hn(i, j) {
  if (TER.folha) return H(i * TER.fina, j * TER.fina);
  if (i < 0) i = 0; else if (i >= TER.nx) i = TER.nx - 1;
  if (j < 0) j = 0; else if (j >= TER.ny) j = TER.ny - 1;
  return TER.a[j * TER.nx + i];
}
