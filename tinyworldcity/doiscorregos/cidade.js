// Tiny World — entrada por Dois Córregos no mapa contínuo de São Paulo.
import { estado } from '../sp/estado.js';

export const CITY = estado({
  nome: 'Dois Córregos', inicio: [-22.3686, -48.3808, 1.5],
  antigo: { lon0: -48.3803, lat0: -22.3658, kx: 102945.76718402382, ky: 110574 },   // origem dos links de quando este mapa era só dela
});
