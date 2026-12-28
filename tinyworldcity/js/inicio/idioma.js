// Português e inglês. O português está escrito no HTML, para buscadores e leitores; aqui fica só o inglês.
// T('texto', 'text') serve para o que o programa escreve; aoMudar(fn) redesenha essas partes na troca.
const EN = {
  titulo: 'Tiny World: fly over real cities in pixel art',
  pular: 'Skip to search', explorar: 'Explore', mapa: 'Map', passa: 'My passport', passaA: 'Open the passport', rank: 'Ranking', como: 'How to play', ajT: 'Settings', ajG: 'Larger text', ajC: 'More contrast', ajQ: 'Less motion',
  rot: 'Routes', rotS: 'Fly through the stops yourself to earn a special stamp and a reward, or just watch on autopilot.',
  h1: 'Fly over your city.', sub: 'Explore real cities in miniature, uncover their stories and collect places along the way.', dado: 'Surprise me', cont: 'Resume my last flight', regT: 'Map regions', regM: 'Show all 15 regions',
  doE: 'of the state', munN: 'towns and cities', lugN: 'places', lgV: 'ready to fly', lgC: 'being drawn', lgB: 'visited', lxS: 'Portugal · 50 tiles', posT: 'Pick a postcard',
  one: 'All of them except Lisbon share one map: you can fly from one to the other without stopping.',
  cD: 'Highlights', cN: 'New', cI: 'Countryside', cL: 'Coast', cG: 'Big cities', cH: 'Historic', cP: 'Portugal', cV: 'Visited', cF: 'Favourites', cT: 'All',
  lxN: 'Lisbon', lx: '128 thousand buildings, the seven hills, both bridges over the Tagus and 50 tiles to find.',
  dc: 'Out in the countryside, among crops and woods. Head west to Jaú and Bauru, or follow the railway to São Paulo.',
  sp: 'The capital, the ABC region, Guarulhos and Osasco: 4.3 million buildings, from Paulista Avenue to the Billings reservoir.',
  cp: 'Halfway there: the 1888 railway station, the Sirius particle accelerator, the planes at Viracopos and the Crooked Bridge in Jundiaí.',
  sa: 'The port, the beach and Guarujá. Climb the Serra do Mar range to Paranapiacaba, or follow the coast to Itanhaém and Peruíbe.',
  vpN: 'Paraíba Valley', vp: 'The great Basilica of Aparecida, the aircraft of São José dos Campos and the climb up the Mantiqueira range to Campos do Jordão.',
  soN: 'Sorocaba and Itu', so: 'The old mule-trade town, the giant phone booth of Itu, the Salto waterfall and the 1881 sugar mill of Piracicaba.',
  arN: 'Araraquara and Barretos', ar: 'The great dome of São Carlos Cathedral, the Lupo sock-factory tower, orange country and the biggest rodeo in Latin America.',
  maN: 'Marília and Araçatuba', ma: 'The west of the state: the dinosaurs of Marília, Assis, Ourinhos and the Noroeste railway to Araçatuba.',
  rpN: 'Ribeirão Preto and Franca', rp: 'The 1930 opera house, the Dutch windmill of Holambra, the painter Portinari’s home and the Air Force academy.',
  caN: 'Spa towns and hills', ca: 'Atibaia and its great rock, Bragança, Socorro, Águas de Lindóia, Serra Negra, Amparo and Pedreira.',
  rr: 'The lake and cathedral of Rio Preto, Catanduva, Olímpia and its folk festival, Votuporanga and Santa Fé do Sul.',
  pp: 'The far west: Tupã, Dracena, Andradina and Ilha Solteira, all the way to the beaches of the Paraná River.',
  btN: 'Botucatu and Itapetininga', bt: 'The Botucatu escarpment, Avaré, the Tietê River at Barra Bonita, skydiving Boituva, and the south down to Itararé.',
  lnN: 'North coast', ln: 'Ubatuba, Caraguatatuba, São Sebastião and the mountains of Ilhabela, between the hills and the sea.',
  vrN: 'Ribeira Valley', vr: 'Registro, Iguape, Ilha Comprida, Cananéia and the Devil’s Cave, between river, forest and sea.',
  p1: 'Pick a city', p1t: 'Tap it on the map, search for its name or pick a postcard.', p2: 'Fly your plane', p2k: 'Arrow keys turn, climb and descend.', p2d: 'Point the stick where you want to go. The buttons on the right climb and descend. The full-screen button sits next to the speed bar.',
  p3: 'Find places and fill your collection', p3t: 'Fly into the golden ring to keep the piece and read the story.', teclas: 'All the keys',
  k1: 'turn', k2: 'climb and descend', k3: 'speed, from 1 to 4 times', k6: 'cruise, 10 times, to go from city to city in São Paulo', k4: 'barrel roll and loop', k5: 'switch between biplane, seaplane and flying saucer',
  how: 'Each city hides historic places. Lisbon has 50 azulejos, the painted tiles. The São Paulo map has 814 pieces: coffee beans in the countryside, on the coast and in the valley, and pisos paulistas, the city’s own paving tiles, in the capital. The stories of the places are still in Portuguese.',
  rkT: 'Global ranking', rkS: 'Most pieces in the least time. You only join if you want to, with a nickname.',
  projT: 'A map that will grow', proj: 'The São Paulo map follows railways and roads: more than 109,000 km² and about 17 million buildings, from the Paraná River to the sea. All 645 towns and cities of the state are on it. Next, bit by bit, comes the countryside in between.',
  fP: 'Project', fG: 'Guides (in Portuguese)', fD: 'Data sources', ab: 'About (Portuguese)', nov: 'What’s new', pv: 'Privacy', ct: 'Contact', gM: 'All 645 towns', ad: 'Advertisement', cred: '© OpenStreetMap contributors', rel: 'Terrain', soil: 'Land cover', bld: 'Buildings:', uf: 'State outline: IBGE', insp: 'Inspired by',
};
const KEY = 'tinyworld.idioma', els = [...document.querySelectorAll('[data-t]')], PT = els.map(e => e.textContent), titulo = document.title, ouve = [];
export let lang = 'pt';
export const mais = o => Object.assign(EN, o);          // textos que só existem noutra página
export const T = (pt, en) => lang === 'en' ? en : pt;
export const aoMudar = f => { ouve.push(f); };
export const num = n => n.toLocaleString(lang === 'en' ? 'en' : 'pt-BR');
const ler = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
function poe(l) {
  if (l === lang) return marca(); lang = l; els.forEach((e, i) => { e.textContent = l === 'en' ? EN[e.dataset.t] ?? PT[i] : PT[i]; });
  document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR'; document.title = l === 'en' ? EN.titulo : titulo;
  document.querySelectorAll('[data-en]').forEach(e => { const [a, v] = e.dataset.en.split('|'); e.dataset.pt ??= e.getAttribute(a); e.setAttribute(a, l === 'en' ? v : e.dataset.pt); });
  marca(); for (const f of ouve) f();
}
const marca = () => document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
export const botoes = () => { document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { try { localStorage.setItem(KEY, b.dataset.lang); } catch (e) { /* sem gravação */ } poe(b.dataset.lang); }; }); marca(); };
botoes();
// português para quem está no Brasil ou em Portugal; inglês para o resto. A Cloudflare diz o país; sem ela, vale o navegador.
export function idioma() {
  const s = ler(); if (s === 'pt' || s === 'en') return poe(s);
  poe((navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en');
  fetch('/cdn-cgi/trace').then(r => r.ok ? r.text() : '').then(t => { const m = /^loc=([A-Z]{2})$/m.exec(t); if (m && !ler()) poe(m[1] === 'BR' || m[1] === 'PT' ? 'pt' : 'en'); }).catch(() => {});
}
