// Roteiros no jogo: a folha com a lista, o andamento de um roteiro, a barra do piloto automático e o fim com o prêmio.
// Só é baixado quando alguém abre a lista ou entra por ?roteiro=. As contas ficam em missao.js e piloto.js.
import { T, num } from '../inicio/idioma.js';
import { ic } from '../inicio/icones.js';
import { esc, url } from '../inicio/dados.js';
import { carimboRoteiro } from '../inicio/pixel.js';
import { missoes, anotaMissoes } from '../progresso.js';
import { ROTEIROS, TIPO, premiosDe, feitas, kmTexto, minutos, roteiro } from '../roteiros.js';
import { patrocinio, pronto } from '../comercial.js';
import { cfg } from './ajustes.js';
import * as tela from './tela.js';
import * as M from './missao.js';
let J, el, mi = null, P = null, fim = null, visto = null, ligando = false;
let css = null;
export const estilo = () => css ||= new Promise(r => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url('css/roteiros.css'); l.onload = () => r(); l.onerror = () => { css = null; l.remove(); r(); }; document.head.append(l); });
export const relogio = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
const dura = r => { const m = minutos(r); return m < 60 ? `${m} min` : `${m / 60 | 0} h ${String(m % 60).padStart(2, '0')}`; };
export const parada = { it: null };      // a última parada feita no comando: a ficha do lugar mostra a contagem
export const auto = () => !!P, missao = () => mi, temFim = () => !!fim;

// ---------------------------------------------------------------- começar, parar, trocar de comando
export async function inicia(j, id, ver) {
  J = j; const r = roteiro(id); if (!r) return tela.abre('roteiros');
  if (r.mapa !== J.game.mapa) { J.game.save(); location.href = url(`${r.pasta}/?roteiro=${id}${ver ? '&auto=1' : ''}`); return; }
  if (ligando) return; ligando = true; tela.fecha(); tela.fechaFicha(); encerra(); if (J.S.mode === 'tram') J.pousa();
  try {
    await estilo(); J.S.destino = null; mi = M.comeca(J, id, ver); mi.indo = true; const p = J.life.player;
    if (!p || Math.hypot(p.x - mi.alvo.x, p.y - mi.alvo.y) > 3000) { if (!ver) M.guarda(mi, true); await M.posta(J, mi); }
    if (!mi || !J.life.player) return; if (ver) { await piloto(); mi.indo = false; tela.toast(T('Piloto automático: é só assistir. O comando volta quando você quiser.', 'Autopilot: just sit back. Take the controls whenever you like.'), 4500); } else { mi.indo = false; tela.toast(T(`${r.n[0]}: siga a seta até ${mi.alvo.n}`, `${r.n[1]}: follow the arrow to ${mi.alvo.n}`), 4500); }
  } catch (e) { console.error(e); encerra(); tela.toast(T('Sem internet: o roteiro não abriu. Tente de novo.', 'No connection: the route did not open. Try again.')); } finally { ligando = false; if (mi) mi.indo = false; }
}
async function piloto() {
  const m = await import('./piloto.js'); if (!mi || !J.life.player) return; barra(); J.S.destino = null; const n = mi.itens.length;
  P = m.liga(J, mi, {
    chegou: (it, i) => { if (J.S.limpo) return 14; if (cfg.fichas === 'so') { tela.toast(it.n, 4000); return 12; } tela.lePasseio(it, `${T('Parada', 'Stop')} ${i + 1} ${T('de', 'of')} ${n}`); return Math.max(10, Math.min(45, 7 + (it.txt || '').length / 15)); },
    partiu: () => tela.fechaFicha(), acabou: () => { visto = mi.r; if (!J.S.limpo) tela.abre('roteiros'); else tela.aviso(T('Fim do roteiro', 'End of the route')); },
  });
}
export async function trocaComando() { if (P) return assume(); if (!mi) return tela.abre('roteiros'); M.guarda(mi, true); await piloto(); tela.aviso(T('Piloto automático ligado', 'Autopilot on')); }
// o comando volta para a pessoa e, a partir daqui, tudo conta
export function assume(calado) {
  if (!P) return; const id = mi.id, a = mi.alvo; P.fim(); P = null; mi = M.comeca(J, id); if (mi.falta.includes(a)) mi.alvo = a; M.guarda(mi, true); visto = null;
  if (!calado) tela.aviso(T('Você está no comando. Agora peças e paradas contam.', 'You are flying now. Pieces and stops count from here.'));
}
export function encerra(fala) { if (P) { P.fim(); P = null; } else if (mi) M.guarda(mi); if (mi && fala) { const k = feitas(missoes(), mi.r); tela.toast(T(`Roteiro guardado: ${k} de ${mi.itens.length} paradas`, `Route saved: ${k} of ${mi.itens.length} stops`)); } mi = null; if (J) J.S.missao = null; }
export async function proxima() { if (!P) return; const o = P.proxima(); if (!o) return; const m = mi, p = P; tela.aviso(T(`Indo para ${o.n}`, `Heading to ${o.n}`)); try { await M.posta(J, m); if (P === p) p.retraca(); } catch (e) { tela.aviso(T('Sem internet: não deu para chegar lá agora.', 'No connection: could not get there just now.')); } }
// fechou a história: no passeio, isso quer dizer "pode seguir"
export function segue() { if (P && P.E.fase === 'mostra' && !P.E.fim) P.segue(); else tela.fechaFicha(); }
export function historia() { const it = P ? mi.itens[P.E.i] : mi?.alvo; if (!it) return; if (P) P.espera(25); tela.lePasseio(it, ''); }
export const saltou = () => { if (mi && !P) M.guarda(mi, true); };
// Game.update passou por uma parada, no comando
export function aoParar(it, tinha) {
  const o = M.parou(J, it); Object.assign(parada, { it, k: o.k, n: o.n, r: o.r, prox: o.mi.alvo }); if (o.fim) { fim = o; fim.em = performance.now(); mi = null; } tela.naParada(it, tinha, T(`Parada ${o.k} de ${o.n}: ${it.n}`, `Stop ${o.k} of ${o.n}: ${it.n}`));
}

// ---------------------------------------------------------------- barra do piloto automático
let bar = null;
const bt = (a, i, pt, en, c = '') => `<button type="button" data-acao="${a}" class="${c}" aria-label="${T(pt, en)}" title="${T(pt, en)}">${ic(i)}</button>`;
export function barra() {
  if (!bar) { bar = document.createElement('div'); bar.id = 'passeio'; bar.className = 'fixo'; bar.setAttribute('role', 'toolbar'); document.body.append(bar); } bar.setAttribute('aria-label', T('Piloto automático', 'Autopilot'));
  bar.innerHTML = `<p><b></b><small></small></p><div>${bt('pausa', 'pausa', 'Pausar', 'Pause')}<button type="button" data-acao="vel" class="vel" aria-label="${T('Mudar a velocidade', 'Change speed')}"></button>${bt('proxima', 'proxima', 'Próxima parada', 'Next stop')}${bt('historia', 'livro', 'Ler a história', 'Read the story')}${bt('cinema', 'cinema', 'Modo cinema', 'Cinema mode')}<button type="button" data-acao="auto" class="bt am">${ic('aviao', 20)}${T('Assumir o comando', 'Take the controls')}</button></div>`; uB = '';
}
let uB = '';
export function tique() {
  if (fim && performance.now() - fim.em > 1500 && tela.livre()) return tela.abre('roteiros');
  if (mi && !mi.indo && !J.life.player) return encerra();
  if (P && J.S.destino) return assume(true);
  if (!P || !bar) return; const pl = J.life.player, s = P.resta(), a = `${T('Parada', 'Stop')} ${P.E.i + 1} ${T('de', 'of')} ${mi.itens.length}: ${mi.itens[P.E.i].n}`, b = P.E.fim ? T('fim do roteiro', 'end of the route') : P.E.fase === 'mostra' ? T(`segue em ${s} s`, `moving on in ${s} s`) : `${T('a ', '')}${tela.km(mi.rumo(pl).d)}${T('', ' away')}`, v = String(pl.mult).replace('.', T(',', '.')) + '×', k = a + b + v;
  if (k !== uB) { uB = k; const [x, y] = bar.firstElementChild.children; if (x.textContent !== a) x.textContent = a; y.textContent = b; bar.querySelector('.vel').textContent = v; }
}

// ---------------------------------------------------------------- a folha: lista, fim de roteiro ou fim de passeio
const premio = ([t, i, p], Mi, usar) => `<li><span class="amo ${t}" ${t === 'pintura' ? `style="--a:${p.f};--b:${p.w}"` : t === 'fumaca' ? `style="background:linear-gradient(${p.c.length > 1 ? p.c.map((c, k) => `${c} ${k / p.c.length * 100}% ${(k + 1) / p.c.length * 100}%`).join(',') : `${p.c[0]},${p.c[0]}`})"` : `data-m="${i}"`}></span><span><small>${T(...TIPO[t])}</small><b>${T(...p.n)}</b></span>${usar ? t === 'moldura' ? `<button type="button" class="bt cl" data-r="cartao">${T('Usar no cartão', 'Use on a postcard')}</button>` : `<button type="button" class="bt cl" data-r="usa:${t}:${i}" aria-pressed="${Mi.usa[t] === i}">${Mi.usa[t] === i ? T('Em uso', 'In use') : T('Usar agora', 'Use now')}</button>` : ''}</li>`;
function cartao(r, Mi) {
  const e = Mi.rot[r.id], k = feitas(Mi, r), n = r.p.length, meio = k > 0 && k < n, sel = `<div class="rt-selo">${carimboRoteiro(T(r.selo, r.n[1]), r.motivo, !!e?.fim)}</div>`, prox = r.p.find(q => !e?.p.includes(q[0]));
  return `<li class="rt${mi?.id === r.id ? ' ativa' : ''}"><div class="rt-img"><img src="${url(`img/postal/${r.img}.webp`)}" alt="" loading="lazy" width="640" height="480">${e?.fim ? sel : ''}</div><div class="rt-in"><h3>${esc(T(...r.n))}</h3><p class="rt-sel">${kmTexto(r)} · ${n} ${T('paradas', 'stops')} · ${dura(r)}${r.mapa !== J.game.mapa ? ` · ${r.mapa === 'lisboa' ? T('em Lisboa', 'in Lisbon') : T('em São Paulo', 'in São Paulo')}` : ''}</p><p>${esc(T(...r.d))}</p>
    ${patrocinio(r.id)}<p class="rt-pre">${ic('estrela', 18)}<span>${e?.fim ? T('Prêmio ganho', 'Reward earned') : T('Prêmio', 'Reward')}: ${premiosDe('r', r.id).map(([t, , p]) => `${T(...TIPO[t]).toLowerCase()} ${esc(T(...p.n))}`).join(', ')}</span></p>${r.meta ? `<p class="rt-pre">${ic('relogio', 18)}<span>${T('Contra o relógio', 'Against the clock')}: ${relogio(r.meta)}${e?.rec ? ` · ${T('seu melhor', 'your best')}: ${relogio(e.rec)}` : ''}</span></p>` : ''}
    ${meio ? `<div class="barra"><i style="width:${k / n * 100}%"></i></div><p class="rt-sel">${T(`${k} de ${n} paradas`, `${k} of ${n} stops`)} · ${T('próxima', 'next')}: ${esc(prox?.[1] || '')}</p>` : ''}
    <details><summary>${T('Ver as paradas', 'See the stops')}</summary><ol>${r.p.map(([i, x]) => `<li${e?.p.includes(i) ? ' class="ok"' : ''}>${esc(x)}${e?.p.includes(i) ? `<span class="so-ler"> (${T('feita', 'done')})</span>` : ''}</li>`).join('')}</ol></details>
    <div class="rt-bts"><button type="button" class="bt am" data-r="voa:${r.id}">${ic('aviao', 20)}${meio ? T('Continuar', 'Continue') : k === n && e?.fim ? T('Voar de novo', 'Fly again') : T('Começar', 'Start')}</button><button type="button" class="bt cl" data-r="ve:${r.id}">${ic('auto', 20)}${T('Só assistir', 'Just watch')}</button>${meio ? `<button type="button" class="rt-lk" data-r="zera:${r.id}">${T('Recomeçar do início', 'Start over')}</button>` : ''}</div></div></li>`;
}
export async function monta(caixa, j) {
  J = j; el = caixa; await Promise.all([estilo(), pronto]); const Mi = missoes(), x = `<button class="fx" data-fecha aria-label="${T('Fechar', 'Close')}">${ic('x')}</button>`; el.onclick = clica;
  if (fim) { visto = null; mostrado = fim; fim = null; } else if (!el.dataset.fim) mostrado = null;
  if (mostrado) {
    const o = mostrado, r = o.r, l = premiosDe('r', r.id), bate = r.meta && o.seg <= r.meta && !o.mi.pulou; el.dataset.fim = '1'; el.classList.add('rt-fim');
    el.innerHTML = `${x}<div class="rt-grande">${carimboRoteiro(T(r.selo, r.n[1]), r.motivo, true)}</div><h2>${T('Roteiro concluído!', 'Route complete!')}</h2><p>${esc(T(...r.n))} · ${o.n} ${T('paradas', 'stops')} · ${relogio(o.seg)}</p>${r.meta ? `<p class="rt-rel">${bate ? T(`Você bateu o relógio: ${relogio(r.meta)}!`, `You beat the clock: ${relogio(r.meta)}!`) : o.mi.pulou ? T('Para valer contra o relógio, voe do início ao fim no comando.', 'To beat the clock, fly from start to finish yourself.') : T(`Contra o relógio: tente em menos de ${relogio(r.meta)}.`, `Against the clock: try for under ${relogio(r.meta)}.`)}${o.recorde ? ` ${T('Seu novo recorde.', 'A new personal best.')}` : ''}</p>` : ''}
      <h3>${o.novo ? T('Você ganhou', 'You earned') : T('Seu prêmio', 'Your reward')}</h3><ul class="rt-pr">${l.map(p => premio(p, Mi, true)).join('')}</ul><div class="rt-bts"><button type="button" class="bt am" data-r="cartao">${ic('postal', 20)}${T('Fazer um cartão-postal', 'Make a postcard')}</button><button type="button" class="bt cl" data-r="lista">${T('Outros roteiros', 'More routes')}</button></div>`; pinta(); return;
  }
  delete el.dataset.fim; el.classList.remove('rt-fim'); const ord = [...ROTEIROS].sort((a, b) => (b.mapa === J.game.mapa) - (a.mapa === J.game.mapa)), nf = ROTEIROS.filter(r => Mi.rot[r.id]?.fim).length;
  el.innerHTML = `${x}<h2>${T('Roteiros', 'Routes')}</h2>${visto ? `<div class="rt-visto"><p><b>${T('Fim do passeio', 'End of the tour')}: ${esc(T(...visto.n))}.</b> ${T('Assistir não conta para a coleção. Para ganhar o carimbo e o prêmio, voe você.', 'Watching does not count towards your collection. To earn the stamp and the reward, fly it yourself.')}</p><button type="button" class="bt am" data-r="voa:${visto.id}">${ic('aviao', 20)}${T('Voar este roteiro', 'Fly this route')}</button></div>` : `<p>${T('Siga as paradas no comando do avião e ganhe um carimbo especial e um prêmio, ou só assista no piloto automático.', 'Fly through the stops yourself to earn a special stamp and a reward, or just watch on autopilot.')} ${nf ? `<b>${T(`${num(nf)} de ${ROTEIROS.length} concluídos.`, `${num(nf)} of ${ROTEIROS.length} completed.`)}</b>` : ''}</p>`}<ul class="rts">${ord.map(r => cartao(r, Mi)).join('')}</ul>`;
}
let mostrado = null;
const pinta = () => import('./moldura.js').then(m => el.querySelectorAll('.amo[data-m]').forEach(s => { const c = document.createElement('canvas'); c.width = c.height = 48; m.moldura(c.getContext('2d'), s.dataset.m, 48, 48, 16); s.replaceChildren(c); })).catch(() => {});
// a folha fechou: o aviso de fim já foi visto
export function saiu() { if (el) delete el.dataset.fim; if (visto && P?.E.fim) { encerra(); } visto = null; mostrado = null; }
function clica(e) {
  const b = e.target.closest('[data-r]'); if (!b) return; const [a, x, y] = b.dataset.r.split(':');
  if (a === 'voa') inicia(J, x, false); if (a === 've') inicia(J, x, true); if (a === 'zera') { if (mi?.id === x) encerra(); M.zera(x); inicia(J, x, false); } if (a === 'lista') { delete el.dataset.fim; mostrado = null; monta(el, J).then(() => { el.scrollTop = 0; }); }
  if (a === 'usa') { anotaMissoes(m => { m.usa[x] = y; }); tela.vestePremios(); el.querySelectorAll('[data-r^=usa]').forEach(k => { const s = k === b; k.setAttribute('aria-pressed', s); k.textContent = s ? T('Em uso', 'In use') : T('Usar agora', 'Use now'); }); }
  if (a === 'cartao') { const r = mostrado?.r, m = r && premiosDe('r', r.id).find(p => p[0] === 'moldura'); tela.cartao(r && { rot: r.id, msg: T(`Completei o roteiro ${r.n[0]} no Tiny World!`, `I completed the ${r.n[1]} route in Tiny World!`), moldura: m?.[1] }); }
}
