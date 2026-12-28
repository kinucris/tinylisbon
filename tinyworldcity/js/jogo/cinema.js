// Modo cinema: some tudo o que é do jogo. Ficam a cidade, a aeronave e os créditos; a faixa de botões aparece ao mexer e some sozinha.
import { T } from '../inicio/idioma.js';
import { ic } from '../inicio/icones.js';
import { quieto } from './ajustes.js';
import * as I from './imagem.js';
let J, el, t = 0, dito = 0;
const bt = (a, i, pt, en, k, c = '') => `<button type="button" data-acao="${a}" class="${c}" data-r="${pt}|${en}" aria-label="${T(pt, en)}" title="${T(pt, en)}${k ? ` · ${k}` : ''}">${ic(i)}</button>`;
function mostra() { if (!J.S.limpo) return; document.body.classList.remove('sozinho'); clearTimeout(t); t = setTimeout(() => { if (!el.matches(':hover') && !el.contains(document.activeElement)) document.body.classList.add('sozinho'); else mostra(); }, 3000); }
export function entra(j) {
  J = j; document.activeElement?.blur();
  if (!el) {
    el = document.createElement('div'); el.id = 'cine'; el.setAttribute('role', 'toolbar'); document.body.append(el);
    // pilotar pelas teclas ou arrastando o dedo não traz os botões de volta: quem grava um vídeo precisa da tela limpa
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mostra(); }, { passive: true }); addEventListener('click', mostra); addEventListener('keydown', e => { if (e.key === 'Tab') mostra(); });
  }
  el.setAttribute('aria-label', T('Modo cinema', 'Cinema mode'));
  el.innerHTML = bt('voar', 'aviao', 'Voar', 'Fly', 'P', 'parado') + bt('pausa', 'pausa', 'Pausar', 'Pause', T('Espaço', 'Space'), 'voo') + `<button type="button" data-acao="vel" class="voo" id="c-vel" data-r="Mudar a velocidade|Change speed" aria-label="${T('Mudar a velocidade', 'Change speed')}"></button>`
    + bt('proxima', 'proxima', 'Próxima parada', 'Next stop', '', 'auto') + bt('oculta', 'olho', 'Esconder a aeronave', 'Hide the aircraft', '', 'voo') + bt('noite', 'lua', 'Dia e noite', 'Day and night', 'N') + bt('maquete', 'maquete', 'Efeito maquete', 'Tilt-shift effect', 'T') + bt('foto', 'camera', 'Salvar foto', 'Save photo', 'I') + bt('postal', 'postal', 'Cartão-postal', 'Postcard', '') + bt('cinema', 'x', 'Sair do modo cinema', 'Leave cinema mode', 'Esc') + '<span id="c-diz" role="status"></span>';
  document.body.classList.add('cinema'); J.S.limpo = true; mostra(); diz(matchMedia('(pointer: coarse)').matches ? T('Arraste o dedo para virar. Toque para ver os botões.', 'Drag to steer. Tap to see the buttons.') : T('H ou Esc para sair', 'H or Esc to leave'), 3000);
}
export function sai() { clearTimeout(t); document.body.classList.remove('cinema', 'sozinho'); J.S.limpo = false; J.S.stick = null; J.life.oculto = false; const p = J.life.player; if (p && p.mult < 1) p.mult = 1; if (el.contains(document.activeElement)) document.activeElement.blur(); }
export function diz(x, ms = 2500) { const e = el.querySelector('#c-diz'); e.textContent = x; clearTimeout(dito); dito = setTimeout(() => { e.textContent = ''; }, ms); }
let tirando = false;
export async function foto(cidade) {
  if (tirando) return; tirando = true; mostra(); diz(T('Tirando a foto…', 'Taking the photo…'), 9000);
  try {
    const b = await I.foto(J), nome = I.nomeDoArquivo(cidade + ' foto'); I.solta(); if (!quieto()) { const f = document.createElement('i'); f.id = 'flash'; document.body.append(f); setTimeout(() => f.remove(), 400); }
    I.baixa(b, nome); diz(T('Foto salva', 'Photo saved'));
  } catch (e) { console.error(e); diz(T('Não deu para salvar a foto', 'The photo could not be saved')); } tirando = false;
}
