// A tela do jogo: painel de voo, minimapa, barra de ferramentas, menus, ficha do lugar e avisos.
// O mesmo HTML serve às 16 páginas de cidade; nelas ficam só os textos (o que é, teclas, créditos).
import { ic } from '../inicio/icones.js';
import { T, num, mais, aoMudar, botoes, idioma } from '../inicio/idioma.js';
import { dados, REG, ler, gravar, esc, url } from '../inicio/dados.js';
import { carimbo } from '../inicio/pixel.js';
import { liga as ligaBusca } from '../inicio/busca.js';
import { fmt } from '../game.js';
import { missoes } from '../progresso.js';
import { cfg, guarda, aplica, painel, quieto } from './ajustes.js';
import { fonte, vaiPara } from './lugar.js';
const $ = id => document.getElementById(id), corpo = document.body, TOQUE = matchMedia('(hover: none) and (pointer: coarse)').matches;
let J, D = null, mun = null, pausado = false, aberta = null, volta = null, ficha = null, tCard = 0, tToast = 0, tGanho = 0, tq = 0, tMun = 0;

// ---------------------------------------------------------------- textos em duas línguas
const L = (pt, en) => `<span data-l="${pt}|${en}">${T(pt, en)}</span>`, R = (pt, en) => `data-r="${pt}|${en}" aria-label="${T(pt, en)}"`;
function traduz(r = document) {
  for (const e of r.querySelectorAll('[data-l]')) e.textContent = T(...e.dataset.l.split('|'));
  for (const e of r.querySelectorAll('[data-r]')) e.setAttribute('aria-label', T(...e.dataset.r.split('|')));
  for (const e of r.querySelectorAll('[data-h]')) e.placeholder = T(...e.dataset.h.split('|'));
}
const bt = (a, i, pt, en, k = '') => `<button data-acao="${a}" ${R(pt, en)}${k ? ` data-k="${k}"` : ''}>${ic(i)}${L(pt, en)}</button>`;
const gr = (pt, en, ...b) => `<div class="gr" role="group" ${R(pt, en)}><h3>${L(pt, en)}</h3>${b.join('')}</div>`;

const html = () => `
<div id="rota" class="fixo voo"><span class="de"><small>${L('Você está em', 'You are over')}</small><b id="cid">…</b></span><span class="linha"><i id="av">${ic('aviao', 20)}</i></span><span class="pa"><small><span id="par"></span><span id="cid2"></span><span id="dist"></span></small><b id="prox"></b></span><span class="seta" id="seta">${ic('seta', 20)}</span><button id="p-auto" data-acao="auto" ${R('Ligar o piloto automático', 'Turn on the autopilot')} title="${T('Piloto automático', 'Autopilot')}">${ic('auto', 22)}</button><button id="tira" data-acao="tira" ${R('Cancelar o destino ou sair do roteiro', 'Cancel the destination or leave the route')}>${ic('x', 18)}</button></div>
<div id="nav" class="fixo"><div id="radar"><canvas id="mini" aria-hidden="true"></canvas><b id="r-n" aria-hidden="true">N</b><span id="r-reg"></span><button id="amplia" data-acao="destino" ${R('Abrir o mapa e escolher destino', 'Open the map and choose a destination')}>${ic('mapa', 20)}${L('Mapa', 'Map')}</button><button id="r-fecha" data-acao="radar" ${R('Recolher o minimapa', 'Collapse the minimap')}>${ic('recolhe', 18)}</button></div>
 <dl class="voo"><div><dt>${L('altura', 'height')}</dt><dd id="alt"></dd></div><button id="v-bt" data-acao="vel" ${R('Mudar a velocidade', 'Change speed')}><span class="dt">km/h · <b id="mult"></b></span><span class="dd" id="vel"></span></button><div><dt>${L('peças', 'pieces')}</dt><dd id="n"></dd></div><div><dt>${L('pontos', 'points')}</dt><dd id="pts"></dd></div><div class="tempo"><dt>${L('tempo', 'time')}</dt><dd id="tmp"></dd></div></dl></div>
<button id="abre-radar" class="fixo" data-acao="radar" ${R('Mostrar o minimapa', 'Show the minimap')}>${ic('mapa')}</button>
<div id="cant" class="fixo"><button data-acao="pausa" class="voo" ${R('Pausar', 'Pause')} data-k="${T('Espaço', 'Space')}">${ic('pausa')}</button><button data-acao="pousa" class="voo" ${R('Pousar', 'Land')} data-k="Esc">${ic('pousa')}${L('Pousar', 'Land')}</button><button data-acao="menu" aria-expanded="false" ${R('Menu', 'Menu')}>${ic('menu')}</button></div>
<div id="regua" class="fixo" role="toolbar" ${R('Ferramentas', 'Tools')}>
 ${gr('Mapa', 'Map', bt('destino', 'mapa', 'Escolher destino', 'Choose destination', 'G'), bt('roteiros', 'rota', 'Roteiros', 'Routes', 'O'), bt('busca', 'busca', 'Pesquisar', 'Search', '/'), bt('mais', 'mais', 'Aproximar', 'Zoom in', '+'), bt('menos', 'menos', 'Afastar', 'Zoom out', '−'))}
 ${gr('Visual', 'View', bt('noite', 'lua', 'Dia e noite', 'Day and night', 'N'), bt('maquete', 'maquete', 'Efeito maquete', 'Tilt-shift effect', 'T'), bt('cinema', 'cinema', 'Modo cinema', 'Cinema mode', 'H'), bt('aeronave', 'aviao', 'Trocar aeronave', 'Change aircraft', 'V'), J.precisaCheia ? bt('cheia', 'cheia', 'Tela cheia', 'Full screen', 'F') : '')}
 ${gr('Você', 'You', bt('colecao', 'passa', 'Passaporte', 'Passport', 'C'), bt('ranking', 'trofeu', 'Ranking', 'Ranking'), bt('postal', 'postal', 'Cartão-postal e link', 'Postcard and link', 'I'))}
 ${gr('Jogo', 'Game', bt('ajustes', 'ajuste', 'Ajustes', 'Settings', ','), bt('info', 'info', 'Ajuda e teclas', 'Help and keys', '?'), bt('casa', 'casa', 'Página inicial', 'Home page', 'M'))}
 <button data-acao="barra" id="b-barra" ${R('Recolher ou abrir a barra', 'Collapse or open the toolbar')}>${ic('recolhe')}</button></div>
<div id="hud" class="fixo"></div>
<div id="modes" class="fixo"><button id="btn-fly" class="bt am" data-acao="voar">${ic('aviao')}${L('Voar', 'Fly')} <span id="cnt"></span><kbd>P</kbd></button><button id="btn-rot" class="bt cl" data-acao="roteiros" ${R('Roteiros', 'Routes')}>${ic('rota')}${L('Roteiros', 'Routes')}</button>${J.CITY.eletrico ? `<button id="btn-tram" class="bt cl" data-acao="bonde">${ic('bonde')}${L('Elétrico 28', 'Tram 28')}<kbd>E</kbd></button>` : ''}</div>
<button id="retoma" class="bt am" data-acao="pausa">${ic('segue')}${L('Em pausa. Continuar', 'Paused. Resume')}</button>
<div id="ganho" aria-hidden="true"></div><div id="toast" class="hide" role="status"></div>
<div id="card" class="hide" role="dialog" aria-labelledby="card-t"></div>
<div id="panel" class="folha hide" role="dialog" ${R('Passaporte e ranking', 'Passport and ranking')}></div>
<div id="ajustes" class="folha hide" role="dialog" ${R('Ajustes', 'Settings')}></div>
<div id="destino" class="folha hide" role="dialog" ${R('Escolher destino', 'Choose a destination')}></div>
<div id="postal" class="folha hide" role="dialog" ${R('Cartão-postal', 'Postcard')}></div>
<div id="roteiros" class="folha hide" role="dialog" ${R('Roteiros', 'Routes')}></div>`;

const SOBRE = `<div class="en" lang="en"><p><b>How to play:</b> press Fly and enter the golden ring of each place. You keep the piece, read the story and score points; two pieces in less than a minute give a bonus.</p>
<p><b>On a phone:</b> point the stick where you want to go. The buttons on the other side climb, descend and do stunts. The speed is next to the minimap and everything else is in the menu.</p>
<p><b>The map:</b> drawn in your browser from open data, with real terrain.${' '}`;
const TEC = [['←↑→↓', 'fly or move'], ['P', 'fly and land'], ['Space', 'pause'], ['1 – 5', 'speed (5 is cruise, São Paulo only)'], ['Shift', 'speed up'], ['R L', 'barrel roll and loop'], ['V', 'change aircraft'], ['G /', 'choose a destination, search'], ['O', 'routes'], ['Enter', 'read about the nearest place'], ['Tab', 'next place'], ['N T F', 'night, tilt-shift, full screen'], ['H', 'cinema mode'], ['I', 'postcard; photo in cinema mode'], ['C', 'passport and achievements'], [',', 'settings'], ['B', 'go to the toolbar'], ['M', 'home page'], ['Esc', 'close or land']];

export function monta(j) {
  J = j; J.precisaCheia = !navigator.standalone;
  mais({ titulo: `${J.CITY.nome} in pixel art · Tiny World` }); idioma();
  corpo.insertAdjacentHTML('beforeend', html()); aplica();
  $('top').insertAdjacentHTML('beforeend', `<div id="busca" class="campo">${ic('busca')}<input id="q" type="search" autocomplete="off" spellcheck="false" data-h="Cidade ou lugar|Town or place" ${R('Procurar um lugar', 'Search for a place')}><kbd>/</kbd><ul id="res" class="sug" hidden></ul></div>`);
  $('about').insertAdjacentHTML('beforeend', `${SOBRE}${J.CONT ? 'Heights come from the data for much of the capital; elsewhere they are estimated from the size of each building.' : 'The hills come from the Copernicus terrain model.'}</p><dl class="teclas">${TEC.filter(t => J.CONT || t[0] !== '1 – 5').map(([k, t]) => `<dt>${k.split(' ').map(x => `<kbd>${x}</kbd>`).join('')}</dt><dd>${t}</dd>`).join('')}${J.CONT ? '' : '<dt><kbd>1 – 4</kbd></dt><dd>speed</dd><dt><kbd>E</kbd></dt><dd>ride tram 28</dd>'}</dl></div>`);
  if (T(0, 1)) $('status').textContent = `Loading ${J.CITY.nome}…`;
  traduz(); aoMudar(() => { traduz(); botoes(); if (!J.life) return; mostraHud.u = null; tique(); if (aberta === 'ajustes') montaAjustes(); if (aberta === 'panel') passa?.refaz(); if (aberta === 'destino') abre('destino', true); if (aberta === 'postal' || aberta === 'roteiros') abre(aberta, true); if (RT?.auto()) RT.barra(); if (ficha) mostraFicha(ficha); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-acao]'); if (e.target.closest('[data-fecha]')) return fecha();
    if (b) { faz(b.dataset.acao); if (e.detail) b.blur(); }                 // com o mouse, a barra de espaço continua a ser a pausa
    else if (corpo.classList.contains('menu') && !e.target.closest('#regua')) menu(false);
    if (e.target.id === 'view' && aberta) fecha();
  });
}

// ---------------------------------------------------------------- ações
const VEL = () => [...(J.S.limpo ? [.5] : []), 1, 2, 3, 4, ...(J.CONT ? [10] : [])];      // câmera lenta só no modo cinema
const ACOES = {
  voar: () => J.voar(), bonde: () => J.bonde(), pousa: () => { pausado = false; fechaFicha(); J.pousa(); },
  roteiros: () => abre('roteiros'), auto: () => RT?.trocaComando(), proxima: () => RT?.proxima(), historia: () => ficha ? fechaFicha() : RT?.historia(),
  pausa: () => { if (!J.life.player) return; if (ficha && !RT?.auto()) return fechaFicha(); pausado = !pausado; solta(); },
  vel: () => { const p = J.life.player, v = VEL(); if (p) p.mult = v[(v.indexOf(p.mult || 1) + 1) % v.length]; tique(); },
  noite: () => J.noite(), maquete: () => J.maquete(), aeronave: () => J.aeronave(), cheia: () => J.cheia.alterna(), mais: () => J.zoom(1.6), menos: () => J.zoom(1 / 1.6),
  colecao: () => abrePassa('piloto'), ranking: () => abrePassa('ranking'), postal: () => abrePostal(), cinema: () => cinema(), oculta: () => { J.life.oculto = !J.life.oculto; tique(); }, foto: () => cine?.foto(mun ? mun.n : J.CITY.nome), casa: () => { J.game.save(); location.href = '../'; },
  ajustes: () => abre('ajustes'), info: () => abre('about'), destino: () => abre('destino'), menu: () => menu(), radar: () => guarda('radar', !cfg.radar), barra: () => guarda('barra', !cfg.barra), tira: () => { if (J.S.destino) J.S.destino = null; else RT?.encerra(true); tique(); },
  busca: () => { if (J.S.mode === 'free' && $('top').checkVisibility() && !TOQUE) $('q').focus(); else abre('destino').then(() => $('dq')?.focus()); },
};
export function faz(a) { if (!J.life) return; if (a !== 'menu' && a !== 'mais' && a !== 'menos') menu(false); ACOES[a](); }
const calaToast = () => $('toast').classList.add('hide');
function menu(v = !corpo.classList.contains('menu')) { if (v) calaToast(); corpo.classList.toggle('menu', v); $('cant').querySelector('[data-acao=menu]').setAttribute('aria-expanded', v); solta(); }
const solta = () => J.toque?.comeca();
// devolve true quando a tecla já foi atendida aqui
export function tecla(k) {
  if (J.S.limpo && !aberta) {                     // no modo cinema: h e Esc saem, i tira a foto; o que abre painel sai antes
    if (k === 'h' || k === 'Escape') { cinema(); return true; } if (k === 'i') { faz('foto'); return true; }
    if (['g', '/', ',', '?', 'b', 'c', 'o', 'Enter', 'Tab'].includes(k)) { if (k === 'Tab') return true; cinema(); }
  }
  if (aberta === 'panel' && '1234'.includes(k)) { passa?.aba(['piloto', 'carimbos', 'conquistas', 'ranking'][k - 1]); return true; }
  if (k === 'Escape') { if (esc1()) return true; return false; }
  const a = { ' ': 'pausa', g: 'destino', '/': 'busca', ',': 'ajustes', '?': 'info', h: 'cinema', i: 'postal', o: 'roteiros' }[k];
  if (aberta) { if (k === 'c' && aberta === 'panel' || k === 'g' && aberta === 'destino' || k === ',' && aberta === 'ajustes' || k === '?' && aberta === 'about' || k === 'i' && aberta === 'postal' || k === 'o' && aberta === 'roteiros') fecha(); return k !== 'n' && k !== 't' && k !== 'f' && k !== 'm'; }
  if (a) { if (k === '/') setTimeout(() => faz(a)); else faz(a); return true; }
  if (k === 'b') { if (getComputedStyle($('regua')).display === 'none') menu(true); if (!cfg.barra) guarda('barra', true); $('regua').querySelector('button').focus(); return true; }
  if (ficha && k === 'Enter') { segueLeitura(); return true; }
  return false;
}
function esc1() {
  if (aberta) fecha(); else if (corpo.classList.contains('menu')) menu(false); else if (ficha) segueLeitura(); else if (pausado) pausado = false; else if (RT?.auto()) RT.assume(); else return false;
  return true;
}
export { esc1 as esc };

// ---------------------------------------------------------------- folhas (ajustes, destino, passaporte, ajuda): uma de cada vez
function montaAjustes() { painel($('ajustes'), J, k => { if (k === 'qual' || k === 'calma') J.qualidade(); vestePremios(); tique(); }); botoes(); }
// o passaporte é um módulo à parte, pedido na primeira vez (../passaporte.js)
let passa = null, abaPassa = 'piloto';
const abrePassa = aba => { if (aba) abaPassa = aba; if (aberta === 'panel') return passa?.aba(abaPassa); return abre('panel'); };
async function montaPassa(el) {
  const m = await import('../passaporte.js'), [d] = await Promise.all([dados(), m.estilo()]); passa = m;
  const sai = u => { J.game.save(); location.href = u; };
  m.monta(el, { D: d, jogo: J.game, mapa: J.game.mapa, fecha, mudou: () => { mostraHud.u = null; tique(); }, roteiro: id => faz2(id), premios: vestePremios, lugar: (mapa, i) => { if (mapa === J.game.mapa) abreFicha(J.game.items[i]); else sai(m.endereco(mapa === 'estado' ? d.lug[i].m : d.lx, i)); },
    voar: c => { if (!!c.sp === J.CONT) { fecha(); if (c.sp) vaiPara(J, { n: c.n, x: c.x, y: c.y }); else if (!J.life.player) J.voar(); } else sai(m.endereco(c)); } }, abaPassa);
}
// modo cinema e cartão-postal: módulos à parte, com um estilo só (css/imagem.css)
let cine = null, postal = null, alvoPostal = null, opPostal = null, estilo = null;
const veste = () => estilo ||= new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url('css/imagem.css'); l.onload = () => r(); l.onerror = () => { estilo = null; l.remove(); r(); }; document.head.append(l); });
async function cinema() {
  if (J.S.limpo) { cine.sai(); return tique(); }
  try { [cine] = await Promise.all([import('./cinema.js'), veste()]); } catch (e) { console.error(e); return toast(T('Sem internet: o modo cinema não abriu. Tente de novo.', 'No connection: cinema mode did not open. Try again.')); }
  if (J.S.mode === 'tram') J.pousa(); RT?.saltou(); fecha(); fechaFicha(); menu(false); pausado = false; cine.entra(J); ult['#noite'] = ult['#maquete'] = ult['#pausa'] = undefined; tique();
}
const abrePostal = it => { if (aberta === 'postal') return fecha(); alvoPostal = it; opPostal = null; return abre('postal'); };
export const cartao = op => { alvoPostal = null; opPostal = op; return abre('postal'); };
export async function abre(id, refaz) {
  if (aberta === id && !refaz) return fecha();
  if (!refaz) { if (aberta) { $(aberta).classList.add('hide'); saiu(); } else volta = document.activeElement; menu(false); if (id !== 'panel' && (J.S.mode === 'free' || id === 'postal')) fechaFicha(); }
  aberta = id; solta(); calaToast(); const el = $(id);
  if (id === 'ajustes') montaAjustes();
  if (id === 'panel') try { await montaPassa(el); } catch (e) { console.error(e); aberta = null; return toast(T('Sem internet: o passaporte não abriu. Tente de novo.', 'No connection: the passport did not open. Try again.')); }
  if (id === 'destino') try { (await import('./destino.js')).monta(el, J); } catch (e) { console.error(e); aberta = null; return toast(T('Sem internet: o mapa não abriu. Tente de novo.', 'No connection: the map did not open. Try again.')); }
  if (id === 'postal') try { [postal] = await Promise.all([import('./postal.js'), veste()]); await postal.monta(el, J, alvoPostal, opPostal); } catch (e) { console.error(e); aberta = null; return toast(T('Sem internet: o cartão-postal não abriu. Tente de novo.', 'No connection: the postcard did not open. Try again.')); }
  if (id === 'roteiros') try { await rotas(); await RT.monta(el, J); } catch (e) { console.error(e); aberta = null; return toast(T('Sem internet: os roteiros não abriram. Tente de novo.', 'No connection: the routes did not open. Try again.')); }
  if (aberta !== id) return;
  el.classList.remove('hide'); if (!refaz) { el.scrollTop = 0; el.tabIndex = -1; el.focus({ preventScroll: true }); }
}
const saiu = () => { if (aberta === 'postal') postal?.fim(); if (aberta === 'roteiros') RT?.saiu(); };
export function fecha() { if (!aberta) return; $(aberta).classList.add('hide'); saiu(); aberta = null; if (volta && volta !== corpo && volta.isConnected) volta.focus({ preventScroll: true }); else document.activeElement?.blur(); volta = null; }

// ---------------------------------------------------------------- roteiros, conquistas e prêmios (roteiros.js, ../conquistas.js): também à parte
let RT = null, CQ = null, fila = [], tCq = 0;
const rotas = async () => { RT ||= await import('./roteiros.js'); J.game.aoParar = RT.aoParar; J.assume = () => RT.assume(); return RT; };
export async function roteiro(id, auto) { try { await rotas(); } catch (e) { console.error(e); return toast(T('Sem internet: os roteiros não abriram. Tente de novo.', 'No connection: the routes did not open. Try again.')); } return RT.inicia(J, id, auto); }
const faz2 = id => { fecha(); if (id) roteiro(id, false); else abre('roteiros'); };
export const livre = () => !ficha && !aberta && !J.S.limpo && !corpo.classList.contains('menu');
export const aviso = (t, ms) => J.S.limpo ? cine?.diz(t, ms) : toast(t, ms);
export function lePasseio(it, passo) { clearTimeout(tCard); calaToast(); mostraFicha({ it, passo }); }
const segueLeitura = () => RT?.auto() ? RT.segue() : fechaFicha();
export function naParada(it, tinha, texto) {      // a peça nova abre a ficha por aoPegar; a que já era da pessoa abre aqui
  if (tinha && cfg.fichas === 'completa') { fecha(); clearTimeout(tCard); calaToast(); mostraFicha({ it }); solta(); if (!cfg.pausar) tCard = setTimeout(fechaFicha, 9000); } else if (cfg.fichas !== 'completa') toast(texto, 3500); confere();
}
// pintura e fumaça escolhidas entre as que a pessoa ganhou
export async function vestePremios() {
  const m = missoes(), u = m.usa; if (!u.pintura && !u.fumaca) { J.setPintura(null); J.life.fumaca = null; return; }
  try { const [R, K] = await Promise.all([import('../roteiros.js'), import('../comercial.js')]); await K.pronto; const p = R.emUso(m, 'pintura'), f = R.emUso(m, 'fumaca'); J.setPintura(p === 'classica' ? null : R.PREMIOS.pintura[p]); J.life.fumaca = cfg.efeitos && !quieto() ? R.PREMIOS.fumaca[f].c : null; } catch (e) { /* sem internet: fica a pintura comum */ }
}
// vê se alguma conquista foi cumprida. Avisa quando não há nada por cima do jogo.
async function confere() {
  tCq = performance.now(); try { const [c, d] = await Promise.all([import('../conquistas.js'), dados()]); CQ = c; J.game.save(); d.progresso({ mapa: J.game.mapa, st: { ...J.game.st, found: [...J.game.found] } }); if (J.CONT) d.tem = J.game.found; fila.push(...CQ.registra(d)); } catch (e) { /* tenta na próxima */ }
}
function anuncia() {
  if (!fila.length || !livre() || !$('toast').classList.contains('hide') || RT?.temFim()) return; const l = fila; fila = []; toast('', 7000);
  $('toast').innerHTML = `${ic('trofeu', 20)}<span><b>${T('Conquista', 'Achievement')}: ${esc(l[0].n)}</b>${l.length > 1 ? T(`e mais ${l.length - 1}`, `and ${l.length - 1} more`) : esc(l[0].d)}</span><button>${T('Ver', 'See')}</button>`; $('toast').querySelector('button').onclick = () => { calaToast(); abrePassa('conquistas'); };
}

// ---------------------------------------------------------------- avisos
export function toast(t, ms = 2800) { const e = $('toast'); e.textContent = t; e.classList.remove('hide'); clearTimeout(tToast); tToast = setTimeout(() => e.classList.add('hide'), ms); }
export function falhou() {
  $('status').innerHTML = `${T('O mapa não carregou.', 'The map did not load.')} <button class="bt am">${T('Tentar de novo', 'Try again')}</button>`;
  $('status').querySelector('button').onclick = () => location.reload();
}

// ---------------------------------------------------------------- ficha do lugar
const KF = 'tinyworld.lugares', favs = () => { const f = ler(KF); return Array.isArray(f) ? f : []; }, chave = it => (J.CONT ? 'sp' : 'lx') + it.i;
export const favorito = it => favs().includes(chave(it));
function trocaFav(it) { const f = favs(), k = chave(it), i = f.indexOf(k); i < 0 ? f.push(k) : f.splice(i, 1); gravar(KF, f); return i < 0; }
function regiao(it) {
  const g = J.game; if (!J.CONT) return { onde: T('Lisboa, Portugal', 'Lisbon, Portugal'), reg: T('Lisboa', 'Lisbon'), n: g.found.size, t: g.items.length, mun: 'Lisboa', mo: 'bonde', e: g.found.size === g.items.length ? 'cheio' : g.found.size ? 'parte' : 'nao' };
  if (!D) return null; const m = D.lug[it.i]?.m; if (!m) return null; const ls = D.lug.filter(l => l.m.r === m.r);
  return { onde: `${it.n.includes(m.n) ? m.n : T('Perto de ', 'Near ') + m.n}, São Paulo`, reg: T(REG[m.r][0], REG[m.r][1]), n: ls.filter(l => g.found.has(l.i)).length, t: ls.length, mun: m.n, mo: m.motivo, e: m.pecas.every(i => g.found.has(i)) ? 'cheio' : m.pecas.some(i => g.found.has(i)) ? 'parte' : 'nao' };
}
function mostraFicha(f) {
  ficha = f; const { it, pts, combo } = f, g = J.game, tem = g.found.has(it.i), r = regiao(it), voa = !!J.life.player, c = $('card'), fv = favorito(it), au = voa && !!RT?.auto(), pr = RT?.parada.it === it && (RT.missao() || RT.temFim()) ? RT.parada : null, passo = f.passo || (pr ? `${T('Parada', 'Stop')} ${pr.k} ${T('de', 'of')} ${pr.n} · ${esc(T(...pr.r.n))}` : '');
  c.innerHTML = `<button class="fx" id="card-x" aria-label="${T('Fechar', 'Close')}">${ic('x')}</button>${r ? `<div id="card-c" class="${f.novo ? 'novo' : ''}">${carimbo(r.mun, r.e, '', r.mo)}</div>` : ''}
  <div class="miolo">${passo ? `<p id="card-s">${ic('rota', 18)}${passo}</p>` : ''}<small id="card-m">${r ? esc(r.onde) : J.CONT ? 'São Paulo' : ''}</small><h2 id="card-t">${esc(it.n)}</h2>
  <p id="card-e"><b>${g.um(it)}</b>${f.novo ? `<span class="mais">+${pts} ${T('pontos', 'points')}</span>${combo ? `<span class="seq">${T('Sequência!', 'Streak!')}</span>` : ''}` : tem ? `<span class="ja">${T('Já na coleção', 'In your collection')}</span>` : `<span>${au ? T('Assistir não guarda a peça', 'Watching does not collect it') : T('Voe até o círculo dourado para guardar', 'Fly into its golden ring to collect it')}</span>`}</p>
  <p id="card-p" lang="pt-BR">${esc(it.txt)}</p>${T(0, 1) ? '<p class="nota">The stories are written in Portuguese.</p>' : ''}
  ${r ? `<div class="barra"><i style="width:${r.n / r.t * 100}%"></i></div><small id="card-r">${T(`${num(r.n)} de ${num(r.t)} em ${r.reg}`, `${num(r.n)} of ${num(r.t)} in ${r.reg}`)}</small>` : ''}</div>
  <div class="pe"><button class="bt am" id="card-ok">${ic(voa ? 'segue' : 'aviao', 20)}${au ? T('Seguir o passeio', 'Carry on') : pr?.prox ? T('Próxima parada', 'Next stop') : voa ? T('Continuar o voo', 'Keep flying') : T('Voar até lá', 'Fly there')}</button><button class="so" id="card-f" aria-pressed="${fv}" aria-label="${T('Favoritar este lugar', 'Favourite this place')}">${ic('fav')}</button><button class="so" id="card-l" aria-label="${T('Compartilhar este lugar', 'Share this place')}">${ic('postal')}</button></div>`;
  c.classList.remove('hide'); $('card-x').onclick = segueLeitura; $('card-l').onclick = () => abrePostal(it); $('card-f').onclick = e => { e.currentTarget.setAttribute('aria-pressed', trocaFav(it)); };
  $('card-ok').onclick = () => { if (J.life.player) return segueLeitura(); fechaFicha(); vaiPara(J, { n: it.n, x: it.x, y: it.y, i: it.i }); };
  folga();
}
let dica = null;      // o aviso que a ficha interrompeu volta quando ela fecha
export function fechaFicha() { clearTimeout(tCard); $('card').classList.add('hide'); ficha = null; J.S.folga = null; if (dica && J.life.player) toast(dica, 6000); dica = null; }
// a câmera se desloca para o avião (ou o lugar) ficar no meio da parte da tela que a ficha não cobre
function folga() {
  const r = $('card').getBoundingClientRect(), W = innerWidth, H = innerHeight; if (!r.width) return;
  J.S.folga = r.width > W * .7 ? [0, Math.max(0, H / 2 - (r.top + 120) / 2)] : W < 1100 ? [-r.right / 2, 0] : null;
}
function abreFicha(it) {
  fecha(); clearTimeout(tCard); mostraFicha({ it });
  if (J.S.mode === 'free') J.voa(it.px, it.py, Math.max(J.cam.z, 1.6), 1.1);
}
function aoPegar(it, pts, combo) {
  const e = $('ganho'); e.innerHTML = `<b>+${pts}</b>${combo ? `<span>${T('sequência!', 'streak!')}</span>` : ''}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); clearTimeout(tGanho); tGanho = setTimeout(() => e.classList.remove('on'), 1700);
  if (J.S.destino && J.S.destino.i === it.i) J.S.destino = null;
  if (cfg.fichas === 'completa') { fecha(); const t = $('toast'); if (!t.classList.contains('hide') && !t.querySelector('button')) dica = t.textContent; calaToast(); clearTimeout(tCard); mostraFicha({ it, pts, combo, novo: true }); solta(); if (!cfg.pausar) tCard = setTimeout(fechaFicha, 9000); }
  else if (cfg.fichas === 'compacta') {
    const t = $('toast'); toast('', 6000); t.innerHTML = `${ic('estrela', 20)}<span><b>${esc(it.n)}</b>${J.game.um(it)} · +${pts}</span><button>${T('Ler', 'Read')}</button>`; t.querySelector('button').onclick = () => { t.classList.add('hide'); mostraFicha({ it }); };
  }
  tique(); confere();
}
export const liga = { toast, abreFicha, aoPegar, abrePainel: aba => abrePassa(aba) };

// ---------------------------------------------------------------- painel de voo
export function mudou(k, v) { if (k) guarda(k, v); if (J.life) { if (k === 'efeitos') vestePremios(); tique(); if (aberta === 'ajustes' && k) { const c = $('ajustes').querySelector(`[data-c=${k}]`); if (c) c.checked = v; } } }
export function pronta() {
  J.cheia.ouve(v => { const b = $('regua').querySelector('[data-acao=cheia]'); if (b) b.querySelector('svg').outerHTML = ic(v ? 'encolhe' : 'cheia'); });
  const f = fonte(J); ligaBusca($('q'), $('res'), m => { $('q').value = ''; $('q').blur(); if (m.it) return abreFicha(m.it); vaiPara(J, m, true); }, f);
  vestePremios(); J.qualidade(); addEventListener('resize', () => { if (ficha) folga(); });
  if (J.CONT) dados().then(d => { D = d; D.tem = J.game.found; tMun = 0; if (ficha) mostraFicha(ficha); }).catch(() => {});
}
const ult = {}, poe = (id, v) => { if (ult[id] !== v) { ult[id] = v; $(id).textContent = v; } }, classe = (n, v) => { if (ult['.' + n] !== v) { ult['.' + n] = v; corpo.classList.toggle(n, v); } };
export const km = d => d >= 1e4 ? `${num(Math.round(d / 1000))} km` : d >= 1000 ? `${T((d / 1000).toFixed(1).replace('.', ','), (d / 1000).toFixed(1))} km` : `${Math.round(d / 10) * 10} m`;
// a cada quadro: só decide se o avião espera. Os números mudam dez vezes por segundo.
export function quadro(now) {
  const pl = J.life.player; if (!pl) pausado = false;
  J.life.parado = !!pl && (pausado || !!aberta || !!ficha && cfg.pausar && !pl.auto || TOQUE && corpo.classList.contains('menu'));
  if (now - tq > 100) { tq = now; tique(); }
}
let rumo = null, inicio = 1;
function tique() {
  RT?.tique(); anuncia(); const { S, life, game } = J, pl = life.player, voa = !!pl, mi = S.missao; if (voa && !pl.auto && performance.now() - tCq > 30000) confere();
  classe('voando', voa); classe('pausado', voa && pausado); classe('lendo', voa && !!ficha); classe('no-auto', !!pl?.auto); classe('com-missao', !!mi && !S.destino); classe('com-folha', !!aberta); classe('com-destino', !!S.destino); classe('com-ficha', !!ficha);
  poe('cnt', `${num(game.found.size)}/${num(game.items.length)}`);
  for (const [a, v] of [['noite', S.night], ['maquete', S.tilt], ['oculta', !!life.oculto], ['pausa', pausado]]) if (ult['#' + a] !== v) { ult['#' + a] = v; document.querySelectorAll(`[data-acao=${a}]`).forEach(b => b.setAttribute('aria-pressed', v)); if (a === 'pausa') document.querySelectorAll('#cant [data-acao=pausa] svg, #cine [data-acao=pausa] svg').forEach(e => { e.outerHTML = ic(v ? 'segue' : 'pausa'); }); }
  onde(pl); mostraHud(pl);
  if (!pl || pl.dx === undefined) return;
  const u = S.rastro.at(-1); if (!u || Math.hypot(u[0] - pl.x, u[1] - pl.y) > 150) { S.rastro.push([pl.x, pl.y]); if (S.rastro.length > 300) S.rastro.shift(); }
  poe('alt', Math.round((pl.z - pl.zg) / 5) * 5 + ' m'); poe('vel', num(Math.round(pl.v * 3.6 / 5) * 5)); poe('mult', (pl.mult || 1) + '×'); if (S.limpo) $('c-vel').textContent = String(pl.mult || 1).replace('.', T(',', '.')) + '×'; poe('n', num(game.found.size)); poe('pts', num(game.st.points)); poe('tmp', fmt(game.st.time));
  let near = game.nearest(pl);
  poe('par', mi && !S.destino ? `${T('Parada', 'Stop')} ${mi.itens.indexOf(mi.alvo) + 1} ${T('de', 'of')} ${mi.itens.length} · ` : '');
  if (S.destino && near.d < 160) { toast(T(`Você chegou: ${S.destino.n}`, `You have arrived: ${S.destino.n}`), 3500); S.destino = null; near = game.nearest(pl); }
  if (!near) { poe('prox', T('Coleção completa!', 'Collection complete!')); poe('dist', ''); classe('sem-rumo', true); return; }
  classe('sem-rumo', false);
  if (rumo !== near.it.n) { rumo = near.it.n; inicio = Math.max(near.d, 200); poe('prox', rumo); }
  poe('dist', T('a ', '') + km(near.d) + T('', ' away'));
  const v = near.via, a = (v ? v[0] : near.it.x) - pl.x, b = (v ? v[1] : near.it.y) - pl.y; $('seta').style.transform = `rotate(${Math.round(Math.atan2((a + b) / 2, a - b) * 57.3)}deg)`;
  $('av').style.left = Math.max(4, Math.min(94, (1 - near.d / inicio) * 100)) + '%';
}
// a primeira vez sobre uma cidade. Não passa por cima de outro aviso nem de uma ficha
function novoCarimbo(novo, n) { if (novo) confere(); if (novo && !ficha && !aberta && cfg.fichas !== 'so' && $('toast').classList.contains('hide')) toast(T(`Novo carimbo: ${n}`, `New stamp: ${n}`), 2200); }
// em que município e região estamos (uma vez por segundo)
function onde(pl) {
  if (performance.now() - tMun < 1000) return; tMun = performance.now();
  if (!J.CONT) { if (pl && !pl.auto) novoCarimbo(J.game.passou('Lisboa'), T('Lisboa', 'Lisbon')); poe('cid', T('Lisboa', 'Lisbon')); poe('cid2', T('Lisboa', 'Lisbon') + ' · '); poe('r-reg', ''); return; }
  const [x, y] = pl ? [pl.x, pl.y] : J.centro(); let n = '';
  if (D) { let b = Infinity; for (const m of D.mun) { const d = (m.x - x) ** 2 + (m.y - y) ** 2; if (d < b) { b = d; mun = m; } } n = mun.n; if (pl && !pl.auto && b < 25e6) novoCarimbo(J.game.passou(n), n); poe('r-reg', T(REG[mun.r][0], REG[mun.r][1])); }
  poe('cid', n || 'São Paulo'); poe('cid2', (n || 'São Paulo') + ' · ');
}
// parado no mapa: o lugar que está no meio da tela. No elétrico: para onde ele vai.
function mostraHud(pl) {
  const { S } = J, h = $('hud'); let u = '', x = '';
  if (S.mode === 'tram' && S.follow) {
    const t = S.follow, d = t.dir > 0 ? 'Prazeres' : 'Martim Moniz', p = t.stop > 0; u = 'b' + d + p;
    x = `${ic('bonde')}<span><b>${T('Elétrico 28E', 'Tram 28E')}</b><small>${T('rumo a', 'to')} ${d}${p ? T(' · na parada', ' · at a stop') : ''}</small></span><button data-bonde="1">${T('Próximo', 'Next')}</button><button data-bonde="0">${T('Sair', 'Exit')}</button>`;
  } else if (!pl && !ficha && !aberta) { const n = J.perto(); if (n) { u = 'l' + n.i; x = `<button data-lugar="${n.i}">${ic('alvo', 20)}<b>${esc(n.n)}</b><small>${T('ler a história', 'read the story')}</small></button>`; } }
  if (mostraHud.u === u) return; mostraHud.u = u; h.innerHTML = x; h.classList.toggle('hide', !u);
  h.onclick = e => { const l = e.target.closest('[data-lugar]'), b = e.target.closest('[data-bonde]'); if (l) abreFicha(J.game.items[l.dataset.lugar]); if (b) { if (b.dataset.bonde === '1') S.mode = 'free'; J.bonde(); } };
}
