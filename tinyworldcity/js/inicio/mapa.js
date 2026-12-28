// Mapa do estado num <canvas>, com o norte para cima. A base é uma imagem só (290 KB, ou 65 KB no celular); de perto entram
// os quadros do minimapa que o jogo já tem (sp/data/m), girados aqui mesmo: nenhum dado repetido.
import { biplano } from './biplano.js';
import { url } from './dados.js';
import { T, aoMudar } from './idioma.js';
const BX = -760, BY = -560, BW = 1240, BH = 1010, M = { x: -558, y: -420, e: 8 };     // km; e = pixels por km do minimapa
const GRANDES = 'São Paulo|Campinas|Santos|Ribeirão Preto|São José do Rio Preto|Bauru|Sorocaba|São José dos Campos|Presidente Prudente|Marília|Araçatuba|Franca|Araraquara|Piracicaba|Botucatu|Registro|Ubatuba|Dois Córregos|Barretos|Itapeva|Jales|Ourinhos|Andradina|Cananéia|Aparecida|Cruzeiro|Dracena|São Carlos|Jundiaí|Itapetininga'.split('|');
const PAPEL = [222, 206, 170];
// o quadro do minimapa traz papel onde ainda não há cidade: fica transparente, para se ver o estado por baixo
function vaza(q) {
  const t = Object.assign(document.createElement('canvas'), { width: q.width, height: q.height }), g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(q, 0, 0);
  const d = g.getImageData(0, 0, q.width, q.height), a = d.data, [r, v, b] = PAPEL; for (let i = 0; i < a.length; i += 4) if (a[i] === r && a[i + 1] === v && a[i + 2] === b) a[i + 3] = 0;
  g.putImageData(d, 0, 0); return t;
}
export class Mapa {
  constructor(cv, D, o = {}) {
    Object.assign(this, { cv, D, c: cv.getContext('2d'), s: 1, cx: -160, cy: -60, sel: null, sobre: null, q: new Map(), rotulos: true, gesto: true, pad: [20, 20, 20, 20] }, o);
    this.img = new Image(); this.img.onload = () => this.pinta(); this.img.src = url(`img/mapa${innerWidth <= 900 ? '-p' : ''}.webp`); aoMudar(() => this.pinta());
    this.uf = new Path2D(D.uf); this.ha = new Set(D.quadros); this.ordem = [...D.mun].sort((a, b) => this.peso(b) - this.peso(a));
    new ResizeObserver(() => { this.mede(); if (!this.mexeu) this.tudo(true, true); this.pinta(); }).observe(cv); this.mede(); this.tudo(true, true);
    if (this.gesto) this.liga();
    let vis = true; new IntersectionObserver(e => { vis = e[0].isIntersecting; }).observe(cv);
    const laco = ms => { requestAnimationFrame(laco); if (vis && (this.anim || this.rota && !quieto())) this.pinta(ms); }; requestAnimationFrame(laco);
  }
  peso(m) { const g = GRANDES.indexOf(m.n); return (g < 0 ? 0 : 100 - g) + m.pecas.length; }
  mede() { this.W = this.cv.clientWidth; this.H = this.cv.clientHeight; this.dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = this.W * this.dpr; this.cv.height = this.H * this.dpr; }
  // enquadra uma caixa em km dentro da área livre (pad: cima, direita, baixo, esquerda)
  caixa(x0, y0, x1, y1, ja) { const [a, b, c, d] = this.pad, w = this.W - b - d, h = this.H - a - c, s = Math.min(w / (x1 - x0), h / (y1 - y0)); this.para((x0 + x1) / 2 - (d + w / 2 - this.W / 2) / s, (y0 + y1) / 2 - (a + h / 2 - this.H / 2) / s, s, ja); }
  // o estado todo; em tela estreita, `perto` abre no leste, enchendo a altura, para as cidades não ficarem miúdas
  tudo(ja, perto) { this.min = null; const [a, b, c, d] = this.pad, w = this.W - b - d, h = this.H - a - c, s1 = Math.min(w / 915, h / 610); if (perto && this.W <= 900 && w < h * 1.5) this.caixa(252 - w / h * 610, -416, 252, 194, ja); else this.caixa(-663, -416, 252, 194, ja); this.min = s1 * .85; }
  para(x, y, s, ja) { if (ja) { this.cx = x; this.cy = y; this.s = s; this.anim = null; this.pinta(); } else if (quieto()) return this.para(x, y, s, true); else this.anim = { x0: this.cx, y0: this.cy, s0: this.s, x1: x, y1: y, s1: s, t: 0, a: performance.now() }; }
  foca(m, s = 5) { this.mexeu = true; const [a, b, c, d] = this.pad; s = Math.max(s, this.s); this.para(m.x / 1000 - (d - b) / 2 / s, m.y / 1000 - (a - c) / 2 / s, s); }
  zoom(f, px = this.W / 2, py = this.H / 2) { this.mexeu = true; const s = Math.max(this.min, Math.min(40, this.s * f)), x = this.cx + (px - this.W / 2) / this.s, y = this.cy + (py - this.H / 2) / this.s; this.para(x - (px - this.W / 2) / s, y - (py - this.H / 2) / s, s, true); }
  anda(dx, dy) { this.mexeu = true; this.para(Math.max(-900, Math.min(500, this.cx + dx / this.s)), Math.max(-650, Math.min(450, this.cy + dy / this.s)), this.s, true); }
  X(x) { return (x - this.cx) * this.s + this.W / 2; } Y(y) { return (y - this.cy) * this.s + this.H / 2; }
  em(px, py, r = 14) { let b = null, d = r * r; for (const m of this.D.mun) { const a = (this.X(m.x / 1000) - px) ** 2 + (this.Y(m.y / 1000) - py) ** 2; if (a < d) { d = a; b = m; } } return b; }
  escolhe(m, foca = true) { this.rota = m && m.sp ? { de: this.aviao || this.D.nome('São Paulo'), m, t0: performance.now() } : null; this.sel = m; if (m && m.sp && foca) this.foca(m); this.pinta(); }
  liga() {
    const cv = this.cv, p = new Map(); let ini = null, dist = 0;
    const pos = e => { const r = cv.getBoundingClientRect(); const k = this.W / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); p.set(e.pointerId, pos(e)); ini = pos(e); if (p.size === 2) { const [a, b] = [...p.values()]; dist = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', e => {
      const q = pos(e), a = p.get(e.pointerId);
      if (!a) { const m = this.em(...q); if (m !== this.sobre) { this.sobre = m; cv.style.cursor = m ? 'pointer' : 'grab'; this.pinta(); } return; }
      p.set(e.pointerId, q);
      if (p.size === 2) { const [u, v] = [...p.values()], d = Math.hypot(u[0] - v[0], u[1] - v[1]); if (dist) this.zoom(d / dist, (u[0] + v[0]) / 2, (u[1] + v[1]) / 2); dist = d; ini = null; return; }
      if (ini && Math.hypot(q[0] - ini[0], q[1] - ini[1]) < 5) return; ini = null; this.mexeu = true;
      this.para(Math.max(-900, Math.min(500, this.cx - (q[0] - a[0]) / this.s)), Math.max(-650, Math.min(450, this.cy - (q[1] - a[1]) / this.s)), this.s, true);
    });
    const sai = e => { p.delete(e.pointerId); if (p.size < 2) dist = 0; if (ini && e.type === 'pointerup') { const m = this.em(...ini, e.pointerType === 'touch' ? 26 : 14); if (m) this.aoEscolher?.(m); } ini = null; };
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, sai);
    cv.addEventListener('dblclick', e => this.zoom(2, ...pos(e)));
    if (this.roda) cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), ...pos(e)); }, { passive: false });
  }
  quadros() {
    const c = this.c, s = this.s, e = M.e, v = (px, py) => { const x = this.cx + (px - this.W / 2) / s, y = this.cy + (py - this.H / 2) / s; return [(x - y - M.x) * e, ((x + y) / 2 - M.y) * e]; };
    const k = [v(0, 0), v(this.W, 0), v(0, this.H), v(this.W, this.H)], us = k.map(a => a[0]), vs = k.map(a => a[1]);
    // pixel (u, v) do minimapa → x = v/e + my + (u/e + mx)/2, y = v/e + my − (u/e + mx)/2
    c.save(); c.transform(s / 2 / e, -s / 2 / e, s / e, s / e, this.X(M.y + M.x / 2), this.Y(M.y - M.x / 2)); c.imageSmoothingEnabled = s < 9;
    for (let a = Math.max(0, Math.floor(Math.min(...us) / 512)); a <= Math.min(14, Math.floor(Math.max(...us) / 512)); a++) for (let b = Math.max(0, Math.floor(Math.min(...vs) / 512)); b <= Math.min(7, Math.floor(Math.max(...vs) / 512)); b++) {
      const n = a + '_' + b; if (!this.ha.has(n)) continue; let q = this.q.get(n); if (!q) { this.q.set(n, q = new Image()); q.onload = () => { q.pronto = vaza(q); this.pinta(); }; q.src = url(`sp/data/m/${n}.png`); }
      if (q.pronto) c.drawImage(q.pronto, a * 512, b * 512, 512.5, 512.5);
    }
    c.restore();
  }
  pinta(ms = performance.now()) {
    const { c, W, H, D } = this; if (!W) return; const an = this.anim;
    if (an) { const k = Math.min(1, (ms - an.a) / 700), f = 1 - (1 - k) ** 3; this.s = Math.exp(Math.log(an.s0) + (Math.log(an.s1) - Math.log(an.s0)) * f); const g = an.s0 === an.s1 ? f : (1 / an.s0 - 1 / this.s) / (1 / an.s0 - 1 / an.s1); this.cx = an.x0 + (an.x1 - an.x0) * g; this.cy = an.y0 + (an.y1 - an.y0) * g; if (k >= 1) this.anim = null; }
    const s = this.s; c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.fillStyle = '#ddd3bb'; c.fillRect(0, 0, W, H); c.fillStyle = '#4689b0'; c.fillRect(this.X(400), this.Y(-66), 4000, 9000); c.fillRect(this.X(-206), this.Y(400), 9000, 4000);
    if (this.img.naturalWidth) c.drawImage(this.img, this.X(BX), this.Y(BY), BW * s, BH * s);
    if (s > 2.6 && this.quadro !== false) { this.quadros(); c.save(); c.transform(s, 0, 0, s, this.X(0), this.Y(0)); c.lineWidth = 2.5 / s; c.strokeStyle = '#16364a'; c.stroke(this.uf); c.restore(); }
    // nomes dos vizinhos
    if (this.rotulos && s > .3) { c.textAlign = 'center'; c.font = `italic 600 ${Math.max(12, Math.min(17, 11 * s))}px ${F}`; for (const [t, x, y, k] of [[T('Oceano Atlântico', 'Atlantic Ocean'), 60, 190, '#e4f1f7'], ['Minas Gerais', 110, -345, '#6b6048'], ['Paraná', -420, 60, '#6b6048'], ['Mato Grosso do Sul', -640, -300, '#6b6048'], ['Rio de Janeiro', 330, -95, '#6b6048']]) { const w = c.measureText(t).width / 2 + 8, q = this.X(x); if (q - w < this.pad[3] || q + w > W) continue; c.fillStyle = k; c.fillText(t, q, this.Y(y)); } }
    // cidades
    const r0 = s < .9 ? 1.5 : Math.min(5.5, 1.5 + s * .7), nomes = [], caixas = []; c.lineWidth = s < .9 ? .9 : 1.4;
    for (let i = this.ordem.length - 1; i >= 0; i--) {
      const m = this.ordem[i], x = this.X(m.x / 1000), y = this.Y(m.y / 1000); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      const e = D.estado(m); if (s < .36 && e === 'nao' && this.peso(m) < 60) continue;      // miúdo demais: só as maiores e as visitadas
      const r = r0 + (this.peso(m) > 60 ? (s < .9 ? 1 : 1.6) : 0); c.beginPath(); c.arc(x, y, r, 0, 7);
      c.fillStyle = e === 'cheio' ? '#f7c613' : e === 'parte' ? '#3f8a45' : '#fffdf7'; c.fill(); c.strokeStyle = '#16364a'; c.stroke();
    }
    if (this.rotulos) {
      const lim = s < .5 ? 11 : s < 1.05 ? 16 : s < 1.9 ? 24 : s < 3.5 ? 70 : 645, px = Math.max(12, Math.min(15, 11 + s * .7)); c.font = `700 ${px}px ${F}`; c.textAlign = 'left'; c.lineJoin = 'round';
      for (const m of [this.sel, this.sobre, ...this.ordem.slice(0, lim)]) {
        if (!m || !m.sp || nomes.includes(m)) continue; const x = this.X(m.x / 1000), y = this.Y(m.y / 1000); if (x < 0 || y < 0 || x > W || y > H) continue;
        const w = c.measureText(m.n).width, dir = x + w + 16 < W - this.pad[1], bx = dir ? x + r0 + 5 : x - r0 - 5 - w, b = [bx - 3, y - px * .62, bx + w + 3, y + px * .62];
        if (m !== this.sel && caixas.some(k => k[0] < b[2] && k[2] > b[0] && k[1] < b[3] && k[3] > b[1])) continue; caixas.push(b); nomes.push(m);
        c.strokeStyle = 'rgba(255,253,247,.92)'; c.lineWidth = 4; c.strokeText(m.n, bx, y + px * .35); c.fillStyle = '#16364a'; c.fillText(m.n, bx, y + px * .35);
      }
    }
    const rt = this.rota, aq = !rt && this.aqui?.(); if (aq) biplano(c, this.X(aq[0] / 1000), this.Y(aq[1] / 1000), aq[2], aq[3], W > 700 ? 1.3 : 1.1, ms / 1000);
    if (rt) {
      const ax = this.X(rt.de.x / 1000), ay = this.Y(rt.de.y / 1000), bx = this.X(rt.m.x / 1000), by = this.Y(rt.m.y / 1000), d = Math.hypot(bx - ax, by - ay), q = Math.min(.2 * d, 90), mx = (ax + bx) / 2, my = (ay + by) / 2 - q;
      if (d > 20) { c.setLineDash([7, 7]); c.lineWidth = 3; c.strokeStyle = '#c8583a'; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(mx, my, bx, by); c.stroke(); c.setLineDash([]); }
      const k = quieto() ? 1 : Math.min(1, (ms - rt.t0) / 2200), f = k * k * (3 - 2 * k), B = (a, b, e) => (1 - f) ** 2 * a + 2 * f * (1 - f) * b + f * f * e, dx = d < 20 ? 1 : 2 * (1 - f) * (mx - ax) + 2 * f * (bx - mx), dy = d < 20 ? -.2 : 2 * (1 - f) * (my - ay) + 2 * f * (by - my);
      c.beginPath(); c.arc(bx, by, 10 + Math.sin(ms / 260) * 2, 0, 7); c.strokeStyle = '#c8583a'; c.lineWidth = 3; c.stroke();
      biplano(c, B(ax, mx, bx), B(ay, my, by) - 20, dx, dy, W > 700 ? 1.5 : 1.2, ms / 1000); if (k >= 1) this.aviao = rt.m;
    }
  }
}
export const quieto = () => document.documentElement.classList.contains('quieto') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const F = 'ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif';
