// Ranking geral (publico/servidor/ranking.js) e ranking deste navegador: pedidos ao servidor e desenho do pódio.
import { T, num } from './inicio/idioma.js';
import { esc, url, tempo } from './inicio/dados.js';
import { medalha } from './inicio/pixel.js';
const API = url('api/ranking'), LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
export const ROBO = /Headless/.test(navigator.userAgent) && !LOCAL;      // os testes automáticos não entram no ranking de verdade
// o que já veio do servidor, por mapa: { top, total, eu, posicao, erro, em }. Vale um minuto, o mesmo tempo que o servidor guarda a lista.
export const R = { estado: null, lisboa: null }; const VALE = 6e4, enviado = {};
async function api(metodo, mapa, corpo, novo) {
  const r = await fetch(API + (corpo ? '' : '?mapa=' + mapa), { method: metodo, body: corpo && JSON.stringify(corpo), keepalive: !!corpo, cache: novo ? 'reload' : 'default' }), o = await r.json().catch(() => ({ erro: 'servidor' }));
  if (!r.ok) throw new Error(o.erro); return o;
}
const poe = (m, o) => { R[m] = { ...o, em: Date.now() }; return R[m]; };
const marca = st => [st.found.length, st.name, st.geral].join('|');
// manda o resultado só quando mudou; `forca` é o pedido da pessoa (Participar, trocar o nome)
export async function envia(mapa, st, forca) {
  if (!st || !st.geral || !st.found.length || ROBO) return; const k = marca(st), u = enviado[mapa];
  if (!forca && u && (u.k === k || Date.now() - u.em < VALE)) return;
  const n = st.found.length, s = Math.max(Math.round(st.time), n * 2), antes = u; enviado[mapa] = { k, em: Date.now() };
  try { poe(mapa, await api('POST', mapa, { mapa, id: st.geral, nome: st.name, pecas: n, segundos: s, pontos: st.points })); } catch (e) { enviado[mapa] = antes; R[mapa] = { ...R[mapa], erro: e.message }; }
}
export async function busca(mapa, st) {
  const g = R[mapa]; if (st?.geral && st.found.length && enviado[mapa]?.k !== marca(st) && !ROBO) { await envia(mapa, st, true); if (R[mapa]?.top) return; }
  if (R[mapa]?.top && !R[mapa].erro && Date.now() - g.em < VALE) return;
  try { const o = await api('GET', mapa); poe(mapa, { eu: g?.eu, posicao: g?.posicao, ...o, erro: ERROS[R[mapa]?.erro] && R[mapa].erro }); } catch (e) { R[mapa] = { ...g, erro: g?.top ? undefined : 'rede' }; }
}
export async function sai(mapa, id) { await api('DELETE', mapa, { mapa, id }); delete enviado[mapa]; R[mapa] = null; try { poe(mapa, await api('GET', mapa, null, true)); } catch (e) { /* a lista vem na próxima vez */ } }
export const ERROS = { saida: () => T('Não deu para sair agora. Tente de novo daqui a pouco.', 'Could not leave just now. Try again in a moment.'), nome: () => T('Esse nome não é aceito no ranking. Escolha outro e salve.', 'That name is not allowed in the ranking. Pick another and save it.'), devagar: () => T('Muitos envios seguidos. Espere um minuto.', 'Too many attempts in a row. Wait a minute.'), resultado: () => T('O servidor não aceitou este resultado.', 'The server did not accept this result.') };

// ---- desenho. l: [{ nome, pecas, segundos, pontos }] em ordem; eu(linha) diz se é a pessoa
const tag = () => `<em>${T('você', 'you')}</em>`, pc = n => `${num(n)} ${n === 1 ? T('peça', 'piece') : T('peças', 'pieces')}`;
export const podio = (l, eu = () => false) => `<ol class="podio">${[0, 1, 2].map(k => { const r = l[k], m = r && eu(r); return `<li class="l${k + 1}${m ? ' sou' : ''}${r ? '' : ' vago'}">${medalha(k + 1)}<b>${r ? esc(r.nome) : T('Lugar livre', 'Open spot')}</b>${m ? tag() : ''}${r ? `<span>${pc(+r.pecas)}</span><small><span>${num(+r.pontos)} ${T('pontos', 'points')}</span> <span>${tempo(+r.segundos)}</span></small>` : ''}<i aria-hidden="true">${k + 1}</i></li>`; }).join('')}</ol>`;
const linha = (r, k, m) => `<tr${m ? ' class="sou"' : ''}><td>${num(k)}</td><td>${esc(r.nome)}${m ? tag() : ''}</td><td>${num(+r.pecas)}</td><td>${num(+r.pontos)}</td><td>${tempo(+r.segundos)}</td></tr>`;
export function lista(l, eu = () => false, max = 50, fim = '') {
  const r = l.slice(3, max); if (!r.length && !fim) return '';
  return `<table class="rk-l"><thead><tr><th>#</th><th>${T('Piloto', 'Pilot')}</th><th>${T('Peças', 'Pieces')}</th><th>${T('Pontos', 'Points')}</th><th>${T('Tempo', 'Time')}</th></tr></thead><tbody>${r.map((x, i) => linha(x, i + 4, eu(x))).join('')}${fim}</tbody></table>`;
}
export function geral(mapa, max = 50) {
  const g = R[mapa], e = g?.eu, igual = r => !!e && r?.nome === e.nome && +r.pecas === e.pecas && +r.segundos === e.segundos, minha = igual(g?.top?.[g.posicao - 1]) ? g.top[g.posicao - 1] : g?.top?.find(igual), eu = r => r === minha;   // nomes iguais: só uma linha é a da pessoa
  if (!g) return `<p class="mudo">${T('Buscando os pilotos…', 'Loading pilots…')}</p>`;
  if (!g.top) return `<p class="aviso">${T('O ranking geral não abriu. Verifique a internet e tente de novo.', 'The global ranking did not open. Check your connection and try again.')} <button type="button" class="liga" data-p="de-novo">${T('Tentar de novo', 'Try again')}</button></p>`;
  const fora = e && g.posicao > Math.min(max, g.top.length);
  return (g.top.length ? '' : `<p class="mudo">${T('Ninguém ainda. A primeira posição está livre.', 'Nobody yet. First place is up for grabs.')}</p>`) + podio(g.top, eu) + lista(g.top, eu, max, fora ? `<tr class="pula" aria-hidden="true"><td colspan="5">···</td></tr>${linha(e, g.posicao, true)}` : '');
}
