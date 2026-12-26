// Tiny World — um único bloco do Google AdSense na página inicial: "tinyworld",
// responsivo, numa coluna de 300 px. Só aparece quando o Google o preenche
// (ver #ad no CSS de index.html). Em localhost fica só a marcação do lugar.
export const ADS = {
  client: 'ca-pub-8983617285216814',
  slot: '9542648098',
};

export function setupAd() {
  const el = document.getElementById('ad'), box = document.getElementById('ad-box');
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (local) {      // nada é pedido ao Google durante o desenvolvimento
    box.className = 'demo';
    box.textContent = 'Espaço do Google Ads';
    el.classList.remove('hide');
    return;
  }
  el.classList.remove('hide');
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.cssText = 'display:block';
  ins.dataset.adClient = ADS.client;
  ins.dataset.adSlot = ADS.slot;
  ins.dataset.adFormat = 'auto';
  ins.dataset.fullWidthResponsive = 'true';
  box.appendChild(ins);
  // o adsbygoogle.js vem do <head> de index.html
  (window.adsbygoogle = window.adsbygoogle || []).push({});
}
