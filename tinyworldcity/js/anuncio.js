// Tiny World — um único bloco do Google AdSense (300×250) na página inicial.
// Preencha os dois códigos quando a conta aprovar o site. Sem o slot, o
// bloco não aparece: em localhost fica só a marcação do lugar.
export const ADS = {
  client: 'ca-pub-8983617285216814',
  slot: '',     // número do bloco 300×250, criado no AdSense
};

export function setupAd() {
  const el = document.getElementById('ad'), box = document.getElementById('ad-box');
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  if (!ADS.client || !ADS.slot) {
    if (!local) return;
    box.className = 'demo';
    box.textContent = 'Espaço do Google Ads · 300 × 250';
    el.classList.remove('hide');
    return;
  }
  el.classList.remove('hide');
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.cssText = 'display:inline-block;width:300px;height:250px';
  ins.dataset.adClient = ADS.client;
  ins.dataset.adSlot = ADS.slot;
  if (local) ins.dataset.adtest = 'on';
  box.appendChild(ins);
  // o adsbygoogle.js vem do <head> de index.html
  (window.adsbygoogle = window.adsbygoogle || []).push({});
}
