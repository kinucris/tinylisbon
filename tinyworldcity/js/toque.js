// Controles na tela para celular e tablet (manche, altura e manobras) e a tela cheia, que serve também no computador.
// O manche diz para onde ir NA TELA: aponta-se para cima e o avião vira até voar para cima.
import { T } from './inicio/idioma.js';
import { ic } from './inicio/icones.js';
export function telaCheia(toast) {
  const d = document, r = d.documentElement, pede = r.requestFullscreen || r.webkitRequestFullscreen;
  const pode = pede && (d.fullscreenEnabled || d.webkitFullscreenEnabled), em = () => d.fullscreenElement || d.webkitFullscreenElement;
  const alterna = () => {
    if (!pode) return toast(T('Neste aparelho: toque em Compartilhar e em "Adicionar à Tela de Início". Aberto por lá, o jogo ocupa a tela toda.', 'On this device: tap Share, then "Add to Home Screen". Opened from there, the game fills the whole screen.'), 7000);
    if (em()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else Promise.resolve(pede.call(r, { navigationUI: 'hide' })).catch(() => toast(T('O navegador não deixou abrir em tela cheia', 'The browser did not allow full screen')));
  };
  const pinta = () => aoMudar?.(!!em());
  let aoMudar = null;
  d.addEventListener('fullscreenchange', pinta); d.addEventListener('webkitfullscreenchange', pinta);
  return { alterna, ouve(f) { aoMudar = f; pinta(); }, precisa: !navigator.standalone };
}

export function controles({ S, life }) {
  const el = document.createElement('div'); el.id = 'toque';
  const b = (a, i, pt, en) => `<button ${a} data-r="${pt}|${en}" aria-label="${T(pt, en)}">${ic(i, 26)}</button>`;
  el.innerHTML = `<div id="tq-m" role="application" data-r="Manche: aponte para onde quer voar|Stick: point where you want to fly" aria-label="${T('Manche: aponte para onde quer voar', 'Stick: point where you want to fly')}"><i></i></div>
  <div id="tq-b">${b('data-a="1"', 'sobe', 'Subir', 'Climb')}${b('data-m="roll"', 'giro', 'Giro', 'Barrel roll')}${b('data-a="-1"', 'desce', 'Descer', 'Descend')}${b('data-m="loop"', 'loop', 'Looping', 'Loop')}</div>`;
  document.body.append(el);
  const q = s => el.querySelector(s), m = q('#tq-m'), pino = m.firstElementChild;
  el.addEventListener('contextmenu', e => e.preventDefault());

  let dedo = null;
  const move = e => {
    const b = m.getBoundingClientRect(), R = b.width / 2;
    let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const n = Math.hypot(x, y);
    if (n > 1) { x /= n; y /= n; }
    S.stick = n > 0.2 ? [x, y] : null;
    pino.style.transform = `translate(${x * R * 0.55}px, ${y * R * 0.55}px)`;
  };
  const solta = e => { if (e && e.pointerId !== dedo) return; dedo = null; S.stick = null; pino.style.transform = ''; };
  m.addEventListener('pointerdown', e => { if (dedo !== null) return; dedo = e.pointerId; m.setPointerCapture(dedo); move(e); });
  m.addEventListener('pointermove', e => { if (e.pointerId === dedo) move(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) m.addEventListener(t, solta);

  for (const b of el.querySelectorAll('[data-a]')) {
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); S.sobe = +b.dataset.a; b.classList.add('on'); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { if (S.sobe === +b.dataset.a) S.sobe = 0; b.classList.remove('on'); });
  }
  for (const b of el.querySelectorAll('[data-m]')) b.addEventListener('pointerdown', () => life.maneuver(b.dataset.m));
  const zera = () => { solta(); S.sobe = 0; };
  addEventListener('blur', zera); document.addEventListener('visibilitychange', zera);
  return { comeca() { zera(); } };
}

// quanto virar (−1 a 1) para o avião apontar para onde o manche aponta
export function virar([X, Y], hd) {
  const d = Math.atan2(Y - X / 2, Y + X / 2) - hd;
  return Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 2));
}
