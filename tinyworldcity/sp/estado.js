// Tiny World — o mapa contínuo de São Paulo, de Bauru a Cruzeiro e ao mar. As páginas doiscorregos/,
// campinas/, saopaulo/, santos/ e valedoparaiba/ são entradas para este mesmo mapa: só muda onde se começa.
import { PLACES as DOIS_CORREGOS } from '../doiscorregos/lugares.js';
import { PLACES as SAO_PAULO } from '../saopaulo/lugares.js';
import { NOVOS } from './novos.js';
import { LITORAL } from './litoral.js';
import { VALE } from './vale.js';
import { landmarkObjects as marcosInterior } from '../doiscorregos/monumentos.js';
import { landmarkObjects as marcosCapital } from '../saopaulo/monumentos.js';
import { landmarkObjects as marcosCaminho } from './monumentos.js';

// a ordem não pode mudar: a coleção é gravada pela posição. 0–35 grãos, 36–92 pisos, daí em diante os novos
const PLACES = [...DOIS_CORREGOS, ...SAO_PAULO.map(([n, a, b, t]) => [n, a, b, t, 'piso']), ...NOVOS, ...LITORAL, ...VALE];

// quem já jogou os dois mapas separados não perde nada
function herda() {
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const g = ler('tinyworld.doiscorregos.graos.v1'), s = ler('tinyworld.saopaulo.pisos.v1');
  if (!g && !s) return null;
  const n = DOIS_CORREGOS.length, ok = (o, max) => (o && Array.isArray(o.found) ? o.found.filter(i => i >= 0 && i < max) : []);
  return {
    found: [...ok(g, n), ...ok(s, SAO_PAULO.length).map(i => i + n)],
    time: ((g && g.time) || 0) + ((s && s.time) || 0), points: ((g && g.points) || 0) + ((s && s.points) || 0),
    name: (g && g.name) || (s && s.name), best: [],
  };
}

export const estado = o => ({
  chave: 'tinyworld.estado', bandeira: 'br', continuo: true, dados: '../sp/data/',
  lugares: PLACES, monumentos: LL2W => [...marcosInterior(LL2W), ...marcosCapital(LL2W), ...marcosCaminho(LL2W)],
  item: { um: 'Peça paulista', varios: 'peças paulistas', icone: '☕', arte: 'cafe', gravacao: 'pecas' },
  pilotos: ['Tropeiro', 'Curió', 'Bem-te-vi', 'Ferroviário', 'Cafeicultor', 'Sabiá', 'Tucano', 'Violeiro', 'Maquinista', 'João-de-barro', 'Bandeirante', 'Garoa', 'Motoboy', 'Metalúrgico', 'Feirante', 'Sambista', 'Capivara do Pinheiros', 'Caiçara', 'Estivador', 'Guará-vermelho', 'Romeiro', 'Aviador', 'Jeca'],
  interior: true, comboios: 70, herda,
  // [nome, latitude, longitude, raio em km]: ao entrar em cada uma aparece o nome
  cidades: [
    ['Bauru', -22.3200, -49.0690, 7], ['Pederneiras', -22.3510, -48.7750, 3], ['Jaú', -22.2960, -48.5580, 5], ['Dois Córregos', -22.3680, -48.3800, 3],
    ['Torrinha', -22.4260, -48.1700, 2.5], ['Brotas', -22.2840, -48.1270, 3], ['Itirapina', -22.2536, -47.8213, 2.5], ['Rio Claro', -22.4100, -47.5604, 6],
    ['Santa Gertrudes', -22.4570, -47.5300, 2], ['Cordeirópolis', -22.4820, -47.4570, 2.5], ['Limeira', -22.5615, -47.4018, 6], ['Americana', -22.7392, -47.3306, 4],
    ['Nova Odessa', -22.7778, -47.2958, 2.5], ['Sumaré', -22.8210, -47.2660, 3.5], ['Hortolândia', -22.8640, -47.2170, 4], ['Campinas', -22.9056, -47.0596, 9],
    ['Valinhos', -22.9708, -46.9958, 3], ['Vinhedo', -23.0300, -46.9750, 2.8], ['Louveira', -23.0858, -46.9508, 2.5], ['Jundiaí', -23.1888, -46.8845, 6],
    ['Várzea Paulista', -23.2110, -46.8280, 2], ['Campo Limpo Paulista', -23.2067, -46.7850, 2.2], ['Francisco Morato', -23.2817, -46.7430, 2.8], ['Franco da Rocha', -23.3290, -46.7270, 2.5], ['Caieiras', -23.3640, -46.7400, 2.5],
    ['Itaquaquecetuba', -23.4860, -46.3480, 3], ['Suzano', -23.5430, -46.3110, 3], ['Mogi das Cruzes', -23.5220, -46.1880, 5], ['Guararema', -23.4150, -46.0350, 2.5], ['Jacareí', -23.3050, -45.9660, 4],
    ['São José dos Campos', -23.1900, -45.8850, 8], ['Caçapava', -23.1000, -45.7070, 3], ['Taubaté', -23.0260, -45.5550, 5], ['Tremembé', -22.9580, -45.5480, 2], ['Pindamonhangaba', -22.9240, -45.4610, 4],
    ['Campos do Jordão', -22.7300, -45.5830, 4], ['Aparecida', -22.8480, -45.2310, 2.2], ['Guaratinguetá', -22.8160, -45.1930, 3], ['Lorena', -22.7310, -45.1250, 3], ['Cachoeira Paulista', -22.6620, -45.0090, 2.5], ['Cruzeiro', -22.5770, -44.9630, 3.5],
    ['Paranapiacaba', -23.7775, -46.3020, 1.5], ['Cubatão', -23.8850, -46.4250, 3.5], ['Santos', -23.9530, -46.3300, 4], ['São Vicente', -23.9630, -46.3900, 2.5],
    ['Praia Grande', -24.0150, -46.4400, 5], ['Guarujá', -23.9900, -46.2550, 4], ['Bertioga', -23.8500, -46.1350, 3],
    ['Osasco', -23.5325, -46.7917, 4], ['Guarulhos', -23.4640, -46.5320, 5], ['Santo André', -23.6640, -46.5320, 4], ['São Bernardo do Campo', -23.6940, -46.5650, 3.5], ['São Paulo', -23.5505, -46.6339, 16],
  ],
  ...o,
});
