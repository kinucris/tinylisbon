// As molduras do cartão-postal, prêmios dos roteiros. Cada uma é uma fileira de ladrilhos em pixels à volta da imagem; os créditos ficam sempre dentro.
const G = 16;      // cada ladrilho tem 16 x 16 pontos
const P = {
  cafe: { '.': '#4a2a17', o: '#8a5a34', '#': '#6b4025', l: '#c79a63', d: '#33190c', a: ['................', '...####.........', '..#oo#o#........', '.#oo#oooo#......', '.#o#loooo#......', '.#o#looo#.......', '..##ooo#........', '....###.........', '.........####...', '........#o#oo#..', '.......#oooo#oo#', '.......#ooool#o#', '........#oool#o#', '.........#ooo##.', '..........###...', '................'] },
  vitral: { '.': '#1b2430', o: '#d8432f', '#': '#2f77c4', l: '#f7c613', d: '#3f9a57', a: ['................', '.oooooo..######.', '.ooooo.ll.#####.', '.oooo.llll.####.', '.ooo.llllll.###.', '.oo.llllllll.##.', '.o.llllllllll.#.', '..llllllllllll..', '..llllllllllll..', '.#.llllllllll.d.', '.##.llllllll.dd.', '.###.llllll.ddd.', '.####.llll.dddd.', '.#####.ll.ddddd.', '.######..dddddd.', '................'] },
  colonial: { '.': '#fbf6e8', o: '#2b5f9e', '#': '#1f4a80', l: '#7fb0dc', d: '#e6dcc4', a: ['################', '#oooooooooooooo#', '#o............o#', '#o.oooooooooo.o#', '#o.ollllllllo.o#', '#o.ol..oo..lo.o#', '#o.ol.o..o.lo.o#', '#o.olo.dd.olo.o#', '#o.olo.dd.olo.o#', '#o.ol.o..o.lo.o#', '#o.ol..oo..lo.o#', '#o.ollllllllo.o#', '#o.oooooooooo.o#', '#o............o#', '#oooooooooooooo#', '################'] },
  azulejo: { '.': '#f7fafc', o: '#1f5fae', '#': '#cfdbe6', l: '#6f9fd4', d: '#f0c33c', a: ['################', '#oo...l..l...oo#', '#o.o..l..l..o.o#', '#.o.o..ll..o.o.#', '#..o.o.oo.o.o..#', '#...o.oooo.o...#', '#ll..oo..oo..ll#', '#..loo.dd.ool..#', '#..loo.dd.ool..#', '#ll..oo..oo..ll#', '#...o.oooo.o...#', '#..o.o.oo.o.o..#', '#.o.o..ll..o.o.#', '#o.o..l..l..o.o#', '#oo...l..l...oo#', '################'] },
};
export const B = 48;      // largura da moldura, em pixels da imagem
export function moldura(g, id, W, H, b = B) {
  const m = P[id]; if (!m) return; const t = document.createElement('canvas'); t.width = t.height = G; const c = t.getContext('2d'); m.a.forEach((l, y) => [...l].forEach((k, x) => { c.fillStyle = m[k]; c.fillRect(x, y, 1, 1); }));
  const nx = Math.round(W / b), ny = Math.round(H / b), X = i => Math.round(i * W / nx), Y = j => Math.round(j * H / ny); g.imageSmoothingEnabled = false;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (!i || !j || i === nx - 1 || j === ny - 1) g.drawImage(t, X(i), Y(j), X(i + 1) - X(i), Y(j + 1) - Y(j));
}
