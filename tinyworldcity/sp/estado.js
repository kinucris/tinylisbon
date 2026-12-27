// Tiny World — o mapa contínuo de São Paulo, de Araçatuba e Barretos a Cruzeiro e a Peruíbe. As páginas doiscorregos/,
// campinas/, saopaulo/, santos/, valedoparaiba/, sorocaba/, araraquara/, marilia/, ribeiraopreto/, circuitodasaguas/, riopreto/, prudente/, botucatu/, litoralnorte/ e valedoribeira/ são entradas para este mesmo mapa: só muda onde se começa.
import { PLACES as DOIS_CORREGOS } from '../doiscorregos/lugares.js';
import { PLACES as SAO_PAULO } from '../saopaulo/lugares.js';
import { NOVOS } from './novos.js';
import { LITORAL } from './litoral.js';
import { VALE } from './vale.js';
import { SOROCABA } from './sorocaba.js';
import { CENTRAL } from './central.js';
import { OESTE } from './oeste.js';
import { SUL } from './sul.js';
import { RESTO } from './resto.js';
import { MUNICIPIOS, CIDADES } from './municipios.js';
import { landmarkObjects as marcosInterior } from '../doiscorregos/monumentos.js';
import { landmarkObjects as marcosCapital } from '../saopaulo/monumentos.js';
import { landmarkObjects as marcosCaminho } from './monumentos.js';

// a ordem não pode mudar: a coleção é gravada pela posição. 0–35 grãos, 36–92 pisos, daí em diante os novos
const PLACES = [...DOIS_CORREGOS, ...SAO_PAULO.map(([n, a, b, t]) => [n, a, b, t, 'piso']), ...NOVOS, ...LITORAL, ...VALE, ...SOROCABA, ...CENTRAL, ...OESTE, ...SUL, ...RESTO, ...MUNICIPIOS];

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
  pilotos: ['Tropeiro', 'Curió', 'Bem-te-vi', 'Ferroviário', 'Cafeicultor', 'Sabiá', 'Tucano', 'Violeiro', 'Maquinista', 'João-de-barro', 'Bandeirante', 'Garoa', 'Motoboy', 'Metalúrgico', 'Feirante', 'Sambista', 'Capivara do Pinheiros', 'Caiçara', 'Estivador', 'Guará-vermelho', 'Romeiro', 'Aviador', 'Jeca', 'Peão', 'Boiadeiro', 'Paleontólogo', 'Seresteiro', 'Pescador'],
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
    ['Barueri', -23.5110, -46.8760, 3], ['Carapicuíba', -23.5235, -46.8407, 2.5], ['Jandira', -23.5282, -46.9020, 1.5], ['Itapevi', -23.5489, -46.9339, 2.5], ['Cotia', -23.6039, -46.9189, 3], ['São Roque', -23.5305, -47.1355, 3], ['Mairinque', -23.5401, -47.1846, 2],
    ['Alumínio', -23.5320, -47.2590, 2], ['Votorantim', -23.5440, -47.4400, 2.2], ['Sorocaba', -23.5003, -47.4583, 7], ['Itu', -23.2638, -47.2998, 4], ['Salto', -23.1990, -47.2914, 2.8], ['Indaiatuba', -23.0908, -47.2181, 4.5],
    ['Santa Bárbara d’Oeste', -22.7543, -47.4138, 3.5], ['Piracicaba', -22.7252, -47.6493, 6],
    ['São Carlos', -22.0180, -47.8912, 5], ['Ibaté', -21.9562, -48.0008, 2], ['Américo Brasiliense', -21.7297, -48.1052, 2], ['Araraquara', -21.7887, -48.1773, 5.5], ['Matão', -21.6034, -48.3661, 3.5], ['Santa Ernestina', -21.4630, -48.3900, 1.2], ['Taquaritinga', -21.4064, -48.5056, 3], ['Monte Alto', -21.2655, -48.4971, 3], ['Bebedouro', -20.9491, -48.4791, 3.5], ['Colina', -20.7114, -48.5387, 2], ['Barretos', -20.5531, -48.5698, 5],
    ['Piratininga', -22.4136, -49.1351, 2], ['Duartina', -22.4146, -49.4084, 2], ['Garça', -22.2126, -49.6548, 3], ['Vera Cruz', -22.2213, -49.8243, 1.8], ['Marília', -22.2172, -49.9500, 6], ['Assis', -22.6621, -50.4206, 4], ['Cândido Mota', -22.7435, -50.3892, 2.2], ['Palmital', -22.7864, -50.2199, 2.2], ['Ourinhos', -22.9778, -49.8682, 4.5],
    ['Avaí', -22.1510, -49.3310, 1.5], ['Presidente Alves', -22.1000, -49.4380, 1.5], ['Pirajuí', -21.9958, -49.4550, 2.2], ['Guarantã', -21.8960, -49.5900, 1.5], ['Cafelândia', -21.8054, -49.6031, 2], ['Lins', -21.6742, -49.7519, 4], ['Guaiçara', -21.6214, -49.7965, 1.5], ['Promissão', -21.5405, -49.8575, 2.5], ['Avanhandava', -21.4603, -49.9465, 1.8], ['Penápolis', -21.4192, -50.0766, 3], ['Birigui', -21.2908, -50.3414, 4], ['Araçatuba', -21.2080, -50.4390, 5.5],
    ['Mongaguá', -24.0959, -46.6234, 3], ['Itanhaém', -24.1833, -46.7896, 5], ['Peruíbe', -24.3218, -46.9977, 4],
    ['Sertãozinho', -21.1376, -47.9914, 5], ['Ribeirão Preto', -21.1776, -47.8101, 8], ['Jardinópolis', -21.0255, -47.7707, 3], ['Cravinhos', -21.3403, -47.7294, 2.5], ['Brodowski', -20.9862, -47.6579, 2], ['Batatais', -20.8929, -47.5921, 3.5], ['São Simão', -21.4799, -47.5523, 1.8], ['Porto Ferreira', -21.8529, -47.4795, 3], ['Santa Rita do Passa Quatro', -21.7104, -47.4778, 2], ['Pirassununga', -21.998, -47.4281, 4], ['Franca', -20.5382, -47.401, 8], ['Leme', -22.1845, -47.3853, 4.5], ['Araras', -22.3572, -47.3839, 5], ['Tambaú', -21.7029, -47.2703, 2], ['Casa Branca', -21.7743, -47.0852, 2.5], ['Holambra', -22.6332, -47.0545, 1.8], ['Jaguariúna', -22.7037, -46.9851, 3.5], ['Aguaí', -22.0592, -46.9794, 2.5], ['Mogi Mirim', -22.4331, -46.9582, 4.5], ['Estiva Gerbi', -22.2746, -46.9525, 1.8], ['Mogi Guaçu', -22.3722, -46.9425, 5.5], ['Santo Antônio de Posse', -22.6053, -46.9197, 2], ['São João da Boa Vista', -21.9694, -46.7991, 4.5],
    ['Pedreira', -22.7413, -46.8948, 3], ['Amparo', -22.7011, -46.7644, 3.5], ['Serra Negra', -22.6126, -46.7, 2.5], ['Águas de Lindóia', -22.4719, -46.6291, 2], ['Pinhalzinho', -22.7824, -46.5902, 1.8], ['Atibaia', -23.1177, -46.5548, 5.5], ['Bragança Paulista', -22.952, -46.5419, 6], ['Socorro', -22.5903, -46.5249, 3],
    ['Santa Fé do Sul', -20.2106, -50.9271, 2.5], ['Jales', -20.2672, -50.5492, 3], ['Fernandópolis', -20.2826, -50.2501, 3.5], ['Valentim Gentil', -20.4226, -50.0862, 1.8], ['Votuporanga', -20.4253, -49.972, 4.5], ['Mirassol', -20.8141, -49.5074, 3.5], ['São José do Rio Preto', -20.8126, -49.3804, 8], ['Engenheiro Schmitt', -20.8665, -49.3098, 1.8], ['Cedral', -20.9028, -49.27, 1.8], ['Guapiaçu', -20.7966, -49.2254, 2], ['Uchoa', -20.9511, -49.1713, 1.8], ['Catanduva', -21.1331, -48.9713, 5], ['Olímpia', -20.7366, -48.9106, 3.5], ['Pindorama', -21.1853, -48.9086, 1.8], ['Santa Adélia', -21.2433, -48.8061, 1.8],
    ['Panorama', -21.3612, -51.8574, 1.8], ['Dracena', -21.4836, -51.5334, 3], ['Junqueirópolis', -21.511, -51.4352, 2], ['Pacaembu', -21.5662, -51.2633, 1.8], ['Flórida Paulista', -21.6141, -51.173, 1.8], ['Adamantina', -21.6867, -51.0763, 2.5], ['Lucélia', -21.7211, -51.0188, 2], ['Osvaldo Cruz', -21.7963, -50.8791, 2.5], ['Parapuã', -21.7813, -50.7922, 1.8], ['Tupã', -21.9349, -50.5141, 3.5], ['Pompeia', -22.1088, -50.1721, 2],
    ['Presidente Epitácio', -21.7651, -52.1111, 3], ['Presidente Venceslau', -21.8771, -51.8451, 2.5], ['Santo Anastácio', -21.9747, -51.6527, 2], ['Presidente Bernardes', -22.0065, -51.5543, 1.8], ['Álvares Machado', -22.0764, -51.4722, 2.5], ['Presidente Prudente', -22.1225, -51.3883, 6.5], ['Martinópolis', -22.1462, -51.1709, 2], ['Rancharia', -22.2295, -50.8922, 2.5], ['Paraguaçu Paulista', -22.4203, -50.5792, 3],
    ['Castilho', -20.8702, -51.4906, 2], ['Andradina', -20.8965, -51.3743, 3.5], ['Ilha Solteira', -20.4281, -51.3411, 2], ['Pereira Barreto', -20.6379, -51.1052, 2], ['Mirandópolis', -21.1328, -51.1029, 2.5], ['Valparaíso', -21.223, -50.8666, 2], ['Guararapes', -21.2543, -50.644, 2.5],
    ['Chavantes', -23.0406, -49.7072, 1.8], ['Ipaussu', -23.0544, -49.6264, 1.8], ['Piraju', -23.1938, -49.3843, 2.5], ['Cerqueira César', -23.0353, -49.1651, 2], ['Agudos', -22.472, -48.9884, 2.5], ['Avaré', -23.1045, -48.9259, 4.5], ['Lençóis Paulista', -22.603, -48.8031, 3.5], ['Areiópolis', -22.6758, -48.6674, 1.8], ['São Manuel', -22.7321, -48.5723, 2.5], ['Barra Bonita', -22.4909, -48.5583, 2.5], ['Igaraçu do Tietê', -22.5118, -48.5578, 2], ['Botucatu', -22.888, -48.4411, 5.5], ['Conchas', -23.0134, -48.0078, 1.8], ['Laranjal Paulista', -23.0515, -47.837, 2.5], ['Cerquilho', -23.1627, -47.7434, 3], ['Boituva', -23.2839, -47.6738, 3.5],
    ['Itararé', -24.1145, -49.3352, 3], ['Itapeva', -23.9849, -48.8804, 4], ['Capão Bonito', -24.0049, -48.349, 3], ['Itapetininga', -23.5886, -48.0483, 5.5], ['Tatuí', -23.349, -47.849, 5],
    ['Paraibuna', -23.3864, -45.6627, 2], ['Caraguatatuba', -23.6203, -45.4131, 5], ['São Sebastião', -23.8028, -45.4071, 4], ['Ilhabela', -23.8166, -45.3687, 2.5], ['Ubatuba', -23.4332, -45.0834, 4.5],
    ['Eldorado', -24.5226, -48.1093, 1.8], ['Cananéia', -25.0105, -47.9316, 1.8], ['Pariquera-Açu', -24.7147, -47.8802, 2], ['Registro', -24.4979, -47.8449, 3.5], ['Juquiá', -24.3172, -47.6356, 2], ['Iguape', -24.7043, -47.5564, 2.5], ['Ilha Comprida', -24.7445, -47.5526, 1.8], ['Miracatu', -24.2839, -47.4535, 2], ['Pedro de Toledo', -24.2769, -47.2339, 1.8], ['Itariri', -24.2901, -47.1762, 1.8],
    ['Osasco', -23.5325, -46.7917, 4], ['Guarulhos', -23.4640, -46.5320, 5], ['Santo André', -23.6640, -46.5320, 4], ['São Bernardo do Campo', -23.6940, -46.5650, 3.5], ['São Paulo', -23.5505, -46.6339, 16], ...CIDADES,
  ],
  ...o,
});
