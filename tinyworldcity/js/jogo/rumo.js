// O caminho entre dois pontos sem sair do mapa. Conta pura: serve ao piloto automático e a pipeline/roteiros.mjs, que mede os roteiros.
// O mapa é uma malha de blocos de C metros; dentro(x, y) diz se há bloco ali. Devolve pontos [x, y] até o destino, ou null se não há caminho.
export function caminho(dentro, C, a, b) {
  const livre = (p, q, m = 350) => {      // dá para ir em linha reta de p a q, com folga dos dois lados?
    const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * m, ny = dx / d * m;
    for (let s = 0; s <= d; s += C / 4) { const x = p[0] + dx * s / d, y = p[1] + dy * s / d, f = Math.min(1, s / m, (d - s) / m); if (!dentro(x, y) || !dentro(x + nx * f, y + ny * f) || !dentro(x - nx * f, y - ny * f)) return false; } return true;
  };
  if (livre(a, b)) return [b];
  const cel = p => [Math.floor(p[0] / C), Math.floor(p[1] / C)], [fi, fj] = cel(b), K = (i, j) => (i + 4096) * 8192 + j + 4096, meio = (i, j) => [(i + .5) * C, (j + .5) * C];
  const ha = new Map(), tem = (i, j) => { const k = K(i, j); let v = ha.get(k); if (v === undefined) ha.set(k, v = dentro(...meio(i, j))); return v; };
  // longe da borda é melhor: a curva em cruzeiro tem uns 600 m de raio
  const borda = (i, j) => { let n = 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) if (!tem(i + u, j + v)) n++; return 1 + n * .35; };
  const de = new Map(), g = new Map(), fila = [], [ai, aj] = cel(a);
  const poe = o => { let k = fila.push(o) - 1; while (k) { const p = (k - 1) >> 1; if (fila[p][0] <= o[0]) break; fila[k] = fila[p]; k = p; } fila[k] = o; };
  const tira = () => { const r = fila[0], o = fila.pop(), n = fila.length; if (n) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= n) break; if (c + 1 < n && fila[c + 1][0] < fila[c][0]) c++; if (fila[c][0] >= o[0]) break; fila[k] = fila[c]; k = c; } fila[k] = o; } return r; };
  g.set(K(ai, aj), 0); poe([0, ai, aj, 0]); let achou = false;
  while (fila.length) {
    const [, i, j, c] = tira(), k = K(i, j); if (c > g.get(k)) continue; if (i === fi && j === fj) { achou = true; break; }
    for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) {
      if (!u && !v || !tem(i + u, j + v) || u && v && (!tem(i + u, j) || !tem(i, j + v))) continue; const q = K(i + u, j + v), n = c + Math.hypot(u, v) * borda(i + u, j + v);
      if (n < (g.get(q) ?? 1 / 0)) { g.set(q, n); de.set(q, [i, j]); poe([n + Math.hypot(i + u - fi, j + v - fj), i + u, j + v, n]); }
    }
  }
  if (!achou) return null;
  const l = [b]; for (let q = de.get(K(fi, fj)); q && !(q[0] === ai && q[1] === aj); q = de.get(K(...q))) l.push(meio(...q)); l.reverse();
  // corta as voltas da malha: do ponto atual, o mais distante a que dá para ir reto
  const r = []; let p = a;
  for (let k = 0; k < l.length;) { let m = k; for (let n = 1; k + n < l.length && n <= 128; n *= 2) if (livre(p, l[k + n])) m = k + n; while (m + 1 < l.length && livre(p, l[m + 1])) m++; r.push(p = l[m]); k = m + 1; }
  return r;
}
export const comprimento = (a, l) => { let s = 0; for (const p of l) { s += Math.hypot(p[0] - a[0], p[1] - a[1]); a = p; } return s; };
