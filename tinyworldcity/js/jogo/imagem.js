// O que a foto do modo cinema e o cartão-postal têm em comum: desenhar a cena, o efeito maquete, os créditos e entregar o arquivo.
// Tudo acontece neste navegador; nenhuma imagem sobe para a internet.
import { T } from '../inicio/idioma.js';
import { url } from '../inicio/dados.js';
export const FONTE = 'ui-rounded, "SF Pro Rounded", Nunito, system-ui, -apple-system, "Segoe UI", sans-serif';
// os créditos das licenças. Vão em toda imagem e não têm botão para tirar.
export const creditos = CONT => T('Mapa © colaboradores do OpenStreetMap (openstreetmap.org/copyright)', 'Map © OpenStreetMap contributors (openstreetmap.org/copyright)') + (CONT ? T(', Overture Maps, Google Open Buildings e Microsoft', ', Overture Maps, Google Open Buildings and Microsoft') : '') + T(' · Relevo © Copernicus, DLR/Airbus, ESA', ' · Terrain © Copernicus, DLR/Airbus, ESA') + (CONT ? T(' · Solo © ESA WorldCover 2021', ' · Land cover © ESA WorldCover 2021') : '');
export function linhas(g, t, larg) { const l = ['']; for (const w of t.split(' ')) { const c = (l.at(-1) + ' ' + w).trim(); if (l.at(-1) && g.measureText(c).width > larg) l.push(w); else l[l.length - 1] = c; } return l; }

const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// as cores mais vivas do efeito maquete (o mesmo do CSS: saturate 1.3, contrast 1.04), feitas à mão porque nem todo navegador filtra em canvas
function aviva(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const l = d[i] * .213 + d[i + 1] * .715 + d[i + 2] * .072; for (let k = 0; k < 3; k++) d[i + k] = ((l + (d[i + k] - l) * 1.3) - 128) * 1.04 + 128; } g.putImageData(im, 0, 0);
}
function desfoca(g, x, y, w, h, r) {
  const f = Math.max(2, r), a = novo(Math.ceil(w / f), Math.ceil(h / f)), b = novo(w, h), ga = a.getContext('2d'), gb = b.getContext('2d'), alt = h * .36;
  ga.imageSmoothingQuality = gb.imageSmoothingQuality = 'high'; ga.drawImage(g.canvas, x, y, w, h, 0, 0, a.width, a.height); gb.drawImage(a, 0, 0, w, h);
  const m = gb.createLinearGradient(0, 0, 0, h), p = alt / h; m.addColorStop(0, '#000'); m.addColorStop(p * .3, '#000'); m.addColorStop(p, '#0000'); m.addColorStop(1 - p, '#0000'); m.addColorStop(1 - p * .3, '#000'); m.addColorStop(1, '#000');
  gb.globalCompositeOperation = 'destination-in'; gb.fillStyle = m; gb.fillRect(0, 0, w, h); g.drawImage(b, x, y);
}
// põe a cena em g, no retângulo x, y, w, h. p: nível do desenho; n: quantos pixels da imagem por pixel do desenho (inteiro, para ficar nítido).
// Devolve quantos pedaços do mapa ainda faltam.
let baixo = null;
export function pinta(J, g, { x, y, w, h, X, Y, p, n, maquete, onde }) {
  if (!baixo) { baixo = novo(1, 1); baixo.getContext('2d', { willReadFrequently: true }); } const W = Math.ceil(w / n), H = Math.ceil(h / n), falta = J.cena(baixo, { X, Y, p, W, H, onde }); if (maquete) aviva(baixo);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(baixo, x, y, W * n, H * n); if (maquete) desfoca(g, x, y, w, h, Math.max(4, w / 200)); g.restore(); return falta;
}
export const solta = () => { baixo = null; };

export const arquivo = c => new Promise((r, e) => c.toBlob(b => b ? r(b) : e(new Error('imagem')), 'image/png'));
export const nomeDoArquivo = s => `tiny-world-${s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`;
export function baixa(b, nome) { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = nome; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
export const podeEnviar = () => { try { return !!navigator.canShare?.({ files: [new File([new Blob(['x'], { type: 'image/png' })], 'a.png', { type: 'image/png' })] }); } catch (e) { return false; } };
export async function envia(b, nome, text) { try { await navigator.share({ files: [new File([b], nome, { type: 'image/png' })], text }); return true; } catch (e) { return e.name === 'AbortError'; } }

// um SVG com largura e altura escritas: sem elas, o Firefox não desenha em canvas
export function svg(t, w, h) { return new Promise((r, e) => { const i = new Image(); i.onload = () => r(i); i.onerror = e; i.src = 'data:image/svg+xml,' + encodeURIComponent(t.replace('<svg ', `<svg ${t.includes('xmlns=') ? '' : 'xmlns="http://www.w3.org/2000/svg" '}width="${w}" height="${h}" `)); }); }
let marca = null;
export const logo = () => marca ||= fetch(url('img/logo.svg')).then(r => r.text()).then(t => svg(t, 712, 184)).catch(() => { marca = null; return null; });

// foto do modo cinema: exatamente o que está na tela, em pixels inteiros, com os créditos no canto
export async function foto(J) {
  const { cam, S } = J, p = J.nivel(cam.z), s = cam.z / p, W = Math.round(innerWidth / s), H = Math.round(innerHeight / s), n = Math.max(1, Math.round(Math.max(1920 / Math.max(W, H), s * Math.min(2, devicePixelRatio || 1))));
  const c = novo(W * n, H * n), g = c.getContext('2d'), X = cam.X, Y = cam.Y, fim = performance.now() + 9000;
  while (pinta(J, g, { x: 0, y: 0, w: c.width, h: c.height, X, Y, p, n, maquete: S.tilt }) && performance.now() < fim) await new Promise(r => setTimeout(r, 40));
  const f = Math.max(13, Math.round(Math.min(c.width, c.height) / 72)); g.font = `600 ${f}px ${FONTE}`; const l = linhas(g, creditos(J.CONT), c.width * .94), lg = Math.max(...l.map(t => g.measureText(t).width)), a = f * 1.35;
  g.fillStyle = '#16364ad9'; g.fillRect(c.width - lg - f * 1.4, c.height - l.length * a - f * .5, lg + f * 1.4, l.length * a + f * .5); g.fillStyle = '#fff'; g.textAlign = 'right'; g.textBaseline = 'middle';
  l.forEach((t, i) => g.fillText(t, c.width - f * .7, c.height - (l.length - i - .5) * a - f * .2)); return arquivo(c);
}
