// Tiny World — um único bloco do Google AdSense por página de leitura: "tinyworld",
// responsivo, numa coluna de 300 px. O lugar fica reservado e visível enquanto o Google responde
// (ele pode nem pedir o anúncio de um bloco que começa escondido) e some só quando não há anúncio:
// data-ad-status="unfilled", ver css/comercial.css. https://support.google.com/adsense/answer/10762946
// Nunca entra nas páginas do jogo. Em localhost e na rede de casa fica só a marcação do lugar.
export const ADS = {
  client: 'ca-pub-8983617285216814',
  slot: '9542648098',
};
export const local = () => /^(localhost|127\.0\.0\.1|\[::1\]|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$/.test(location.hostname);

export function setupAd(slot = ADS.slot) {
  const el = document.getElementById('ad'), box = document.getElementById('ad-box'); if (!el || !box) return;
  el.classList.remove('hide');
  if (local()) {      // nada é pedido ao Google durante o desenvolvimento
    box.className = 'demo';
    box.textContent = 'Espaço do Google Ads';
    return;
  }
  const ins = document.createElement('ins');
  ins.className = 'adsbygoogle';
  ins.style.cssText = 'display:block';
  ins.dataset.adClient = ADS.client;
  ins.dataset.adSlot = slot;
  ins.dataset.adFormat = 'auto';
  ins.dataset.fullWidthResponsive = 'true';
  box.appendChild(ins);
  // o adsbygoogle.js vem do <head> da página
  (window.adsbygoogle = window.adsbygoogle || []).push({});
  // o programa do Google não chegou (bloqueador, rede): nenhum anúncio foi pedido e a moldura vazia não fica na página
  const confere = () => setTimeout(() => { if (!window.adsbygoogle.loaded && !ins.dataset.adStatus && !ins.dataset.adsbygoogleStatus) el.classList.add('hide'); }, 4000);
  if (document.readyState === 'complete') confere(); else addEventListener('load', confere, { once: true });
}
