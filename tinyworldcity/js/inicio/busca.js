// Busca com sugestões: setas, Enter, Esc e buscas recentes. liga(input, lista, aoEscolher, extra)
// extra: função que recebe o texto e devolve (ou promete) mais itens { n, linha, ico }; o jogo a usa para os nomes de cada mapa
import { dados, procura, nomes, lugares, nomeDe, esc, ler, gravar } from './dados.js';
import { T } from './idioma.js';
import { ic } from './icones.js';
const K = 'tinyworld.buscas', rec = () => { const r = ler(K); return Array.isArray(r) ? r : []; };
const TIPO = () => [T('Bairro', 'Neighbourhood'), T('Distrito ou povoado', 'District or village'), T('Estação ou parada', 'Station or stop'), T('Aeroporto', 'Airport'), T('Museu', 'Museum'), T('Ponto turístico', 'Sight')];
const linha = m => m.linha ? m.linha : m.reg ? `${T('Região', 'Region')} · São Paulo, ${T('Brasil', 'Brazil')}` : m.t !== undefined ? `${TIPO()[m.t]} · ${T('perto de', 'near')} ${m.m.n}, São Paulo` : m.m ? `${T('Lugar do jogo', 'Place in the game')} · ${T('perto de', 'near')} ${m.m.n}, São Paulo` : m.sp ? `${T('Cidade', 'Town')} · São Paulo, ${T('Brasil', 'Brazil')} · ${lugares(m.pecas.length)}` : `${T('Cidade', 'City')} · Portugal · ${lugares(m.pecas.length)}`;
export function liga(inp, ul, escolhe, extra) {
  let itens = [], at = -1, vez = 0; const id = ul.id;
  for (const [a, v] of [['role', 'combobox'], ['aria-controls', id], ['aria-expanded', 'false'], ['aria-autocomplete', 'list']]) inp.setAttribute(a, v); ul.setAttribute('role', 'listbox');
  const fecha = () => { vez++; ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); at = -1; };
  const aviso = t => `<li class="tit" role="presentation">${t}</li>`;
  const mostra = async () => {
    const v = ++vez; let D; try { D = await dados(); } catch (e) { ul.innerHTML = aviso(T('A lista de cidades não carregou. Confira a internet e tente de novo.', 'The town list did not load. Check your connection and try again.')); ul.hidden = false; return; }
    if (v !== vez) return; const q = inp.value.trim(), curto = q.length < 2;
    const poe = (l, espera) => {
      itens = l; at = -1; inp.removeAttribute('aria-activedescendant'); if (!l.length && curto) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
      ul.innerHTML = l.length ? (curto ? aviso(T('Buscas recentes', 'Recent searches')) : '') + l.map((m, i) => `<li role="option" id="${id}${i}" data-i="${i}" aria-selected="false">${ic(m.ico ? m.ico : m.reg ? 'mapa' : m.m ? m.t === undefined ? 'estrela' : 'alvo' : 'aviao', 20)}<span><b>${esc(m.reg || m.linha ? m.n : nomeDe(m))}</b><small>${esc(linha(m))}</small></span></li>`).join('')
        : aviso(espera ? T('Procurando também em bairros e pontos turísticos…', 'Searching neighbourhoods and sights too…') : T('Nada com esse nome. Confira a grafia ou tente a cidade vizinha. Por enquanto há Lisboa e São Paulo.', 'Nothing by that name. Check the spelling or try a nearby town. For now there is Lisbon and São Paulo state.'));
      ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
    };
    if (curto) return poe(rec().map(n => D.nome(n)).filter(Boolean).slice(0, 4));
    if (extra) { const l = procura(D, q); poe(l, true); const e = await extra(q, l); if (v === vez && at < 0) poe(e); return; }
    const l = procura(D, q); poe(l, true);
    if (q.length > 2 && l.length < 7) { const m = await nomes(); if (v === vez && at < 0) poe(procura(D, q, m)); } else if (!l.length) poe(l);
  };
  const pega = i => { const m = itens[i]; if (!m) return; inp.value = m.reg || m.linha ? m.n : nomeDe(m); const c = (m.m || m).n; if (!m.reg && !m.linha) gravar(K, [c, ...rec().filter(n => n !== c)].slice(0, 5)); fecha(); escolhe(m, true); };
  inp.addEventListener('input', mostra); inp.addEventListener('focus', mostra); inp.addEventListener('blur', () => setTimeout(fecha, 150));
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!ul.hidden) e.preventDefault(); return fecha(); }
    if (e.key === 'Enter' && !ul.hidden && itens.length) { e.preventDefault(); return pega(Math.max(0, at)); }
    if (!/^Arrow(Up|Down)$/.test(e.key) || ul.hidden || !itens.length) return; e.preventDefault();
    at = at < 0 && e.key === 'ArrowUp' ? itens.length - 1 : (at + (e.key === 'ArrowDown' ? 1 : -1) + itens.length) % itens.length;
    ul.querySelectorAll('[role=option]').forEach((l, i) => { l.setAttribute('aria-selected', i === at); if (i === at) l.scrollIntoView({ block: 'nearest' }); }); inp.setAttribute('aria-activedescendant', id + at);
  });
  ul.addEventListener('pointerdown', e => { if (e.target.closest('[data-i]')) e.preventDefault(); }); ul.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) pega(+l.dataset.i); });
  return { atual: async () => { const D = await dados(); return procura(D, inp.value, [], 1)[0] || procura(D, inp.value, await nomes(), 1)[0]; } };
}
