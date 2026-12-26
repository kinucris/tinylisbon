// Tiny World — o que é próprio de São Paulo, com o ABC, Guarulhos e Osasco.
import { PLACES } from './lugares.js';
import { landmarkObjects } from './monumentos.js';

export const CITY = {
  nome: 'São Paulo', chave: 'tinyworld.saopaulo', bandeira: 'br',
  inicio: [-23.5455, -46.6345, 1.5],
  lugares: PLACES, monumentos: landmarkObjects,
  item: { um: 'Piso paulista', varios: 'pisos paulistas', icone: '⬛', arte: 'piso', gravacao: 'pisos' },
  pilotos: ['Bandeirante', 'Garoa', 'Sabiá-laranjeira', 'Motoboy', 'Metalúrgico', 'Feirante', 'Sambista', 'Pombo da Sé', 'Capivara do Pinheiros', 'Paulistano'],
  interior: true, carros: 3200, comboios: 24,
};
