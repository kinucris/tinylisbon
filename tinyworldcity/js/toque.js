// Controles na tela para celular e tablet, e o botão de tela cheia (este também no computador).
// O manche diz para onde ir NA TELA: aponta-se para cima e o avião vira até voar para cima.
const svg = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC = {
  sobe: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'), desce: svg('<path d="M12 5v14M5 12l7 7 7-7"/>'),
  giro: svg('<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>'), loop: svg('<path d="M4 12a8 8 0 1 0 3-6.2L4 8M4 3v5h5"/>'),
  aviao: svg('<path d="M12 3v18M3 10h18M3 13h18M9 20h6"/>'), pousa: svg('<path d="M3 21h18M4 12l15 4c1.5.4 2.5-1.6 1-2.3L14 11 9 4 7 3.5 9 10 5 9 3.5 6.5 2.5 6.3z"/>'),
  cheia: svg('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'), sair: svg('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>'),
};
const VEL = [1, 2, 3, 4, 10];

export function telaCheia(toast) {
  const d = document, r = d.documentElement, pede = r.requestFullscreen || r.webkitRequestFullscreen;
  const pode = pede && (d.fullscreenEnabled || d.webkitFullscreenEnabled), em = () => d.fullscreenElement || d.webkitFullscreenElement;
  const botoes = [];
  const alterna = () => {
    if (!pode) return toast('Neste aparelho: toque em Compartilhar e em "Adicionar à Tela de Início". Aberto por lá, o jogo ocupa a tela toda.', 7000);
    if (em()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else Promise.resolve(pede.call(r, { navigationUI: 'hide' })).catch(() => toast('O navegador não deixou abrir em tela cheia'));
  };
  const pinta = () => botoes.forEach(b => { b.innerHTML = em() ? IC.sair : IC.cheia; b.setAttribute('aria-label', em() ? 'Sair da tela cheia' : 'Tela cheia'); });
  d.addEventListener('fullscreenchange', pinta); d.addEventListener('webkitfullscreenchange', pinta);
  return {
    alterna,
    liga(b) { if (navigator.standalone) return b.remove(); b.onclick = alterna; botoes.push(b); pinta(); },
  };
}

export function controles({ S, life, game, city, sair, aeronave, cheia }) {
  const el = document.createElement('div'); el.id = 'toque';
  const vmax = city.continuo ? 5 : 4;
  el.innerHTML = `<div id="tq-topo" class="panel"><button id="tq-av" aria-label="Trocar de aeronave">${IC.aviao}</button>
    <label><input id="tq-vel" type="range" min="1" max="${vmax}" step="1" value="1" aria-label="Velocidade"><b id="tq-v">1×</b></label>
    <button id="tq-col" aria-label="Coleção">${city.item.icone}</button><button id="tq-fs"></button><button id="tq-sai" aria-label="Pousar">${IC.pousa}</button></div>
  <div id="tq-m" role="application" aria-label="Manche: aponte para onde quer voar"><i></i></div>
  <div id="tq-b"><button data-a="1" aria-label="Subir">${IC.sobe}</button><button data-m="roll" aria-label="Giro">${IC.giro}</button>
    <button data-a="-1" aria-label="Descer">${IC.desce}</button><button data-m="loop" aria-label="Looping">${IC.loop}</button></div>`;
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
  const vel = q('#tq-vel');
  vel.oninput = () => { const v = VEL[vel.value - 1]; q('#tq-v').textContent = v + '×'; if (life.player) life.player.mult = v; };
  q('#tq-av').onclick = aeronave; q('#tq-col').onclick = () => game.openPanel(); q('#tq-sai').onclick = sair;
  cheia.liga(q('#tq-fs'));
  const zera = () => { solta(); S.sobe = 0; };
  addEventListener('blur', zera); document.addEventListener('visibilitychange', zera);
  return { comeca() { vel.value = 1; vel.oninput(); zera(); } };
}

// quanto virar (−1 a 1) para o avião apontar para onde o manche aponta
export function virar([X, Y], hd) {
  const d = Math.atan2(Y - X / 2, Y + X / 2) - hd;
  return Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 2));
}
