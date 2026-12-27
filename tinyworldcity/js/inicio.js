// Tiny World — página inicial: idioma, desenhos das próximas cidades, anúncio.
import { setupAd } from './anuncio.js';
import { drawAircraft } from './aircraft.js';

const EN = {
  h1: 'Which city do you want to fly over?',
  lead: 'Real cities in pixel art, with streets, buildings and hills taken from open maps. Pick one and take off.',
  lx: '128 thousand buildings, the seven hills, both bridges over the Tagus and 50 tiles to find.',
  lxN: 'Lisbon', fly: 'Fly over Lisbon',
  dc: 'Out in the countryside, among crops and woods. Head west to Jaú and Bauru, or follow the railway to São Paulo.', dcF: 'Fly over Dois Córregos',
  bld: 'countryside buildings', soil: 'land cover', sp: 'The capital, the ABC region, Guarulhos and Osasco: 4.3 million buildings, from Paulista Avenue to the Billings reservoir.', spF: 'Fly over São Paulo',
  cp: 'Halfway there: the 1888 railway station, the Sirius particle accelerator, the planes at Viracopos and the Crooked Bridge in Jundiaí.', cpF: 'Fly over Campinas',
  sa: 'The port, the beach and Guarujá. Climb the Serra do Mar range to Paranapiacaba, or follow the coast to Itanhaém and Peruíbe.', saF: 'Fly over Santos',
  vpN: 'Paraíba Valley', vp: 'The great Basilica of Aparecida, the aircraft of São José dos Campos and the climb up the Mantiqueira range to Campos do Jordão.', vpF: 'Fly over the valley',
  soN: 'Sorocaba and Itu', so: 'The old mule-trade town, the giant phone booth of Itu, the Salto waterfall and the 1881 sugar mill of Piracicaba.', soF: 'Fly over Sorocaba',
  arN: 'Araraquara and Barretos', ar: 'The great dome of São Carlos Cathedral, the Lupo sock-factory tower, orange country and the biggest rodeo in Latin America.', arF: 'Fly over Araraquara',
  maN: 'Marília and Araçatuba', ma: 'The west of the state: the dinosaurs of Marília, Assis, Ourinhos and the Noroeste railway to Araçatuba.', maF: 'Fly over Marília',
  rpN: 'Ribeirão Preto and Franca', rp: 'The 1930 opera house, the Dutch windmill of Holambra, the painter Portinari’s home and the Air Force academy.', rpF: 'Fly over Ribeirão Preto',
  caN: 'Spa towns and hills', ca: 'Atibaia and its great rock, Bragança, Socorro, Águas de Lindóia, Serra Negra, Amparo and Pedreira.', caF: 'Fly over the hills',
  rrN: 'São José do Rio Preto', rr: 'The lake and cathedral of Rio Preto, Catanduva, Olímpia and its folk festival, Votuporanga and Santa Fé do Sul.', rrF: 'Fly over Rio Preto',
  ppN: 'Presidente Prudente', pp: 'The far west: Tupã, Dracena, Andradina and Ilha Solteira, all the way to the beaches of the Paraná River.', ppF: 'Fly over Prudente',
  btN: 'Botucatu and Itapetininga', bt: 'The Botucatu escarpment, Avaré, the Tietê River at Barra Bonita, skydiving Boituva, and the south down to Itararé.', btF: 'Fly over Botucatu',
  lnN: 'North coast', ln: 'Ubatuba, Caraguatatuba, São Sebastião and the mountains of Ilhabela, between the hills and the sea.', lnF: 'Fly over the coast',
  vrN: 'Ribeira Valley', vr: 'Registro, Iguape, Ilha Comprida, Cananéia and the Devil’s Cave, between river, forest and sea.', vrF: 'Fly over Iguape',
  one: 'All of them except Lisbon share one map: you can fly from one to the other without stopping.',
  touch: 'On your phone, fly with the on-screen stick. The full-screen button sits next to the speed bar.',
  howT: 'How to play',
  how: 'Each city hides historic places. Fly into the golden ring around one to keep its piece and read its story. Lisbon has 50 azulejos, the painted tiles. The São Paulo map has 814 pieces: coffee beans in the countryside, on the coast and in the valley, and pisos paulistas, the city\'s own paving tiles, in the capital. The global ranking compares your pieces and your time with other pilots. The game itself is still in Portuguese.',
  k1: 'turn', k2: 'climb and descend', k3: 'speed, from 1 to 4 times', k6: 'cruise, 10 times, to go from city to city on the São Paulo map', k4: 'barrel roll and loop', k5: 'switch between biplane, seaplane and flying saucer',
  projT: 'A map that will grow',
  proj: 'The São Paulo map follows railways and roads: more than 105,000 km² and about 17 million buildings, from the Paraná River to the sea. All 645 towns and cities of the state are on it. Next, bit by bit, comes the countryside in between.',
  g1: 'Lisbon guide (Portuguese)', g2: 'Dois Córregos guide (Portuguese)', g3: 'São Paulo guide (Portuguese)', g4: 'Campinas guide (Portuguese)', g5: 'Santos guide (Portuguese)', g6: 'Paraíba Valley guide (Portuguese)', g7: 'Sorocaba guide (Portuguese)', g8: 'Araraquara and Barretos guide (Portuguese)', g9: 'Marília and Araçatuba guide (Portuguese)', g10: 'Ribeirão Preto and Franca guide (Portuguese)', g11: 'Spa towns and hills guide (Portuguese)', g12: 'São José do Rio Preto guide (Portuguese)', g13: 'Presidente Prudente guide (Portuguese)', g14: 'Botucatu and Itapetininga guide (Portuguese)', g15: 'North coast guide (Portuguese)', g16: 'Ribeira Valley guide (Portuguese)', g17: 'All towns guide (Portuguese)', ab: 'About (Portuguese)', pv: 'Privacy',
  ad: 'Advertisement', cred: 'Maps ©', rel: 'terrain', insp: 'inspired by',
};
const els = [...document.querySelectorAll('[data-t]')], PT = Object.fromEntries(els.map(e => [e.dataset.t, e.textContent]));
const TITLE = { pt: document.title, en: 'Tiny World · fly over miniature cities' };
const KEY = 'tinyworld.idioma';

function setLang(l) {
  const D = l === 'en' ? EN : PT;
  for (const e of els) e.textContent = D[e.dataset.t] ?? PT[e.dataset.t];
  document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
  document.title = TITLE[l];
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
}
const read = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { try { localStorage.setItem(KEY, b.dataset.lang); } catch (e) { /* sem gravação */ } setLang(b.dataset.lang); }; });

// português para quem está no Brasil ou em Portugal; inglês para o resto.
// A Cloudflare diz o país em /cdn-cgi/trace; sem ela, vale o idioma do navegador.
const browserLang = (navigator.language || '').toLowerCase().startsWith('pt') ? 'pt' : 'en';
const saved = read();
if (saved === 'pt' || saved === 'en') setLang(saved);
else {
  setLang(browserLang);
  fetch('/cdn-cgi/trace').then(r => r.ok ? r.text() : '').then(t => {
    const m = /^loc=([A-Z]{2})$/m.exec(t);
    if (m && !read()) setLang(m[1] === 'BR' || m[1] === 'PT' ? 'pt' : 'en');
  }).catch(() => {});
}

// ------------------------------------------- cidades por fazer: só o traço
function drawPlan(cv) {
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  if (!r.width) return;
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  const g = cv.getContext('2d'), sp = cv.dataset.art === 'sp', u = sp ? 11.5 : 15;
  g.scale(dpr, dpr); g.translate(r.width / 2, sp ? r.height * 0.6 : r.height * 0.3); g.lineWidth = 1.3; g.lineJoin = 'round';
  const T = (x, y, z) => [(x - y) * u, (x + y) / 2 * u - z * u];
  const poly = (pts, a, f = 0) => {
    g.beginPath(); pts.forEach((p, i) => { const q = T(...p); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath();
    g.fillStyle = `rgba(48,102,134,${f})`; if (f) g.fill(); g.strokeStyle = `rgba(255,255,255,${a})`; g.stroke();
  };
  for (let i = -12; i <= 14; i += 2) { poly([[i, -12, 0], [i, 14, 0]], .16); poly([[-12, i, 0], [14, i, 0]], .16); }
  const box = (x, y, w, d, h, roof) => {
    poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], .9, 1);
    poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], .9, 1);
    if (!roof) return poly([[x, y, h], [x + w, y, h], [x + w, y + d, h], [x, y + d, h]], .9, 1);
    const m = y + d / 2, t = h + roof;
    poly([[x, y, h], [x + w, y, h], [x + w, m, t], [x, m, t]], .9, 1);
    poly([[x + w, y, h], [x + w, y + d, h], [x + w, m, t]], .9, 1);
    poly([[x, y + d, h], [x + w, y + d, h], [x + w, m, t], [x, m, t]], .9, 1);
  };
  const B = sp
    ? [[-5, -4, 2, 2, 5], [-2, -5, 2, 2, 7], [1, -4, 2, 2, 4], [-5, -1, 2, 2, 3], [-2, -2, 2, 2, 8.4], [1, -1, 2, 2, 6], [4, -3, 2, 2, 5], [-4, 2, 2, 2, 4.6], [-1, 2, 2, 2, 3], [2, 2, 2, 2, 5], [5, 1, 2, 2, 2.6]]
    : [[-3, -1, 2.4, 1.6, 1, .7], [0, -2, 2.4, 1.6, 1, .7], [3, -1, 2.4, 1.6, 1, .7], [-4, 2.4, 2.4, 1.6, 1, .7], [0, 2, 3.4, 2, 1.7, 1.1], [3.4, 2.4, 1.1, 1.1, 4, 0], [-3, 5.6, 2.4, 1.6, 1, .7], [1, 6, 2.4, 1.6, 1, .7], [5, 5, 2.4, 1.6, 1, .7]];
  B.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(b => box(...b));
}
const plans = [...document.querySelectorAll('[data-art]')], redraw = () => plans.forEach(drawPlan);
redraw(); addEventListener('resize', redraw);

// ------------------------------------------- biplano a passar sobre Alfama
const sky = document.getElementById('sky'), sg = sky.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawSky(ms) {
  const W = Math.ceil(sky.clientWidth / 2), H = Math.ceil(sky.clientHeight / 2), t = ms / 1000;
  if (sky.width !== W || sky.height !== H) { sky.width = W; sky.height = H; }
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H);
  const span = W + 160, X = still ? W * 0.62 : ((t * 34 + W * 0.45) % span) - 80;
  // X = x − y e Y = (x + y)/2: a voar para a direita, ligeiramente para baixo
  const Y = H * 0.62 + X * 0.06, x = Y + X / 2, y = Y - X / 2, T = (a, b, c) => [a - b, (a + b) / 2 - c * 1.15];
  const n = Math.hypot(0.56, -0.44);
  drawAircraft(sg, T, 'biplano', x, y, 38 + Math.sin(t) * 2, 0.56 / n, -0.44 / n, Math.sin(t * 0.7) * 0.18, 0, t, 0, false, 1);
}
if (still) { drawSky(0); addEventListener('resize', () => drawSky(0)); }
else { const loop = ms => { drawSky(ms); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }

setupAd();
if (document.getElementById('ad').classList.contains('hide')) document.getElementById('cols').classList.add('solo');
