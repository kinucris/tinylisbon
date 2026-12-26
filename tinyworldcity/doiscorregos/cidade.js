// Tiny World — o que é próprio do interior paulista: de Dois Córregos a Bauru, por Jaú e Pederneiras.
import { PLACES } from './lugares.js';
import { landmarkObjects } from './monumentos.js';

export const CITY = {
  nome: 'Dois Córregos', chave: 'tinyworld.doiscorregos', bandeira: 'br',
  inicio: [-22.3686, -48.3808, 1.5],
  lugares: PLACES, monumentos: landmarkObjects,
  item: { um: 'Grão de café', varios: 'grãos de café', icone: '☕', arte: 'cafe', gravacao: 'graos' },
  pilotos: ['Tropeiro', 'Curió', 'Bem-te-vi', 'Ferroviário', 'Cafeicultor', 'Sabiá', 'Tucano', 'Violeiro', 'Maquinista', 'João-de-barro'],
  interior: true, carros: 1300, comboios: 6,
};
