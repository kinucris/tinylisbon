// Lugares para ir: o que a busca do jogo acha além das cidades, e a viagem até o ponto escolhido.
import { T } from '../inicio/idioma.js';
import { norm, dados, procura, nomes, url } from '../inicio/dados.js';
import { pega } from '../rede.js';
import * as tela from './tela.js';
const nota = (k, q) => k === q ? 0 : k.startsWith(q) ? 1 : k.includes(' ' + q) ? 2 : k.includes(q) ? 3 : 9;
const melhores = (l, q, n) => l.map(m => [nota(m.chave, q), m]).filter(o => o[0] < 9).sort((a, b) => a[0] - b[0] || a[1].chave.length - b[1].chave.length).slice(0, n).map(o => o[1]);
// a lista completa de São Paulo (34 mil nomes, 1,7 MB) só vem quando a pessoa procura algo que as outras não têm
let todos = null;
const extra = () => todos ||= pega(url('sp/data/nomes.json'), 'json', 2).then(l => l.map(([n, x, y]) => ({ n, x, y, chave: norm(n) }))).catch(() => { todos = null; return []; });
export function fonte(J) {
  const meus = J.game.items.map(it => ({ n: it.n, x: it.px, y: it.py, chave: norm(it.n), it }));
  let bairros = null;
  return async (q, l) => {
    const k = norm(q), pontos = melhores(meus, k, 7).map(m => ({ ...m, ico: 'estrela', linha: `${T('Lugar do jogo', 'Place in the game')} · ${J.game.found.has(m.it.i) ? T('na coleção', 'collected') : T('ainda falta', 'not collected yet')}` }));
    if (!J.CONT) {
      bairros ||= J.nomes.map(([n, x, y]) => ({ n, x, y, chave: norm(n) })); const tem = new Set(pontos.map(p => p.n));
      const aqui = melhores(bairros, k, 7).filter(m => !tem.has(m.n)).map(m => ({ ...m, ico: 'alvo', linha: T('Em Lisboa', 'In Lisbon') }));
      return [...pontos, ...aqui, ...l.filter(m => m !== lisboa(l))].slice(0, 7);
    }
    // cidades primeiro; os lugares do jogo trazem a ficha; depois bairros e estações; por fim, parques e o resto
    const D = await dados().catch(() => null), nomeados = m => m.m && m.t === undefined, vistos = new Set();
    const poe = r => r.filter(m => { const c = (m.chave || norm(m.n)) + Math.round(m.x / 3000) + Math.round(m.y / 3000); return !vistos.has(c) && vistos.add(c); });
    let r = poe([...l.filter(m => !nomeados(m)), ...pontos].slice(0, 7));
    if (r.length < 7 && k.length > 2 && D) r = r.concat(poe(procura(D, q, await nomes(), 14).filter(m => m.t !== undefined))).slice(0, 7);
    if (r.length < 5 && k.length > 3) r = r.concat(poe(melhores(await extra(), k, 7).map(m => ({ ...m, ico: 'alvo', linha: T('Parque, praça ou ponto do mapa', 'Park, square or spot on the map') })))).slice(0, 7);
    return r;
  };
}
const lisboa = l => l.find(m => !m.sp && !m.m && !m.linha && !m.reg);
// voar até o ponto. direto: sem avião no ar, a câmera vai lá e a pessoa decide; cidade de outro mapa abre a página dela
export async function vaiPara(J, m, direto) {
  if (!J.CONT && (m.sp || m.m)) { J.game.save(); location.href = url(`${(m.m || m).r}/${J.life.player ? '?voar=1' : ''}#${m.x},${m.y},1.5,1`); return; }
  if (J.CONT && m.pecas && !m.sp) { J.game.save(); location.href = url(`lisboa/${J.life.player ? '?voar=1' : ''}`); return; }
  if (direto && !J.life.player) return J.voa(m.x, m.y, 2);
  const voa = !!J.life.player, d = { n: m.n, x: m.x, y: m.y, i: m.i !== undefined && !m.sp ? m.i : -1 };
  if (!voa) J.voar();
  J.S.destino = d;
}
export async function chegaJa(J, m) {
  try { await J.vai(m.x, m.y); } catch (e) { return tela.toast(T('Sem internet: não deu para chegar lá agora.', 'No connection: could not get there just now.')); }
  if (J.S.missao) J.S.missao.pulou = true; J.S.destino = null; if (!J.life.player) J.voar();
}
