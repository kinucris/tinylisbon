// Tiny World — o que é próprio de Lisboa. O motor em ../js lê este ficheiro.
import { PLACES } from './lugares.js';
import { landmarkObjects } from './monumentos.js';

export const CITY = {
  nome: 'Lisboa', chave: 'tinylisbon', bandeira: 'pt',
  inicio: [38.7085, -9.1372, 1.5],
  lugares: PLACES, monumentos: landmarkObjects,
  item: { um: 'Azulejo', varios: 'azulejos', icone: '🔷', arte: 'azulejo', gravacao: 'azulejos' },
  pilotos: ['Gaivota', 'Andorinha', 'Pardal', 'Cacilheiro', 'Varina', 'Fadista', 'Alfacinha', 'Calceteiro', 'Guarda-rios', 'Pombo-correio'],
  carros: 2200, comboios: 26, eletrico: '28E',
};
