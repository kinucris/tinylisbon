// Áreas para parceiros. TUDO DESLIGADO: com as listas vazias, nada aparece no site nem no jogo.
// Ligar um item é decisão do Elvis (docs/redesign/ETAPA-7.md). Aqui não há pagamento nem cobrança: só o que é mostrado.
// Todo item leva a palavra "Patrocinado" ou "Parceiro" e ligação com rel="sponsored". Nada disto entra no voo nem nas fichas de coleta.
import { T } from './inicio/idioma.js';
import { esc } from './inicio/dados.js';
import { PREMIOS, roteiro } from './roteiros.js';
import { local } from './anuncio.js';
export const COMERCIAL = {
  // estabelecimentos: { nome, texto: [pt, en], cidade, url, desde: '2027-01-01', ate: '2027-12-31' }
  parceiros: [],
  // roteiros patrocinados: { roteiro: 'santos', nome, url, desde, ate }   (o roteiro, o prêmio e as paradas não mudam)
  roteiros: [],
  // pinturas especiais, grátis para todos: { id: 'marca-x', n: [pt, en], f: '#rrggbb', w: '#rrggbb', nome, url, desde, ate }
  pinturas: [],
  // apoio voluntário: { url }   (abre a página do serviço escolhido; nada é cobrado aqui)
  apoio: null,
  // "Para empresas e instituições": { url } com o endereço de contato
  empresas: null,
};
const dia = () => new Date().toLocaleDateString('sv'), site = u => { try { return new URL(u).protocol === 'https:'; } catch (e) { return false; } };
// só passa o que está completo e dentro do prazo
const vale = p => !!p && site(p.url) && !!p.nome && (!p.desde || p.desde <= dia()) && (!p.ate || p.ate >= dia());
const cor = c => /^#[0-9a-f]{6}$/i.test(c);
export function limpa(c) {
  return {
    parceiros: (c.parceiros || []).filter(p => vale(p) && p.texto?.length === 2).slice(0, 6), roteiros: (c.roteiros || []).filter(p => vale(p) && roteiro(p.roteiro)),
    pinturas: (c.pinturas || []).filter(p => vale(p) && /^marca-[a-z0-9-]+$/.test(p.id) && p.n?.length === 2 && cor(p.f) && cor(p.w)).slice(0, 4),
    apoio: site(c.apoio?.url) ? c.apoio : null, empresas: site(c.empresas?.url) ? c.empresas : null,
  };
}
let C = null;
function usa(c) { C = limpa(c); for (const p of C.pinturas) PREMIOS.pintura[p.id] = { n: p.n, f: p.f, w: p.w, patro: p }; return C; }
usa(COMERCIAL);
// ?comercial=exemplo mostra as áreas com nomes inventados, só no computador de casa e na rede local
export const pronto = local() && /[?&]comercial=exemplo\b/.test(location.search) ? import('./comercial-exemplo.js').then(m => usa(m.EXEMPLO)).catch(() => C) : Promise.resolve(C);
export const comercial = () => C;

const liga = (u, t, c = '') => `<a ${c ? `class="${c}" ` : ''}href="${esc(u)}" target="_blank" rel="sponsored noopener">${t}</a>`;
export const patrocinio = id => { const p = C.roteiros.find(r => r.roteiro === id); return p ? `<p class="patro"><b>${T('Patrocinado', 'Sponsored')}</b> ${T('por', 'by')} ${liga(p.url, esc(p.nome))}</p>` : ''; };

// a área da página inicial, entre duas seções de conteúdo; devolve '' quando não há nada ligado
export function area() {
  const { parceiros: l, apoio, empresas } = C; let h = '';
  if (l.length) h += `<h2>${T('Parceiros', 'Partners')}</h2><p class="how">${T('Lugares que apoiam o Tiny World. São conteúdos patrocinados e não mudam o mapa, as peças nem o ranking.', 'Places that support Tiny World. This is sponsored content and does not change the map, the pieces or the ranking.')}</p><ul class="parcs">${l.map(p => `<li><small class="patro"><b>${T('Patrocinado', 'Sponsored')}</b></small><h3>${esc(p.nome)}</h3>${p.cidade ? `<p class="sel">${esc(p.cidade)}</p>` : ''}<p>${esc(T(...p.texto))}</p>${liga(p.url, T('Visitar o site', 'Visit the website'), 'bt cl')}</li>`).join('')}</ul>`;
  if (apoio || empresas) h += `<div class="ajuda">${apoio ? `<div><h3>${T('Apoie o projeto', 'Support the project')}</h3><p>${T('O jogo é grátis e continua grátis. O apoio é voluntário e não dá vantagem no jogo.', 'The game is free and stays free. Support is voluntary and gives no advantage in the game.')}</p><a class="bt cl" href="${esc(apoio.url)}" target="_blank" rel="noopener">${T('Quero apoiar', 'I want to help')}</a></div>` : ''}${empresas ? `<div><h3>${T('Para empresas e instituições', 'For companies and institutions')}</h3><ul><li>${T('Roteiro patrocinado', 'Sponsored route')}</li><li>${T('Monumento desenhado sob medida', 'Custom-made monument')}</li><li>${T('Pintura especial de aeronave', 'Special aircraft paint')}</li><li>${T('Passeio para escolas, museus e prefeituras', 'Tours for schools, museums and city halls')}</li></ul><a class="bt cl" href="${esc(empresas.url)}" target="_blank" rel="noopener">${T('Fale com a gente', 'Get in touch')}</a></div>` : ''}</div>`;
  return h;
}
