// Código QR feito aqui mesmo, sem biblioteca nem internet: bytes, correção M, versões 1 a 10 (até 213 letras).
const CW = [0, 26, 44, 70, 100, 134, 172, 196, 242, 292, 346], EC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BL = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
const AL = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const vezes = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function correcao(d, n) {
  let g = [1]; for (let i = 0; i < n; i++) { const r = Array(g.length + 1).fill(0); g.forEach((c, k) => { r[k] ^= c; r[k + 1] ^= vezes(c, EXP[i]); }); g = r; }
  const r = [...d, ...Array(n).fill(0)]; for (let i = 0; i < d.length; i++) { const c = r[i]; if (c) g.forEach((q, k) => { r[i + k] ^= vezes(q, c); }); } return r.slice(d.length);
}
const bch = (v, g, n) => { let r = v << n; const l = x => 32 - Math.clz32(x); while (l(r) >= l(g)) r ^= g << (l(r) - l(g)); return v << n | r; };
const MASC = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((y >> 1) + Math.floor(x / 3)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
// devolve uma matriz [linha][coluna] de 0 e 1, sem a margem branca
export function qr(texto) {
  const b = [...new TextEncoder().encode(texto)]; let v = 1; while (v <= 10 && b.length + (v < 10 ? 2 : 3) > CW[v] - EC[v] * BL[v]) v++; if (v > 10) throw new Error('texto longo demais');
  const util = CW[v] - EC[v] * BL[v], bits = [], poe = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); };
  poe(4, 4); poe(b.length, v < 10 ? 8 : 16); b.forEach(x => poe(x, 8)); poe(0, Math.min(4, util * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const d = []; for (let i = 0; i < bits.length; i += 8) d.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let i = 0; d.length < util; i++) d.push(i % 2 ? 17 : 236);
  const nb = BL[v], curto = Math.floor(util / nb), longos = util % nb, D = []; for (let i = 0, o = 0; i < nb; i++) { const n = curto + (i >= nb - longos ? 1 : 0); D.push(d.slice(o, o + n)); o += n; }
  const E = D.map(x => correcao(x, EC[v])), tudo = []; for (let i = 0; i <= curto; i++) for (const x of D) if (i < x.length) tudo.push(x[i]); for (let i = 0; i < EC[v]; i++) for (const x of E) tudo.push(x[i]);
  const N = 17 + 4 * v, M = Array.from({ length: N }, () => Array(N).fill(0)), F = M.map(l => l.map(() => false)), fixa = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = c ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { fixa(6, i, i % 2 === 0); fixa(i, 6, i % 2 === 0); }
  for (const [X, Y] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const r = Math.max(Math.abs(x), Math.abs(y)); fixa(X + x, Y + y, r !== 2 && r !== 4); }
  const A = AL[v], u = A.length - 1; A.forEach((X, i) => A.forEach((Y, j) => { if (!i && !j || !i && j === u || i === u && !j) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) fixa(X + x, Y + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const formato = m => {      // correção M = 00
    const f = bch(m, 0x537, 10) ^ 0x5412, z = i => f >> i & 1;
    for (let i = 0; i < 6; i++) fixa(8, i, z(i)); fixa(8, 7, z(6)); fixa(8, 8, z(7)); fixa(7, 8, z(8)); for (let i = 9; i < 15; i++) fixa(14 - i, 8, z(i));
    for (let i = 0; i < 8; i++) fixa(N - 1 - i, 8, z(i)); for (let i = 8; i < 15; i++) fixa(8, N - 15 + i, z(i)); fixa(8, N - 8, 1);
  };
  formato(0); if (v > 6) { const f = bch(v, 0x1f25, 12); for (let i = 0; i < 18; i++) { const a = N - 11 + i % 3, c = Math.floor(i / 3); fixa(a, c, f >> i & 1); fixa(c, a, f >> i & 1); } }
  let k = 0; for (let dir = N - 1; dir >= 1; dir -= 2) { if (dir === 6) dir = 5; for (let t = 0; t < N; t++) for (let j = 0; j < 2; j++) { const x = dir - j, y = (dir + 1 & 2) === 0 ? N - 1 - t : t; if (!F[y][x] && k < tudo.length * 8) { M[y][x] = tudo[k >> 3] >> 7 - (k & 7) & 1; k++; } } }
  const troca = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && !MASC[m](x, y)) M[y][x] ^= 1; };
  const nota = () => {
    let p = 0, pretos = 0; const linha = g => { for (let i = 0; i < N; i++) { let n = 0, a = -1, s = ''; for (let j = 0; j < N; j++) { const c = g(i, j); s += c; if (c === a) { n++; if (n === 5) p += 3; else if (n > 5) p++; } else { a = c; n = 1; } } for (const q of ['10111010000', '00001011101']) for (let o = s.indexOf(q); o >= 0; o = s.indexOf(q, o + 1)) p += 40; } };
    linha((i, j) => M[i][j]); linha((i, j) => M[j][i]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { pretos += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(pretos * 20 - N * N * 10) / (N * N)) * 10;
  };
  let melhor = 0, menor = Infinity; for (let m = 0; m < 8; m++) { troca(m); formato(m); const n = nota(); if (n < menor) { menor = n; melhor = m; } troca(m); }
  troca(melhor); formato(melhor); return M;
}
