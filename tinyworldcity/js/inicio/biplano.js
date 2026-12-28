// O biplano do jogo (../aircraft.js) desenhado fora do mapa: atlas, passaporte e "Como jogar".
import { drawAircraft, setFlag } from '../aircraft.js';
import { pontos } from './pixel.js';
const N = 76, tela = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = tela.getContext('2d');
const T = (a, b, c) => [a - b, (a + b) / 2 - c * 1.15];
// (dx, dy) é a direção na tela; o jogo voa em coordenadas do chão, por isso a conta ao contrário
export function biplano(ctx, px, py, dx, dy, esc = 2, t = 0, inclina = 0, tipo = 'biplano') {
  const x = dy + dx / 2, y = dy - dx / 2, n = Math.hypot(x, y) || 1;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, N, N); g.translate(N / 2, N / 2 + 2);
  const f = setFlag('br'); drawAircraft(g, T, tipo, 0, 0, 0, x / n, y / n, inclina, 0, t, 0, false, 1); setFlag(f);      // o jogo em Lisboa fica com a bandeira dele
  ctx.imageSmoothingEnabled = false; ctx.drawImage(tela, Math.round(px - N * esc / 2), Math.round(py - N * esc / 2), N * esc, N * esc);
}
export function ilustra() {
  const im = new Image(); im.onload = () => document.querySelectorAll('[data-ilu]').forEach(cv => {
    const c = cv.getContext('2d'), n = +cv.dataset.ilu, W = 280, H = 150; c.imageSmoothingEnabled = false; c.drawImage(im, (n - 1) * W, 0, W, H, 0, 0, W, H);
    if (n === 1) { c.fillStyle = '#16364a'; c.beginPath(); c.arc(140, 58, 21, Math.PI * .85, Math.PI * .15); c.lineTo(140, 104); c.fill(); c.fillStyle = '#f7c613'; c.beginPath(); c.arc(140, 57, 10, 0, 7); c.fill(); c.fillStyle = 'rgba(22,54,74,.35)'; c.fillRect(130, 105, 20, 4); }
    if (n === 2) { c.fillStyle = '#fffdf7'; for (let x = 6; x < 122; x += 13) c.fillRect(x, 108 - x * .22 | 0, 7, 3); biplano(c, 158, 70, 1, -.22, 1.7, .02, -.2); }
    if (n === 3) { c.fillStyle = '#ffd640'; for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; c.fillRect(140 + Math.cos(a) * 82 | 0, 84 + Math.sin(a) * 41 | 0, 4, 4); } c.fillStyle = 'rgba(120,180,255,.6)'; c.fillRect(139, 78, 3, 40); c.fillStyle = '#f4c430'; c.fillRect(117, 34, 46, 46); c.fillStyle = '#f7f4ea'; c.fillRect(121, 38, 38, 38); c.fillStyle = '#6f3f22'; c.beginPath(); c.ellipse(140, 57, 12, 16, 0, 0, 7); c.fill(); c.fillStyle = '#d9b98a'; c.fillRect(138, 43, 3, 28); c.fillStyle = '#16364a'; c.fillRect(178, 22, 82, 34); c.fillStyle = '#f7c613'; for (const [x, y] of pontos('+100').px) c.fillRect(184 + x * 3, 29 + y * 3, 3, 3); }
  }); im.src = new URL('../../img/passos.webp', import.meta.url).href;
}
