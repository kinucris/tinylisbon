// Roteiros turísticos e o que se ganha com eles. Só dados e contas: sem tela.
// As paradas são os NÚMEROS PERMANENTES das peças (pipeline/pecas.json); o nome ao lado serve de conferência em pipeline/roteiros.mjs,
// que também mede `km` pelo caminho dentro do mapa. O id de um roteiro ou prêmio fica gravado no navegador do jogador: não trocar.
import { T } from './inicio/idioma.js';
export const ROTEIROS = [
  { id: 'santos', mapa: 'estado', pasta: 'santos', img: 'santos', km: 1, meta: 60, motivo: 'cafe', selo: 'Santos', n: ['Santos do café', 'Coffee in Santos'],
    d: ['Do trem ao porto: a estação aonde o café chegava, o palácio onde ele era negociado e o morro de onde se vê a cidade toda.', 'From train to port: the station where the coffee arrived, the palace where it was traded and the hill that overlooks the whole city.'],
    p: [[136, 'Estação do Valongo'], [137, 'Museu do Café'], [138, 'Monte Serrat']] },
  { id: 'cafe', mapa: 'estado', pasta: 'ribeiraopreto', img: 'ribeiraopreto', km: 363, motivo: 'arvore', selo: 'Caminho do Café', n: ['Caminho do Café', 'The Coffee Route'],
    d: ['Da terra roxa de Ribeirão Preto ao porto, descendo com o café pelas fazendas, pelas estações e pela serra.', 'From the red soil of Ribeirão Preto down to the port, following the coffee past farms, stations and the mountains.'],
    p: [[259, 'Museu do Café Francisco Schmidt'], [102, 'Fazenda Ibicaba'], [110, 'Estação Cultura'], [126, 'Museu da Companhia Paulista'], [49, 'Estação da Luz'], [131, 'Vila de Paranapiacaba'], [137, 'Museu do Café']] },
  { id: 'ferrovia', mapa: 'estado', pasta: 'saopaulo', img: 'doiscorregos', km: 317, motivo: 'estacao', selo: 'Estrada de Ferro', n: ['Estrada de Ferro', 'The Railway Line'],
    d: ['Da Luz a Bauru, de estação em estação, pela linha que levou as cidades para o interior.', 'From Luz to Bauru, station by station, along the line that carried towns into the countryside.'],
    p: [[49, 'Estação da Luz'], [127, 'Estação de Jundiaí'], [110, 'Estação Cultura'], [97, 'Estação de Rio Claro'], [1, 'Estação Ferroviária de Dois Córregos'], [13, 'Estação Ferroviária de Jaú'], [32, 'Estação Ferroviária de Bauru']] },
  { id: 'litoral', mapa: 'estado', pasta: 'litoralnorte', img: 'litoralnorte', km: 429, motivo: 'onda', selo: 'Litoral', n: ['Litoral Paulista', 'The São Paulo Coast'],
    d: ['A costa inteira, de Ubatuba a Cananéia: praias, fortes, conventos e a serra sempre ao lado.', 'The whole coastline, from Ubatuba to Cananéia: beaches, forts, convents and the mountains always alongside.'],
    p: [[328, 'Sobradão do Porto'], [325, 'Santo Antônio de Caraguatatuba'], [322, 'Convento de São Sebastião'], [157, 'Forte São João de Bertioga'], [155, 'Praia das Pitangueiras'], [144, 'Jardins da orla'], [239, 'Convento de Itanhaém'], [242, 'Ruínas do Abarebebê'], [336, 'Basílica do Bom Jesus de Iguape'], [338, 'Cananéia']] },
  { id: 'fe', mapa: 'estado', pasta: 'saopaulo', img: 'valedoparaiba', km: 179, motivo: 'cupula', selo: 'Caminho da Fé', n: ['Caminho da Fé', 'The Path of Faith'],
    d: ['Da Catedral da Sé à Basílica de Aparecida. O caminho a pé que tem este nome passa por Minas Gerais; este voa pelo Vale do Paraíba.', 'From São Paulo Cathedral to the Basilica of Aparecida. The walking trail of the same name crosses Minas Gerais; this one flies along the Paraíba Valley.'],
    p: [[36, 'Catedral da Sé'], [83, 'Catedral de Guarulhos'], [181, 'Porto Itaguaçu'], [182, 'Casa de Frei Galvão'], [180, 'Basílica Velha'], [179, 'Basílica de Aparecida']] },
  { id: 'historicas', mapa: 'estado', pasta: 'sorocaba', img: 'sorocaba', km: 482, motivo: 'casario', selo: 'Cidades Históricas', n: ['Cidades Históricas', 'Historic Towns'],
    d: ['Casarões, tropeiros, bandeirantes e barões do café, de Itu até Bananal, quase na divisa com o Rio.', 'Old mansions, mule drivers, explorers and coffee barons, from Itu to Bananal, almost at the border with Rio.'],
    p: [[197, 'Museu Republicano de Itu'], [732, 'Santana de Parnaíba'], [37, 'Pátio do Colégio'], [131, 'Vila de Paranapiacaba'], [751, 'São Luiz do Paraitinga'], [748, 'São José do Barreiro'], [382, 'Bananal']] },
  { id: 'aeroportos', mapa: 'estado', pasta: 'campinas', img: 'campinas', km: 194, meta: 600, motivo: 'aviao', selo: 'Aeroportos', n: ['Aeroportos de São Paulo', 'São Paulo Airports'],
    d: ['De pista em pista: Viracopos, Campo de Marte, Congonhas, Guarulhos e a fábrica dos aviões brasileiros.', 'From runway to runway: Viracopos, Campo de Marte, Congonhas, Guarulhos and the factory of Brazil’s own aircraft.'],
    p: [[119, 'Aeroporto de Viracopos'], [77, 'Campo de Marte'], [72, 'Aeroporto de Congonhas'], [84, 'Aeroporto de Guarulhos'], [163, 'Embraer']] },
  { id: 'volta', mapa: 'estado', pasta: 'saopaulo', img: 'prudente', km: 3277, motivo: 'torre', selo: 'Volta ao Estado', n: ['Volta ao Estado de São Paulo', 'Around São Paulo State'],
    d: ['A viagem mais longa do jogo: do mar ao rio Paraná e de volta à capital. Pode ser feita aos poucos; o progresso fica guardado.', 'The longest trip in the game: from the sea to the Paraná River and back to the capital. Take it bit by bit; your progress is kept.'],
    p: [[36, 'Catedral da Sé'], [179, 'Basílica de Aparecida'], [328, 'Sobradão do Porto'], [144, 'Jardins da orla'], [338, 'Cananéia'], [195, 'Estação de Sorocaba'], [229, 'Estação de Ourinhos'], [292, 'Orla de Presidente Epitácio'], [236, 'Museu do Ferroviário de Araçatuba'], [280, 'Estação de Santa Fé do Sul'], [262, 'Relógio do Sol de Franca'], [110, 'Estação Cultura'], [64, 'Monumento à Independência']] },
  { id: 'lisboa', mapa: 'lisboa', pasta: 'lisboa', img: 'lisboa', km: 9, meta: 150, motivo: 'bonde', selo: 'Colinas e Tejo', n: ['Das colinas ao Tejo', 'From the Hills to the Tagus'],
    d: ['Lisboa do alto: o miradouro, o castelo, a Sé, a Baixa e, rio abaixo, os Jerónimos e a Torre de Belém.', 'Lisbon from above: the viewpoint, the castle, the cathedral, downtown and, downriver, the Jerónimos and Belém Tower.'],
    p: [[9, 'Miradouro da Senhora do Monte'], [4, 'Castelo de São Jorge'], [5, 'Sé de Lisboa'], [0, 'Praça do Comércio'], [3, 'Elevador de Santa Justa'], [13, 'Basílica da Estrela'], [19, 'Mosteiro dos Jerónimos'], [20, 'Torre de Belém']] },
];
export const roteiro = id => ROTEIROS.find(r => r.id === id);

// Prêmios. `de` diz como se ganha: r = roteiro terminado, c = conquista. Sem `de`, é de todos.
// pintura: f fuselagem e faixas, w asas. fumaca: uma faixa por cor. moldura: desenhada em jogo/postal.js.
export const PREMIOS = {
  pintura: {
    classica: { n: ['Clássica', 'Classic'], f: '#c0392b', w: '#f2e3b3' },
    cafe: { n: ['Café com leite', 'Coffee and milk'], f: '#6f3f22', w: '#ead0a4', de: ['r', 'cafe'] },
    ferro: { n: ['Maria-fumaça', 'Steam engine'], f: '#2b2e33', w: '#c8472f', de: ['r', 'ferrovia'] },
    escola: { n: ['Avião-escola', 'Training plane'], f: '#f08a1d', w: '#fff7e6', de: ['r', 'aeroportos'] },
    mar: { n: ['Mar aberto', 'Open sea'], f: '#1f6f9f', w: '#e8f5f8', de: ['c', 'litoral'] },
    campo: { n: ['Verde campo', 'Field green'], f: '#3c6f35', w: '#f3e9a6', de: ['c', 'interior'] },
    ouro: { n: ['Dourada', 'Golden'], f: '#c99a12', w: '#ffe27a', de: ['r', 'volta'] },
  },
  fumaca: {
    nenhuma: { n: ['Sem fumaça', 'No smoke'], c: [] },
    branca: { n: ['Branca', 'White'], c: ['#ffffff'], de: ['c', 'dez'] },
    azul: { n: ['Azul do mar', 'Sea blue'], c: ['#6fc3e8'], de: ['r', 'litoral'] },
    vermelha: { n: ['Vermelha', 'Red'], c: ['#e4553d'], de: ['c', 'relogio'] },
    paulista: { n: ['Preta, branca e vermelha', 'Black, white and red'], c: ['#23211d', '#ffffff', '#c8342b'], de: ['c', 'km'] },
    ouro: { n: ['Dourada', 'Golden'], c: ['#f7c613'], de: ['c', 'cem'] },
    arco: { n: ['Arco-íris', 'Rainbow'], c: ['#e4553d', '#f59b2a', '#f7d53a', '#5fb85a', '#4a9fdc', '#8e5bc0'], de: ['c', 'roteiros'] },
  },
  moldura: {
    simples: { n: ['Simples', 'Plain'] },
    cafe: { n: ['Grãos de café', 'Coffee beans'], de: ['r', 'santos'] },
    vitral: { n: ['Vitral', 'Stained glass'], de: ['r', 'fe'] },
    colonial: { n: ['Janela colonial', 'Colonial window'], de: ['r', 'historicas'] },
    azulejo: { n: ['Azulejo', 'Azulejo tiles'], de: ['r', 'lisboa'] },
  },
};
export const TIPO = { pintura: ['Pintura', 'Paint'], fumaca: ['Fumaça', 'Smoke'], moldura: ['Moldura de cartão', 'Postcard frame'] };
// o que um roteiro ou uma conquista dá: [tipo, id, prêmio]
export const premiosDe = (k, id) => Object.entries(PREMIOS).flatMap(([t, l]) => Object.entries(l).filter(([, p]) => p.de && p.de[0] === k && p.de[1] === id).map(([i, p]) => [t, i, p]));
// M: progresso.missoes(). Tem quando o roteiro terminou ou a conquista foi registrada.
export const tem = (M, p) => !p.de || !!(p.de[0] === 'r' ? M.rot[p.de[1]]?.fim : M.conq[p.de[1]]);
export const emUso = (M, t) => { const p = PREMIOS[t][M.usa[t]], base = Object.keys(PREMIOS[t])[0]; return p && tem(M, p) ? M.usa[t] : base; };
export const feitas = (M, r) => (M.rot[r.id]?.p || []).filter(i => r.p.some(q => q[0] === i)).length;
export const kmTexto = r => `${T('cerca de ', 'about ')}${r.km} km`;
// sem parar para ler: cruzeiro nos trechos longos, passo normal perto das paradas (o ritmo do piloto automático em 10×, ou 4× em Lisboa)
export const minutos = r => Math.max(2, Math.round((r.km * 1000 / (r.mapa === 'lisboa' ? 190 : 480) + r.p.length * 32) / 60));
