// O passaporte: quem é o piloto, os carimbos dos municípios, o ranking e a cópia do progresso.
// O mesmo serve ao jogo (folha #panel) e à página inicial (janela). Só é baixado quando alguém o abre.
import { T, num, lang } from './inicio/idioma.js';
import { ic } from './inicio/icones.js';
import { REG, NAVE, esc, norm, nomeDe, url, voar, tempo } from './inicio/dados.js';
import { carimbo, carimboRoteiro, distintivo } from './inicio/pixel.js';
import { conquistas, registra } from './conquistas.js';
import { ROTEIROS, PREMIOS, TIPO, premiosDe, feitas, emUso, tem as ganhou, roteiro } from './roteiros.js';
import { setPintura } from './aircraft.js';
import { moldura } from './jogo/moldura.js';
import './comercial.js';
import { biplano } from './inicio/biplano.js';
import * as P from './progresso.js';
import * as R from './ranking.js';
const LOTE = 48, V = { aba: 'piloto', onde: 'todos', situ: 'todos', q: '', cid: null, mapa: 'estado', quadro: 'geral', n: LOTE }, NM = { estado: 'São Paulo', lisboa: 'Lisboa' };
let el, C, D, obs = null, nomesLx = null, aviso = '';
const $ = s => el.querySelector(s), lxNome = () => T('Lisboa', 'Lisbon'), nmMapa = m => m === 'lisboa' ? lxNome() : NM[m];
const data = d => new Date(d * 864e5).toLocaleDateString(lang === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/ de /g, ' ').replace('.', '');
const km = m => { const k = m / 1000; return k >= 100 ? `${num(Math.round(k))} km` : `${k.toLocaleString(lang === 'en' ? 'en' : 'pt-BR', { maximumFractionDigits: 1 })} km`; };
let css = null;
export const estilo = () => css ||= new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url('css/passaporte.css'); l.onload = l.onerror = r; document.head.append(l); });

// ctx: { D, jogo (o objeto Game, só dentro do jogo), mapa, fecha, lugar(i), voar(cidade), mudou() }
export function monta(caixa, ctx, aba) {
  const outro = el !== caixa; el = caixa; C = ctx; D = ctx.D; if (outro) { V.mapa = ctx.mapa || 'estado'; el.classList.add('pp'); el.addEventListener('click', clica); el.addEventListener('change', muda); el.addEventListener('input', digita); el.addEventListener('keydown', tecla); }
  if (aba) { V.aba = aba; V.cid = null; } aviso = ''; renova(); desenha();
}
export const aba = a => { V.aba = a; V.cid = null; aviso = ''; desenha(); };
export function refaz() { renova(); desenha(); }
const renova = () => { D.progresso(C.jogo ? { mapa: C.jogo.mapa, st: { ...C.jogo.st, found: [...C.jogo.found] } } : undefined); if (C.jogo) D[C.jogo.mapa === 'estado' ? 'tem' : 'temLx'] = C.jogo.found; registra(D); };
const st = m => m === 'estado' ? D.sp : D.lisb;

const ABAS = () => [['piloto', 'passa', T('Piloto', 'Pilot')], ['carimbos', 'estrela', T('Carimbos', 'Stamps')], ['conquistas', 'rosa', T('Conquistas', 'Achievements')], ['ranking', 'trofeu', 'Ranking']];
function desenha() {
  obs?.disconnect(); const f = document.activeElement, era = el.contains(f) && f.dataset.p;
  el.innerHTML = `<header class="pp-cab"><h2>${T('Passaporte', 'Passport')}</h2><nav aria-label="${T('Partes do passaporte', 'Passport sections')}">${ABAS().map(([k, i, n]) => `<button type="button" data-p="aba:${k}" aria-pressed="${V.aba === k}">${ic(i, 20)}${n}</button>`).join('')}</nav><button type="button" class="pp-x" data-p="x" aria-label="${T('Fechar', 'Close')}">${ic('x')}</button></header><div class="pp-corpo">${{ piloto, carimbos, conquistas: premiada, ranking }[V.aba]()}</div>`;
  if (V.aba === 'piloto') { const c = $('canvas').getContext('2d'); pintado(emUso(D.mis, 'pintura'), () => biplano(c, 66, 62, 1, -.3, 2, .02, 0, D.nave)); }
  if (V.aba === 'conquistas') amostras();
  if (V.aba === 'carimbos') depois(); if (V.aba === 'ranking' && V.quadro === 'geral') pede();
  if (era) [...el.querySelectorAll('[data-p]')].find(b => b.dataset.p === era)?.focus({ preventScroll: true });
}
const barra = (n, t) => `<div class="pp-barra" aria-hidden="true"><i style="width:${t ? Math.min(100, n / t * 100) : 0}%"></i></div>`;

// ---- piloto
function ultima() {
  const i = D.sp.found.at(-1), j = D.lisb.found.at(-1), di = D.diario.pecas['sp' + i] || 0, dj = D.diario.pecas['lx' + j] || 0;
  if (j !== undefined && (i === undefined || dj > di || dj === di && C.mapa === 'lisboa')) return lxNome();
  if (i !== undefined) return D.lug[i].m.n; const v = Object.keys(D.diario.cid).at(-1); return v ? v === 'Lisboa' ? lxNome() : v : '';
}
function piloto() {
  const d = D.diario, sem = T('ainda não', 'not yet'), primeira = d.ini ? (d.antes ? T('antes de ', 'before ') : '') + data(d.ini) : D.achadas ? T('antes do diário', 'before the log') : sem;
  const campos = [[T('Aeronave favorita', 'Favourite aircraft'), T(...NAVE[D.nave])], [T('Cidades visitadas', 'Towns visited'), num(D.visitadas.length)], [T('Lugares descobertos', 'Places found'), T(`${num(D.achadas)} de ${num(D.total)}`, `${num(D.achadas)} of ${num(D.total)}`)], [T('Pontos', 'Points'), num(D.pontos)],
    [T('Tempo de voo', 'Flight time'), tempo(D.tempo)], [T('Distância', 'Distance'), km(d.m)], [T('Primeira viagem', 'First trip'), primeira], [T('Último destino', 'Last destination'), esc(ultima() || sem)]];
  const mrz = `P<TINY<WORLD<<${norm(D.piloto || T('NOVO PILOTO', 'NEW PILOT')).toUpperCase().replace(/[^A-Z0-9]/g, '<')}<<<<<<<<<<<<<<<<<<<<<`.slice(0, 36), a = P.temAntes(), g = C.jogo;
  return `<div class="pp-livro"><section class="pp-pag"><div class="pp-id"><canvas width="132" height="132" aria-hidden="true"></canvas><form data-f="nome"><label for="pname">${T('Nome de piloto', 'Pilot name')}</label><input id="pname" maxlength="24" autocomplete="off" value="${esc(D.piloto)}" placeholder="${T('Escolha um apelido', 'Pick a nickname')}"><button type="button" class="pp-b" data-p="nome">${T('Salvar nome', 'Save name')}</button></form></div>
    <dl class="pp-dl">${campos.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${d.antes ? `<p class="mudo">${T(`A distância e as datas contam desde ${data(d.ini)}. As peças de antes continuam todas aqui.`, `Distance and dates count from ${data(d.ini)}. All your earlier pieces are still here.`)}</p>` : ''}<p class="pp-mrz" aria-hidden="true">${esc(mrz)}</p></section>
  <section class="pp-pag"><h3>${T('Por mapa', 'By map')}</h3><ul class="pp-mapas">${['estado', 'lisboa'].map(m => { const s = st(m), t = m === 'estado' ? D.lug.length : D.lisboa; return `<li><b>${nmMapa(m)}</b><span>${T(`${num(s.found.length)} de ${num(t)}`, `${num(s.found.length)} of ${num(t)}`)} · ${num(s.points)} ${T('pontos', 'points')} · ${tempo(s.time)}</span>${barra(s.found.length, t)}</li>`; }).join('')}</ul>
    <h3>${T('Conquistas', 'Achievements')}</h3>${resumo()}
    <h3>${T('Guardar o progresso', 'Keep your progress')}</h3><p>${T('Suas viagens ficam só neste navegador. Baixe uma cópia para não perder nada ou para continuar em outro aparelho.', 'Your trips live only in this browser. Download a copy so you never lose them, or to carry on on another device.')}</p>
    <div class="pp-bts"><button type="button" class="pp-b am" data-p="baixa">${ic('baixa', 20)}${T('Baixar cópia', 'Download a copy')}</button><label class="pp-b" tabindex="0">${ic('abre', 20)}${T('Abrir uma cópia', 'Open a copy')}<input type="file" accept=".json,application/json" data-arq hidden></label>${a ? `<button type="button" class="pp-b" data-p="desfaz">${ic('giro', 20)}${a.motivo === 'nova' ? T('Voltar à coleção anterior', 'Bring back the previous collection') : T('Desfazer a cópia aberta', 'Undo the opened copy')}</button>` : ''}</div>
    <p class="pp-aviso" role="status">${aviso}</p><p class="mudo">${T('Abrir uma cópia junta as duas coleções; nenhuma peça se perde. Se você está no ranking, quem tiver o arquivo pode mexer no seu resultado: guarde-o com você.', 'Opening a copy merges both collections; no piece is lost. If you are in the ranking, whoever has the file can change your result: keep it to yourself.')}</p>
    ${g && g.found.size ? `<button type="button" class="pp-lk" data-p="nova">${T(`Começar uma coleção nova (${nmMapa(g.mapa)})`, `Start a new collection (${nmMapa(g.mapa)})`)}</button>` : ''}</section></div>`;
}

// ---- conquistas, roteiros e a aparência da aeronave
function resumo() {
  const c = conquistas(D), ok = c.filter(x => x.ok), falta = c.filter(x => !x.ok).sort((a, b) => b.tem / b.quer - a.tem / a.quer)[0];
  return `<p>${T(`${ok.length} de ${c.length} cumpridas.`, `${ok.length} of ${c.length} earned.`)}${falta ? ` ${T('Mais perto', 'Closest')}: <b>${falta.n}</b> (${num(Math.floor(falta.tem))}/${num(falta.quer)}).` : ''}</p>${ok.length ? `<ul class="pp-conq">${ok.slice(-4).map(x => `<li>${ic('estrela', 18)}${x.n}</li>`).join('')}</ul>` : ''}<button type="button" class="pp-lk" data-p="aba:conquistas">${T('Ver conquistas e prêmios', 'See achievements and rewards')}</button>`;
}
const pintado = (id, f) => { const antes = setPintura(id === 'classica' ? null : PREMIOS.pintura[id]); f(); setPintura(antes); };
const nomeP = ([t, , p]) => `${T(...TIPO[t])}: ${T(...p.n)}`, falta = p => !p.de ? '' : p.de[0] === 'r' ? `${T('Roteiro', 'Route')} ${T(...roteiro(p.de[1]).n)}` : `${T('Conquista', 'Achievement')} ${conquistas(D).find(c => c.id === p.de[1]).n}`;
function premiada() {
  const c = conquistas(D), M = D.mis;
  const linha = t => `<div class="pp-op" role="group" aria-label="${T(...TIPO[t])}">${Object.entries(PREMIOS[t]).map(([i, p]) => { const s = ganhou(M, p), uso = t !== 'moldura' && emUso(M, t) === i; return `<button type="button" ${t === 'moldura' ? 'class="so-ver"' : `data-p="usa:${t}:${i}" aria-pressed="${uso}"`} ${s && t !== 'moldura' ? '' : 'disabled'}><span class="pp-am" data-am="${t}:${i}"></span><b>${T(...p.n)}</b><small>${uso ? T('em uso', 'in use') : s ? T('é sua', 'yours') : falta(p)}</small>${p.patro ? `<small class="patro"><b>${T('Patrocinado', 'Sponsored')}</b> ${esc(p.patro.nome)}</small>` : ''}</button>`; }).join('')}</div>`;
  return `<h3>${T('Conquistas', 'Achievements')} <small>${c.filter(x => x.ok).length} ${T('de', 'of')} ${c.length}</small></h3><ul class="pp-cqs">${c.map(x => { const pr = premiosDe('c', x.id); return `<li class="${x.ok ? '' : 'nao'}">${distintivo(x.motivo, x.ok)}<div><b>${x.n}</b><p>${x.d}</p>${x.ok ? `<small class="fez">${x.dia ? data(x.dia) : T('cumprida', 'earned')}</small>` : x.quer > 1 ? `${barra(x.tem, x.quer)}<small>${num(Math.floor(x.tem))} ${T('de', 'of')} ${num(x.quer)}</small>` : `<small>${T('ainda falta', 'still to do')}</small>`}${pr.length ? `<small class="da">${pr.map(nomeP).join(', ')}</small>` : ''}</div></li>`; }).join('')}</ul>
  <h3>${T('Carimbos de roteiro', 'Route stamps')} <small>${ROTEIROS.filter(r => M.rot[r.id]?.fim).length} ${T('de', 'of')} ${ROTEIROS.length}</small></h3><ul class="pp-grade pp-rots">${ROTEIROS.map(r => { const e = M.rot[r.id], k = feitas(M, r); return `<li class="${e?.fim ? 'cheio' : 'nao'}"><button type="button" data-p="rot:${r.id}">${carimboRoteiro(T(r.selo, r.n[1]), r.motivo, !!e?.fim)}<b>${T(...r.n)}</b><small>${e?.fim ? data(e.fim) : T(`${k} de ${r.p.length} paradas`, `${k} of ${r.p.length} stops`)}</small></button></li>`; }).join('')}</ul>
  <h3>${T('Pintura da aeronave', 'Aircraft paint')}</h3>${linha('pintura')}<h3>${T('Fumaça', 'Smoke trail')}</h3>${linha('fumaca')}<h3>${T('Molduras do cartão-postal', 'Postcard frames')}</h3>${linha('moldura')}<p class="mudo">${T('As molduras são escolhidas ao fazer um cartão-postal. Tudo aqui se ganha jogando; nada é vendido.', 'Frames are picked when you make a postcard. Everything here is earned by playing; nothing is for sale.')}</p>`;
}
function amostras() {
  for (const s of el.querySelectorAll('[data-am]')) {
    const [t, i] = s.dataset.am.split(':'), p = PREMIOS[t][i], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 96; c.height = 72; g.fillStyle = '#cfe3ee'; g.fillRect(0, 0, 96, 72);
    if (t === 'pintura') pintado(i, () => biplano(g, 48, 34, 1, -.3, 1.4, .02, 0, D.nave)); if (t === 'moldura') { g.fillStyle = '#7fae6d'; g.fillRect(0, 0, 96, 72); g.fillStyle = '#fffdf7'; g.fillRect(0, 50, 96, 22); moldura(g, i, 96, 72, 16); }
    if (t === 'fumaca') { const n = p.c.length, h = n > 1 ? 7 : 12; p.c.forEach((k, j) => { g.fillStyle = k; for (let x = 0; x < 58; x += 4) g.fillRect(x, Math.round(38 + (j - n / 2) * h - (x - 58) * .3), 4, h); }); pintado(emUso(D.mis, 'pintura'), () => biplano(g, 68, 32, 1, -.3, 1, .02, 0, D.nave)); } s.append(c);
  }
}

// ---- carimbos
const SITU = () => [['todos', T('Todos', 'All')], ['cheio', T('Completas', 'Completed')], ['parte', T('Em parte', 'Partly explored')], ['visto', T('Só visitadas', 'Only visited')], ['nao', T('Por visitar', 'Not visited yet')]];
const dito = { nao: () => T('por visitar', 'not visited yet'), visto: () => T('visitada', 'visited'), parte: () => T('explorada em parte', 'partly explored'), cheio: () => T('completa', 'completed') };
const cabe = m => { const [k, v] = V.onde.split(':'); return k === 'todos' || k === 'pais' && (v === 'pt') === !m.sp || k === 'uf' && (v === 'sp') === !!m.sp || k === 'reg' && m.r === v; };
function filtradas() { const q = norm(V.q); return [D.lx, ...D.mun].filter(m => cabe(m) && (!q || m.chave.includes(q) || !m.sp && 'lisbon'.includes(q))); }
const PESO = { cheio: 0, parte: 0, visto: 1, nao: 2 };
function carimbos() {
  if (V.cid) return cidade(V.cid);
  const op = (v, n) => `<option value="${v}"${V.onde === v ? ' selected' : ''}>${n}</option>`, regs = Object.entries(REG).map(([r, n]) => [r, T(n[0], n[1])]).sort((a, b) => a[1].localeCompare(b[1]));
  return `<div class="pp-filtros"><label class="pp-busca">${ic('busca', 20)}<input id="pp-q" type="search" autocomplete="off" spellcheck="false" value="${esc(V.q)}" placeholder="${T('Município', 'Town')}" aria-label="${T('Filtrar por município', 'Filter by town')}"></label>
    <select data-onde aria-label="${T('Filtrar por país, estado ou região', 'Filter by country, state or region')}">${op('todos', T('Todos os lugares', 'Everywhere'))}<optgroup label="${T('País', 'Country')}">${op('pais:br', T('Brasil', 'Brazil'))}${op('pais:pt', 'Portugal')}</optgroup><optgroup label="${T('Estado', 'State')}">${op('uf:sp', 'São Paulo')}${op('uf:lx', T('Lisboa (distrito)', 'Lisbon (district)'))}</optgroup><optgroup label="${T('Região', 'Region')}">${op('reg:lisboa', lxNome())}${regs.map(([r, n]) => op('reg:' + r, n)).join('')}</optgroup></select></div>
    <div class="pp-situ" role="group" aria-label="${T('Situação', 'Status')}">${SITU().map(([k, n]) => `<button type="button" data-p="situ:${k}" aria-pressed="${V.situ === k}">${n} <b data-c="${k}"></b></button>`).join('')}</div>
    <ul class="pp-grade"></ul><p class="mudo pp-nada" hidden></p><button type="button" class="pp-b pp-mais" data-p="mais">${T('Mostrar mais', 'Show more')}</button>`;
}
let atual = [];
function depois() {
  if (V.cid) return; const base = filtradas(), est = new Map(base.map(m => [m, D.estado(m)])); obs?.disconnect();
  for (const b of el.querySelectorAll('[data-c]')) b.textContent = num(b.dataset.c === 'todos' ? base.length : base.filter(m => est.get(m) === b.dataset.c).length);
  atual = base.filter(m => V.situ === 'todos' || est.get(m) === V.situ).map(m => [m, est.get(m), D.dia(m)]).sort((a, b) => PESO[a[1]] - PESO[b[1]] || b[2] - a[2] || a[0].n.localeCompare(b[0].n, 'pt'));
  $('.pp-grade').innerHTML = ''; const n = V.n; V.n = 0; poeMais(n);
  const p = $('.pp-nada'); p.hidden = atual.length > 0; if (!p.hidden) p.textContent = V.q || V.onde !== 'todos' ? T('Nenhum carimbo com esse filtro.', 'No stamps match this filter.') : { cheio: T('Nenhuma cidade completa ainda. Ache todos os lugares de uma cidade para ganhar a estrela.', 'No completed towns yet. Find every place in a town to earn the star.'), parte: T('Nenhuma cidade explorada em parte.', 'No partly explored towns.'), visto: T('Aqui entram as cidades que você sobrevoou sem achar uma peça.', 'Towns you flew over without finding a piece show up here.') }[V.situ] || T('Você já visitou todas!', 'You have visited them all!');
  obs = new IntersectionObserver(v => { if (v[0].isIntersecting && V.n < atual.length) { poeMais(LOTE); obs.unobserve(v[0].target); obs.observe(v[0].target); } }, { root: rolo(), rootMargin: '300px' }); obs.observe($('.pp-mais'));
}
const rolo = () => { let e = $('.pp-corpo'); while (e && e !== document.body) { if (/auto|scroll/.test(getComputedStyle(e).overflowY)) return e; e = e.parentElement; } return null; };
function poeMais(n) {
  const l = atual.slice(V.n, V.n + n); V.n += l.length;
  $('.pp-grade').insertAdjacentHTML('beforeend', l.map(([m, e, d]) => { const a = D.achou(m), t = m.pecas.length; return `<li class="${e}"><button type="button" data-p="cid:${esc(m.n)}">${carimbo(nomeDe(m), e, null, m.motivo)}<b>${esc(nomeDe(m))}</b><small>${e === 'parte' ? T(`${a} de ${t}`, `${a} of ${t}`) : dito[e]()}${d ? ` · ${data(d)}` : ''}</small></button></li>`; }).join(''));
  $('.pp-mais').hidden = V.n >= atual.length;
}
function cidade(n) {
  const m = D.nome(n), e = D.estado(m), a = D.achou(m), t = m.pecas.length, d = D.dia(m), sp = m.sp, tem = sp ? D.tem : D.temLx;
  if (!sp && !nomesLx) import(url('lisboa/lugares.js')).then(o => { nomesLx = o.PLACES.map(p => p[0]); if (V.cid === n && V.aba === 'carimbos') desenha(); }).catch(() => {});
  const l = m.pecas.map(i => [i, sp ? D.lug[i].n : nomesLx?.[i]]).filter(p => p[1]).sort((x, y) => tem.has(y[0]) - tem.has(x[0]));
  return `<button type="button" class="pp-lk pp-volta" data-p="cid:">${ic('volta', 20)}${T('Todos os carimbos', 'All stamps')}</button><div class="pp-cidade"><div class="pp-selo">${carimbo(nomeDe(m), e, `${T('Carimbo de', 'Stamp of')} ${nomeDe(m)}: ${dito[e]()}`, m.motivo)}</div>
    <div><h3>${esc(nomeDe(m))}</h3><p class="mudo">${sp ? `${T(REG[m.r][0], REG[m.r][1])} · São Paulo, ${T('Brasil', 'Brazil')}` : 'Portugal'}</p><p><b>${dito[e]()[0].toUpperCase() + dito[e]().slice(1)}</b>${t ? ` · ${T(`${num(a)} de ${num(t)} ${t === 1 ? 'lugar' : 'lugares'}`, `${num(a)} of ${num(t)} ${t === 1 ? 'place' : 'places'}`)}` : ''}${d ? ` · ${T('primeira visita em', 'first visit on')} ${data(d)}` : ''}</p>${t ? barra(a, t) : ''}
    <button type="button" class="pp-b am" data-p="voa:${esc(m.n)}">${ic('aviao', 20)}${T('Voar para cá', 'Fly here')}</button></div></div>
    ${l.length ? `<ul class="pp-lugs">${l.map(([i, x]) => { const f = tem.has(i); return `<li><button type="button" data-p="lugar:${i}" class="${f ? 'tem' : ''}">${ic(f ? 'estrela' : 'alvo', 20)}<span>${esc(x)}</span><small>${f ? T('na coleção', 'collected') : T('ainda falta', 'still to find')}</small></button></li>`; }).join('')}</ul>` : ''}`;
}

// ---- ranking
function ranking() {
  const ab = (k, v, n, w) => `<button type="button" data-p="${k}:${v}" aria-pressed="${w === v}">${n}</button>`, m = V.mapa, s = st(m), g = R.R[m], n = s.found.length;
  const topo = `<div class="pp-situ"><span role="group" aria-label="${T('Quadro', 'Board')}">${ab('quadro', 'geral', T('Geral', 'Global'), V.quadro)}${ab('quadro', 'aqui', T('Neste navegador', 'In this browser'), V.quadro)}</span><span role="group" aria-label="${T('Mapa', 'Map')}">${ab('mapa', 'estado', 'São Paulo', m)}${ab('mapa', 'lisboa', lxNome(), m)}</span></div>`;
  const eu = (posi, t) => `<div class="pp-eu"><strong>${posi}</strong><div><b>${esc(s.name || D.piloto || T('Novo piloto', 'New pilot'))}</b><span>${num(n)} ${n === 1 ? T('peça', 'piece') : T('peças', 'pieces')} · ${num(s.points)} ${T('pontos', 'points')} · ${tempo(s.time)}</span></div>${t}</div>`;
  if (V.quadro === 'aqui') {
    const l = s.best.map(r => ({ nome: r.name, pecas: r.cards, segundos: r.time, pontos: r.points })), k = l.findIndex(r => r.nome === s.name), sou = r => r.nome === s.name;
    return topo + (l.length ? (k >= 0 ? eu(num(k + 1) + T('º', ''), '') : '') + R.podio(l, sou) + R.lista(l, sou) : `<p class="mudo">${T('Ache uma peça neste mapa para aparecer aqui.', 'Find a piece on this map to show up here.')}</p>${R.podio([])}`) + `<p class="mudo">${T('Os resultados de quem voa neste navegador. Para outra pessoa jogar, troque o nome na aba Piloto e comece uma coleção nova.', 'Results from everyone who flies in this browser. For someone else to play, change the name in the Pilot tab and start a new collection.')}</p>`;
  }
  const erro = g && R.ERROS[g.erro]?.(), total = g?.total ? `<p class="mudo">${T(`${num(g.total)} ${g.total === 1 ? 'piloto' : 'pilotos'} neste mapa.`, `${num(g.total)} ${g.total === 1 ? 'pilot' : 'pilots'} on this map.`)} ${T('Ganha quem junta mais peças; no empate, quem voou menos tempo.', 'Most pieces wins; ties go to whoever flew for less time.')}</p>` : '';
  const meu = s.geral ? eu(g?.posicao && n ? num(g.posicao) + T('º', '') : '–', `<button type="button" class="pp-lk" data-p="sair">${T('Sair do ranking', 'Leave the ranking')}</button>`) + (n ? '' : `<p class="mudo">${T('Ache uma peça para aparecer na lista.', 'Find a piece to show up in the list.')}</p>`)
    : `<div class="pp-eu convite"><div><b>${T('Quer entrar na disputa?', 'Want to join in?')}</b><span>${n ? T('O nome de piloto, as peças, os pontos e o tempo ficam públicos. Use um apelido.', 'Your pilot name, pieces, points and time become public. Use a nickname.') : T('Ache a primeira peça deste mapa e volte aqui para participar.', 'Find your first piece on this map, then come back to join.')}</span></div>${n ? `<button type="button" class="pp-b am" data-p="entrar">${T(`Participar como ${esc(s.name)}`, `Join as ${esc(s.name)}`)}</button>` : ''}</div>`;
  return topo + meu + (erro ? `<p class="aviso">${erro}</p>` : '') + `<div class="pp-rk" aria-live="polite">${R.geral(m)}</div>` + total;
}
async function pede() { const m = V.mapa, antes = JSON.stringify(R.R[m]); await R.busca(m, st(m)); if (V.aba === 'ranking' && V.quadro === 'geral' && V.mapa === m && el.isConnected && JSON.stringify(R.R[m]) !== antes) { renova(); trocaRanking(); } }
function trocaRanking() { const f = document.activeElement, era = el.contains(f) && f.dataset.p; $('.pp-corpo').innerHTML = ranking(); if (era) [...el.querySelectorAll('[data-p]')].find(b => b.dataset.p === era)?.focus({ preventScroll: true }); }

// ---- ações. Quem está com o jogo aberto muda a coleção que ele tem na mão; fora dele, a gravada.
function altera(m, f) {
  const g = C.jogo; if (g && g.mapa === m) { g.st.found = [...g.found]; f(g.st); g.save(); return g.st; }
  const s = P.colecao(m); if (!s) return null; f(s); P.gravar(P.MAPAS[m].chave, s); return s;
}
const ACAO = {
  x: () => C.fecha(), aba: v => { aba(v); topo(); }, situ: v => { V.situ = v; V.n = LOTE; el.querySelectorAll('.pp-situ button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === 'situ:' + v)); depois(); }, mais: () => poeMais(LOTE),
  cid: v => { const antes = V.cid; V.cid = v || null; desenha(); if (v) { topo(); $('.pp-volta').focus({ preventScroll: true }); } else { const b = [...el.querySelectorAll('.pp-grade button')].find(b => b.dataset.p === 'cid:' + antes); b?.focus(); b?.scrollIntoView({ block: 'center' }); } },
  rot: v => { C.roteiro(v); }, usa: v => { const [t, i] = v.split(':'); P.anotaMissoes(m => { m.usa[t] = i; }); renova(); C.premios?.(); desenha(); },
  voa: v => { const m = D.nome(v); C.voar(m.sp ? m : { ...m, lisboa: true }); }, lugar: v => C.lugar(D.nome(V.cid).sp ? 'estado' : 'lisboa', +v),
  mapa: v => { V.mapa = v; desenha(); }, quadro: v => { V.quadro = v; desenha(); }, 'de-novo': () => { R.R[V.mapa] = null; trocaRanking(); pede(); },
  nome: () => {
    const v = $('#pname').value.trim().slice(0, 24); if (!v) return; P.anota({ nome: v });
    for (const m in P.MAPAS) { const s = altera(m, s => { s.name = v; P.recorde(s); }); if (s?.geral) R.envia(m, s, true); } aviso = ''; refaz(); C.mudou(); $('#pname').focus(); const b = $('[data-p=nome]'); b.textContent = T('Nome salvo', 'Name saved');
  },
  entrar: async () => { const m = V.mapa, s = altera(m, s => { s.geral = crypto.randomUUID(); }); renova(); trocaRanking(); if (s) { await R.envia(m, s, true); await pede(); renova(); if (V.aba === 'ranking') trocaRanking(); } },
  sair: async () => { const m = V.mapa; try { await R.sai(m, st(m).geral); altera(m, s => { delete s.geral; }); } catch (e) { R.R[m] = { ...R.R[m], erro: 'saida' }; } renova(); if (V.aba === 'ranking') trocaRanking(); },
  baixa: () => {
    C.jogo?.save(); const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(P.exporta())], { type: 'application/json' })); a.href = u; a.download = `tiny-world-${new Date().toISOString().slice(0, 10)}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4);
    diz(T('Cópia pronta. Ela está na pasta de downloads.', 'Copy ready. Look in your downloads folder.'));
  },
  desfaz: () => { const ok = P.desfaz(); C.jogo?.rele(); refaz(); C.mudou(); diz(ok ? T('Pronto: voltou ao que era.', 'Done: back to how it was.') : T('Não há o que desfazer.', 'There is nothing to undo.')); },
  nova: () => { if (!confirm(T('Começar uma coleção nova? A atual fica guardada e dá para voltar a ela.', 'Start a new collection? The current one is kept and you can bring it back.'))) return; const g = C.jogo; g.save(); if (!P.guardaAntes('nova')) return diz(T('O navegador está sem espaço para guardar a atual. Baixe uma cópia antes.', 'The browser has no room to keep the current one. Download a copy first.')); g.zera(); refaz(); C.mudou(); topo(); },
};
const diz = t => { aviso = t; const e = $('.pp-aviso'); if (e) e.textContent = t; };
const topo = () => { const r = rolo(); if (r) r.scrollTop = 0; };
function clica(e) { const b = e.target.closest('[data-p]'); if (!b || !el.contains(b)) return; const [a, ...v] = b.dataset.p.split(':'); e.stopPropagation(); ACAO[a](v.join(':')); }
function tecla(e) { if (e.key === 'Enter' && e.target.id === 'pname') { e.preventDefault(); ACAO.nome(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('label.pp-b')) { e.preventDefault(); e.target.querySelector('input').click(); } }
let tq = 0;
function digita(e) { if (e.target.id === 'pp-q') { clearTimeout(tq); tq = setTimeout(() => { V.q = e.target.value; V.n = LOTE; if ($('.pp-grade')) depois(); }, 120); } }
async function muda(e) {
  if (e.target.matches('[data-onde]')) { V.onde = e.target.value; V.n = LOTE; return depois(); }
  if (!e.target.matches('[data-arq]') || !e.target.files[0]) return; const f = e.target.files[0]; C.jogo?.save();
  try {
    if (f.size > 3e6) throw new Error('arquivo'); const n = P.importa(await f.text()); C.jogo?.rele(); refaz(); C.mudou();
    diz(n ? T(`Cópia aberta: ${num(n)} ${n === 1 ? 'peça nova' : 'peças novas'}.`, `Copy opened: ${num(n)} new ${n === 1 ? 'piece' : 'pieces'}.`) : T('Cópia aberta. Você já tinha todas as peças dela.', 'Copy opened. You already had every piece in it.'));
  } catch (x) { e.target.value = ''; diz({ novo: T('Esta cópia é de uma versão mais nova do jogo. Recarregue a página e tente de novo.', 'This copy comes from a newer version of the game. Reload the page and try again.'), cheio: T('O navegador está sem espaço. Nada mudou.', 'The browser is out of space. Nothing changed.') }[x.message] || T('Este arquivo não é uma cópia do Tiny World. Nada mudou.', 'This file is not a Tiny World copy. Nothing changed.')); }
}
// voar para uma cidade fora do jogo, ou para o outro mapa
export const endereco = (m, i) => m.sp ? voar(i === undefined ? m : { ...D.lug[i], m }) : url('lisboa/?voar=1');
