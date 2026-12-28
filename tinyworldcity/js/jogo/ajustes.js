// Preferências do jogo, guardadas só neste navegador. Letra, contraste e movimento valem também na página inicial.
import { T } from '../inicio/idioma.js';
import { ler, gravar } from '../inicio/dados.js';
import { ic } from '../inicio/icones.js';
const K = 'tinyworld.jogo', KA = 'tinyworld.ajustes', raiz = document.documentElement, ACES = ['grande', 'contraste', 'quieto'];
const PADRAO = { noite: false, maquete: false, ui: 'normal', radar: true, rastro: false, tempo: false, barra: true, fichas: 'completa', pausar: true, sens: 1, canhoto: false, tam: 'normal', transp: 45, manobras: true, qual: 'auto', efeitos: true, calma: false };
export const cfg = { ...PADRAO };
{ const g = ler(K); if (g && typeof g === 'object') for (const k in PADRAO) if (typeof g[k] === typeof PADRAO[k]) cfg[k] = g[k]; const a = ler(KA); if (Array.isArray(a)) for (const c of ACES) raiz.classList.toggle(c, a.includes(c)); }
cfg.sens = Math.max(.5, Math.min(1.6, cfg.sens)) || 1; cfg.transp = Math.max(0, Math.min(80, cfg.transp)) || 0;
export const quieto = () => raiz.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export function aplica() {
  const b = document.body, c = (n, v) => b.classList.toggle(n, v);
  c('canhoto', cfg.canhoto); c('sem-radar', !cfg.radar); c('com-tempo', cfg.tempo); c('sem-manobras', !cfg.manobras); c('sem-efeitos', !cfg.efeitos); c('barra-curta', !cfg.barra);
  b.dataset.tam = cfg.tam; b.style.setProperty('--vidro', 1 - cfg.transp / 100);
  b.style.setProperty('--z', { menor: .9, normal: 1, maior: 1.12 }[cfg.ui] * (raiz.classList.contains('grande') ? 1.12 : 1) || 1);
}
export function guarda(k, v) { cfg[k] = v; gravar(K, cfg); aplica(); }

const linha = (t, c, x = '') => `<label class="lin ${x}"><span>${t}</span>${c}</label>`;
const caixa = (k, t, x) => linha(t, `<input type="checkbox" data-c="${k}"${cfg[k] ? ' checked' : ''}>`, x);
const lista = (k, t, ops, x) => linha(t, `<select data-c="${k}">${ops.map(([v, n]) => `<option value="${v}"${cfg[k] === v ? ' selected' : ''}>${n}</option>`).join('')}</select>`, x);
const regua = (k, t, a, b, p, x) => linha(t, `<input type="range" data-c="${k}" min="${a}" max="${b}" step="${p}" value="${cfg[k]}">`, x);
const aces = (k, t) => linha(t, `<input type="checkbox" data-a="${k}"${raiz.classList.contains(k) ? ' checked' : ''}>`);
const grupo = (t, ...l) => `<section><h3>${t}</h3>${l.join('')}</section>`;
// J é o que o motor oferece (main.js); refaz(k) avisa a tela de que algo mudou
export function painel(el, J, refaz) {
  const TAM = [['menor', T('Menor', 'Smaller')], ['normal', 'Normal'], ['maior', T('Maior', 'Larger')]], l = document.documentElement.lang === 'en' ? 'en' : 'pt';
  cfg.nave = J.life.craft;
  el.innerHTML = `<button class="fx" data-fecha aria-label="${T('Fechar', 'Close')}">${ic('x')}</button><h2>${T('Ajustes', 'Settings')}</h2><div class="grupos">` +
    grupo(T('Aparência', 'Appearance'), `<div class="lin"><span>${T('Idioma', 'Language')}</span><span class="lang"><button data-lang="pt" aria-pressed="${l === 'pt'}" aria-label="Português">PT</button><button data-lang="en" aria-pressed="${l === 'en'}" aria-label="English">EN</button></span></div>`,
      caixa('noite', T('Noite', 'Night')), caixa('maquete', T('Efeito maquete', 'Tilt-shift effect')), lista('ui', T('Tamanho da interface', 'Interface size'), TAM), caixa('radar', T('Minimapa', 'Minimap')), caixa('rastro', T('Trajeto no minimapa', 'Flight path on the minimap')), caixa('tempo', T('Tempo de voo', 'Flight time'))) +
    grupo(T('Jogo', 'Game'), lista('fichas', T('Ao achar um lugar', 'When you find a place'), [['completa', T('Abrir a história', 'Open the story')], ['compacta', T('Aviso pequeno', 'Small notice')], ['so', T('Só os pontos', 'Points only')]]), caixa('pausar', T('Parar o avião enquanto leio', 'Hold the plane while I read')),
      lista('nave', T('Aeronave', 'Aircraft'), [['biplano', T('Biplano', 'Biplane')], ['hidro', T('Hidroavião', 'Seaplane')], ['disco', T('Disco voador', 'Flying saucer')]]), regua('sens', T('Sensibilidade das curvas', 'Turning sensitivity'), .5, 1.6, .1)) +
    grupo(T('Controles de toque', 'Touch controls'), caixa('canhoto', T('Manche na mão direita', 'Stick on the right hand'), 'toq'), lista('tam', T('Tamanho dos controles', 'Size of the controls'), TAM, 'toq'), regua('transp', T('Transparência', 'Transparency'), 0, 80, 5, 'toq'), caixa('manobras', T('Botões de giro e looping', 'Roll and loop buttons'), 'toq')).replace('<section>', '<section class="toq">') +
    grupo(T('Desempenho', 'Performance'), lista('qual', T('Qualidade', 'Quality'), [['auto', T('Automática', 'Automatic')], ['eco', T('Econômica', 'Battery saver')], ['normal', 'Normal'], ['alta', T('Alta', 'High')]]), `<p class="nota" id="q-nota"></p>`, caixa('efeitos', T('Efeitos visuais', 'Visual effects')), caixa('calma', T('Menos carros e pássaros', 'Fewer cars and birds'))) +
    grupo(T('Acessibilidade', 'Accessibility'), aces('grande', T('Textos maiores', 'Larger text')), aces('contraste', T('Mais contraste', 'More contrast')), aces('quieto', T('Menos movimento', 'Less motion')), `<p class="nota">${T('Teclado: B leva à barra de botões, Tab passa de um botão ao outro e ? mostra todas as teclas.', 'Keyboard: B jumps to the toolbar, Tab moves between buttons and ? shows every key.')}</p>`) + '</div>';
  delete cfg.nave;
  const nota = () => { el.querySelector('#q-nota').textContent = { auto: T('Passa para a econômica se o aparelho ficar lento.', 'Switches to battery saver if the device slows down.'), eco: T('30 quadros por segundo, menos trânsito e nenhum pássaro.', '30 frames per second, less traffic and no birds.'), normal: T('O mapa como sempre foi.', 'The map as it always was.'), alta: T('Desenho mais fino em telas de alta definição. Gasta mais bateria.', 'Finer drawing on high-definition screens. Uses more battery.') }[cfg.qual]; };
  nota();
  el.onchange = el.oninput = e => {
    const c = e.target, k = c.dataset.c, a = c.dataset.a; if (e.type === 'input' && c.type !== 'range') return;
    if (a) { raiz.classList.toggle(a, c.checked); gravar(KA, ACES.filter(x => raiz.classList.contains(x))); return aplica(); }
    if (!k) return; const v = c.type === 'checkbox' ? c.checked : c.type === 'range' ? +c.value : c.value;
    if (k === 'nave') return J.aeronave(v); if (k === 'noite') return J.noite(); if (k === 'maquete') return J.maquete();
    guarda(k, v); if (k === 'qual') nota(); refaz(k);
  };
}
