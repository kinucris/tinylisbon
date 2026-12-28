// Escolher destino: o mapa do estado inteiro (ou Lisboa inteira), a busca, os lugares perto e os favoritos.
import { ic } from '../inicio/icones.js';
import { T } from '../inicio/idioma.js';
import { dados, esc, nomeDe } from '../inicio/dados.js';
import { liga } from '../inicio/busca.js';
import { fonte, vaiPara, chegaJa } from './lugar.js';
import { fecha, km, favorito } from './tela.js';
let mapa = null, cv = null;
export function monta(el, J) {
  const g = J.game, pl = J.life.player, [x, y] = pl ? [pl.x, pl.y] : J.centro(), q = id => el.querySelector('#' + id);
  const item = it => `<li><button data-i="${it.i}">${ic(g.found.has(it.i) ? 'passa' : 'estrela', 18)}<span>${esc(it.n)}</span><small>${km(Math.hypot(it.px - x, it.py - y))}</small></button></li>`, dist = it => (it.px - x) ** 2 + (it.py - y) ** 2;
  const perto = g.items.filter(i => !g.found.has(i.i)).sort((a, b) => dist(a) - dist(b)).slice(0, 6), fv = g.items.filter(favorito);
  el.innerHTML = `<button class="fx" data-fecha aria-label="${T('Fechar', 'Close')}">${ic('x')}</button><h2>${T('Para onde vamos?', 'Where to?')}</h2>
  <div class="campo">${ic('busca')}<input id="dq" type="search" autocomplete="off" spellcheck="false" placeholder="${T('Cidade, bairro ou lugar', 'Town, neighbourhood or place')}" aria-label="${T('Cidade, bairro ou lugar', 'Town, neighbourhood or place')}"><ul id="dres" class="sug" hidden></ul></div>
  <div id="dmapa" data-livre></div><div id="desc" hidden></div>
  ${perto.length ? `<h3>${T('Mais perto daqui', 'Closest to you')}</h3><ul class="lugs">${perto.map(item).join('')}</ul>` : ''}${fv.length ? `<h3>${T('Favoritos', 'Favourites')}</h3><ul class="lugs">${fv.map(item).join('')}</ul>` : ''}`;
  const mostra = m => {
    const c = q('desc'), d = m.x === undefined ? '' : km(Math.hypot(m.x - x, m.y - y)), fora = J.CONT ? m.pecas && !m.sp : m.sp || m.m;
    c.hidden = false; c.innerHTML = `<div><b>${esc(m.linha || m.reg ? m.n : nomeDe(m))}</b><small>${fora ? T('Fica em outro mapa', 'It is on another map') : d}</small></div><span>${fora ? '' : `<button class="bt cl" id="d-voa">${T('Ir voando', 'Fly there')}</button>`}<button class="bt am" id="d-ja">${fora ? T('Abrir o mapa', 'Open that map') : T('Chegar já', 'Arrive now')}</button></span>`;
    q('d-ja').onclick = () => { fecha(); fora ? vaiPara(J, m) : chegaJa(J, m); }; if (!fora) q('d-voa').onclick = () => { fecha(); vaiPara(J, { n: m.n, x: m.x, y: m.y, i: m.it ? m.it.i : m.m && m.t === undefined && !m.linha ? m.i : -1 }); };
    c.scrollIntoView({ block: 'nearest' }); q('d-ja').focus({ preventScroll: true });
  };
  el.onclick = e => { const b = e.target.closest('.lugs [data-i]'); if (b) { const it = g.items[b.dataset.i]; marca(it.px, it.py); mostra({ n: it.n, x: it.px, y: it.py, it, linha: 1 }); } };
  let marca = () => {};
  liga(q('dq'), q('dres'), m => { if (m.sp) mapa?.escolhe(m); else marca(m.x, m.y); mostra(m); }, fonte(J));
  if (!J.CONT) { marca = lisboa(q('dmapa'), J, [x, y], !!pl, mostra); return; }
  marca = (a, b) => { if (mapa && a !== undefined) { mapa.escolhe(null); mapa.foca({ x: a, y: b }, 5); } };
  Promise.all([dados(), import('../inicio/mapa.js')]).then(([D, { Mapa }]) => {
    if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('role', 'application'); }
    cv.setAttribute('aria-label', T('Mapa de São Paulo: toque em uma cidade', 'Map of São Paulo: tap a town')); q('dmapa').append(cv);
    D.tem = g.found; const pos = () => { const p = J.life.player; if (!p) return null; const dx = p.dx ?? .7, dy = p.dy ?? -.7; return [p.x, p.y, dx, dy]; };
    if (!mapa) { mapa = new Mapa(cv, D, { pad: [14, 14, 14, 14], roda: true }); }
    mapa.aoEscolher = m => { mapa.escolhe(m, false); mostra(m); }; mapa.aqui = pos; mapa.aviao = { x, y }; mapa.rota = null; mapa.sel = null; mapa.mede(); mapa.tudo(true); mapa.foca({ x, y }, 2.2);
  }).catch(() => { q('dmapa').innerHTML = `<p class="mut">${T('O mapa não abriu. A busca e a lista abaixo continuam valendo.', 'The map did not open. The search and the list below still work.')}</p>`; });
}
// Lisboa cabe inteira: o mesmo desenho do minimapa, com um botão em cada lugar
function lisboa(caixa, J, [x, y], voa, mostra) {
  const b = J.base(1400), g = J.game, p = (a, c) => { const [X, Y] = J.W2I(a, c); return `left:${((X - b.x) * b.m / b.w * 100).toFixed(2)}%;top:${((Y - b.y) * b.m / b.h * 100).toFixed(2)}%`; };
  caixa.classList.add('lx'); const m = document.createElement('div'); m.className = 'todo'; m.style.aspectRatio = `${b.w}/${b.h}`; m.append(b.base);
  m.insertAdjacentHTML('beforeend', g.items.map(i => `<button data-p="${i.i}" class="${g.found.has(i.i) ? 'tem' : ''}" style="${p(i.px, i.py)}" aria-label="${esc(i.n)}" title="${esc(i.n)}"></button>`).join('') + `<i class="eu" style="${p(x, y)}"></i><i class="al" hidden></i>`);
  caixa.append(m); const al = m.querySelector('.al'), centra = () => { const e = m.querySelector('.eu'); caixa.scrollLeft = e.offsetLeft - caixa.clientWidth / 2; caixa.scrollTop = e.offsetTop - caixa.clientHeight / 2; }; requestAnimationFrame(centra);
  m.onclick = e => { const k = e.target.closest('[data-p]'); if (!k) return; const i = g.items[k.dataset.p]; marca(i.px, i.py); mostra({ n: i.n, x: i.px, y: i.py, it: i, linha: 1 }); };
  const marca = (a, c) => { al.hidden = false; al.style.cssText = p(a, c); };
  return marca;
}
