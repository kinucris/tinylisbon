// Ícones próprios em SVG, traço único de 2 px, para substituir os emojis da interface.
const I = {
  busca: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>', dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01" stroke-width="2.8"/>',
  aviao: '<path d="M12 3v18M3 9.5h18M3 13h18M9 20.5h6M6 9.5V13M18 9.5V13"/>', mapa: '<path d="M9 4 3.5 6.5v13L9 17l6 2.5 5.5-2.5v-13L15 6.5zM9 4v13M15 6.5v13"/>',
  mais: '<path d="M12 5v14M5 12h14"/>', menos: '<path d="M5 12h14"/>', lua: '<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>',
  maquete: '<path d="M3 7h18M3 17h18"/><path d="m12 9 4 2v2.2l-4 2-4-2V11z"/>', passa: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10.5" r="3.5"/><path d="M9 17.5h6"/>',
  trofeu: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4c0 3 1 4.5 3.3 4.8M17 5.5h3c0 3-1 4.5-3.3 4.8M12 14v3.5M8.5 20.5h7"/>', link: '<path d="M12 15V3.5M8 7l4-3.5L16 7M6 11H5v9.5h14V11h-1"/>',
  cheia: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', ajuste: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h7M15 17h5"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="13" cy="17" r="2"/>',
  cinema: '<rect x="3" y="6" width="12.5" height="12" rx="2"/><path d="m15.5 10.5 5.5-3v9l-5.5-3"/>', pausa: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>', segue: '<path d="M8 5v14l11-7z"/>',
  pousa: '<path d="M3 21h18M4.5 12.5 18 16c1.7.4 2.5-1.7 1-2.4L14.5 11 10 4.5 8 4l1.5 6-4-1L4 6.5 3 6z"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  fav: '<path d="M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', casa: '<path d="M4 11.5 12 4l8 7.5M6 10v10h12V10"/>',
  bussola: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>', estrela: '<path d="m12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 17.1 6.7 20l1.1-6-4.4-4.2 6-.8z"/>', relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  dedo: '<path d="M9 12V5.5a1.8 1.8 0 0 1 3.6 0V11l5 1.2c1.3.3 2 1.3 1.8 2.6l-.8 5.7H10L5.5 15c-1-1.3.6-2.9 2-1.9z"/>', alvo: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01" stroke-width="2.6"/>',
  baixa: '<path d="M12 3.5V15M8 11.5l4 3.5 4-3.5M5 17v3.5h14V17"/>', abre: '<path d="M12 15V3.5M8 7l4-3.5L16 7M5 17v3.5h14V17"/>', volta: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  sobe: '<path d="M12 19V5M5 12l7-7 7 7"/>', desce: '<path d="M12 5v14M5 12l7 7 7-7"/>', giro: '<path d="M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5"/>', loop: '<path d="M4 12a8 8 0 1 0 3-6.2L4 8M4 3v5h5"/>',
  olho: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', camera: '<path d="M4 7.5h3.5L9 5h6l1.5 2.5H20v11.5H4z"/><circle cx="12" cy="13" r="3.4"/>', postal: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12.5 8.5v7M6 9.5h3.5M6 12.5h3.5M15.5 8.5h2.5v3h-2.5z"/>',
  rosa: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.6 5 2.6-1.5-7.5"/>', rota: '<circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="5.5" r="2.3"/><path d="M8.5 18.5H15a3.3 3.3 0 0 0 0-6.6H9a3.3 3.3 0 0 1 0-6.4h6.5"/>', auto: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.3 10.5l6.4.8M20.7 10.5l-6.4.8M12 14.4V21"/>', proxima: '<path d="M5 5v14l10-7zM18.5 5v14"/>', livro: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13.5c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  encolhe: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', recolhe: '<path d="m6 9.5 6 6 6-6"/>', bonde: '<rect x="5" y="5" width="14" height="13" rx="2.5"/><path d="M5 12h14M12 5v7M9 2.5h6M12 2.5V5M8.5 15h.01M15.5 15h.01M7.5 21l1.5-3M16.5 21 15 18"/>',
};
export const ic = (n, t = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
// <i data-ic="busca"></i> no HTML vira o desenho
export const pinta = (r = document) => r.querySelectorAll('[data-ic]').forEach(e => { e.innerHTML = ic(e.dataset.ic, e.dataset.t || 22); });
