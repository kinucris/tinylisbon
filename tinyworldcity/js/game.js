// Tiny World — o jogo: em cada lugar histórico gira uma peça (azulejo, grão de café…).
// Entrar no círculo dela guarda a peça e abre a ficha do lugar.
import { H } from './terrain.js';
import { T, num } from './inicio/idioma.js';
import { colecao, diario, anota, junta, recorde, MAPAS } from './progresso.js';
import { envia } from './ranking.js';

const R_XY = 75;                    // raio do círculo de apanha (metros)
const CEL = 2000;                   // os lugares ficam numa grade de 2 km: nenhum quadro percorre as centenas de peças
const KZ = 1.15;

export class Game {
  constructor(o) {
    Object.assign(this, o);
    this.t = this.voo = 0;
    this.it = this.city.item;
    this.mapa = this.city.continuo ? 'estado' : 'lisboa'; this.key = MAPAS[this.mapa].chave; this.letra = MAPAS[this.mapa].letra;
    const NAMES = this.city.pilotos;
    this.items = this.places.map(([n, lat, lon, txt, arte], i) => {
      const [x, y] = this.LL2W(lat, lon);
      return { i, n, txt, arte: arte || this.it.arte, x, y, px: x, py: y, z: null, zg: H(x, y), ph: i * 0.7 };
    });
    // nas pontes o azulejo fica sobre o tabuleiro, a meio caminho
    for (const it of this.items) {
      const b = this.life.data.bridges.find(b => it.n === b.name);
      if (!b) continue;
      const d = b.deck[b.deck.length >> 1];
      it.x = d[0]; it.y = d[1]; it.zg = H(d[0], d[1]); it.z = d[2] + 18;
    }
    this.grade = new Map();
    for (const it of this.items) { const k = Math.floor(it.x / CEL) + '_' + Math.floor(it.y / CEL); (this.grade.get(k) || this.grade.set(k, []).get(k)).push(it); }
    this.le(colecao(this.mapa));
    if (!this.st.name) this.st.name = diario().nome || colecao(this.mapa === 'estado' ? 'lisboa' : 'estado')?.name || NAMES[(Math.random() * NAMES.length) | 0] + ' ' + (100 + (Math.random() * 900 | 0));
    this.novo();
    // o mesmo mapa aberto noutra aba: o que ela gravar entra aqui, para uma não apagar a outra
    addEventListener('storage', e => { if (e.key !== this.key || !e.newValue) return; const o = colecao(this.mapa); if (o) this.le(this.flying ? junta({ ...this.st, found: [...this.found, ...this.alem] }, o) : o); });
    this.flying = false;
    this.lastCatch = -99;
  }
  // `found` guarda números permanentes. Os que este mapa não conhece (de uma versão mais nova) ficam à parte e voltam à gravação.
  le(o) {
    const n = this.items.length, nome = this.st && this.st.name; this.st = o || { found: [], time: 0, points: 0, name: nome || '', best: [] };
    this.alem = this.st.found.filter(i => i >= n); const f = this.st.found.filter(i => i < n);
    if (this.found) { this.found.clear(); f.forEach(i => this.found.add(i)); } else this.found = new Set(f);      // a tela e o mapa seguram este mesmo conjunto
    this.perto = null;
  }
  rele() { const g = this.st.name, o = colecao(this.mapa); this.le(o); if (!this.st.name) this.st.name = g; this.novo(); }
  zera() { recorde(this.st); const { best, name, geral } = this.st; this.le({ found: [], time: 0, points: 0, name, best, ...(geral ? { geral } : {}) }); this.novo(); this.save(); }
  novo() { this.passo = { m: 0, seg: 0 }; this.puxadas?.clear(); for (const it of this.items) it.pull = undefined; }
  // os lugares a menos de r metros (com folga de até uma célula da grade)
  vizinhos(x, y, r) {
    const out = [];
    for (let i = Math.floor((x - r) / CEL); i <= Math.floor((x + r) / CEL); i++) for (let j = Math.floor((y - r) / CEL); j <= Math.floor((y + r) / CEL); j++) { const l = this.grade.get(i + '_' + j); if (l) out.push(...l); }
    return out;
  }
  um(it) { return !this.city.continuo ? T('Azulejo', 'Azulejo tile') : it && it.arte === 'piso' ? T('Piso paulista', 'São Paulo paving tile') : it ? T('Grão de café', 'Coffee bean') : T('Peça paulista', 'São Paulo piece'); }
  get varios() { return this.city.continuo ? T('peças', 'pieces') : T('azulejos', 'tiles'); }
  save() {
    this.salvo = this.t; this.st.found = [...this.found, ...this.alem];
    if (this.passo.seg) { anota({ m: this.passo.m, seg: this.passo.seg, nave: this.life.craft }); this.passo = { m: 0, seg: 0 }; }
    try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) { /* cheio */ }
  }
  // sobrevoou a cidade: ela ganha o carimbo simples, mesmo sem peça
  passou(cidade) { if (this.cidade === cidade) return false; this.cidade = cidade; if (diario().cid[cidade]) return false; anota({ cidade }); return true; }

  // altura do azulejo: acima do prédio mais alto à volta do lugar
  resolveZ(it) {
    it.zg = H(it.x, it.y);
    const C = this.info.chunk, ix = Math.floor((it.x - this.info.gx0) / C), iy = Math.floor((it.y - this.info.gy0) / C);
    const c = this.chunks.get(ix + '_' + iy);
    if (!c) return it.zg + 30;
    if (c.state !== 'ready') return it.zg + 30;
    let top = it.zg;
    for (const b of c.data.objs) {
      if (b.t !== 'b') continue;
      const bb = b.bb;
      if (bb[2] < it.x - 35 || bb[0] > it.x + 35 || bb[3] < it.y - 35 || bb[1] > it.y + 35) continue;
      top = Math.max(top, b.zt);
    }
    for (const o of this.lms || []) if (Math.hypot(o.x - it.x, o.y - it.y) < o.cut + 30) top = Math.max(top, o.z + o.h);
    it.z = Math.max(it.zg + 28, top + 16);
    return it.z;
  }

  puxadas = new Set();
  startFlight() {
    this.flying = true; this.cidade = null; anota({ voo: true });
    if (this.found.size === 0 && this.st.time === 0) this.toast(matchMedia('(hover: none) and (pointer: coarse)').matches
      ? T('Aponte o manche para onde quer ir e entre nos círculos dourados.', 'Point the stick where you want to go and fly into the golden rings.')
      : T('Use as setas para virar, subir e descer. Entre nos círculos dourados.', 'Use the arrow keys to turn, climb and descend. Fly into the golden rings.'), 6000);
  }
  endFlight() { this.flying = false; this.save(); envia(this.mapa, this.st); }

  update(dt, view) {
    this.t += dt;
    const pl = this.life.player;
    if (!pl || !this.flying || this.life.parado) return;
    if (pl.auto || this.S.missao?.indo) return;                          // no piloto automático é só passeio: nada conta, nem peça, nem distância, nem tempo
    this.voo += dt; this.passo.seg += dt; this.passo.m += pl.v * dt;
    if (this.S.limpo) { if (this.t - (this.salvo || 0) > 10) this.save(); return; }      // no modo cinema as peças não aparecem: nem são pegas, nem o tempo do ranking corre
    if (this.found.size < this.items.length) this.st.time += dt;
    const mi = this.S.missao;
    if (mi) { mi.seg += dt; for (const it of mi.falta) if (Math.hypot(pl.x - it.x, pl.y - it.y) < R_XY) { const z = it.z ?? this.resolveZ(it); if (pl.z - z < 260 && z - pl.z < 200) { this.aoParar(it, this.found.has(it.i)); break; } } }
    for (const it of this.puxadas) { it.pull += dt / 0.45; if (it.pull >= 1) { it.pull = undefined; this.puxadas.delete(it); this.catch(it); } }      // já a caminho do avião, mesmo que ele se afaste
    for (const it of this.vizinhos(pl.x, pl.y, 1200)) {
      if (this.found.has(it.i)) continue;
      if (it.pull !== undefined) continue;
      if (Math.abs(pl.x - it.x) > R_XY || Math.abs(pl.y - it.y) > R_XY) continue;
      const z = it.z ?? this.resolveZ(it);
      // íman: dentro do círculo, a qualquer altitude razoável, o azulejo voa até ao avião
      if (Math.hypot(pl.x - it.x, pl.y - it.y) < R_XY && pl.z - z < 260 && z - pl.z < 200) { it.pull = 0; this.puxadas.add(it); }
    }
    if (this.t - (this.salvo || 0) > 10) this.save();
  }

  catch(it) {
    this.found.add(it.i);
    const combo = this.voo - this.lastCatch < 60;
    const pts = 100 + (combo ? 50 : 0);
    this.lastCatch = this.voo;
    this.st.points += pts;
    anota({ peca: this.letra + it.i });
    this.st.found = [...this.found, ...this.alem]; recorde(this.st); this.save();
    if (this.found.size % 5 === 0 || this.found.size === this.items.length) envia(this.mapa, this.st);
    this.chime();
    const n = this.found.size;
    this.aoPegar(it, pts, combo);
    if (n === this.items.length) this.toast(T(`${this.city.nome}: coleção completa! ${n} ${this.varios} em ${fmt(this.st.time)}.`, `${this.city.nome}: collection complete! ${n} ${this.varios} in ${fmt(this.st.time)}.`), 8000);
  }

  chime() {
    try {
      const A = this.ac || (this.ac = new (window.AudioContext || window.webkitAudioContext)());
      [880, 1318.5].forEach((f, k) => {
        const o = A.createOscillator(), g = A.createGain(), t0 = A.currentTime + k * 0.09;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
        o.connect(g).connect(A.destination); o.start(t0); o.stop(t0 + 0.4);
      });
    } catch (e) { /* sem som */ }
  }

  // o próximo lugar: o destino escolhido ou, sem ele, a peça mais perto (procurada de novo a cada meio segundo)
  nearest(pl) {
    const d = this.S.destino, mi = this.S.missao;
    if (d) return { it: d, d: Math.hypot(d.x - pl.x, d.y - pl.y) };
    if (mi?.alvo) return { it: mi.alvo, ...mi.rumo(pl) };           // no roteiro: a distância e a direção pelo caminho dentro do mapa
    let c = this.perto;
    if (!c || this.found.has(c.it.i) || Math.abs(this.t - c.t) > 0.5) {
      let b = null, bd = Infinity;
      for (const it of this.items) { if (this.found.has(it.i)) continue; const q = (it.x - pl.x) ** 2 + (it.y - pl.y) ** 2; if (q < bd) { bd = q; b = it; } }
      if (!b) return null;
      c = this.perto = { it: b, t: this.t };
    }
    return { it: c.it, d: Math.hypot(c.it.x - pl.x, c.it.y - pl.y) };
  }

  // ------------------------------------------------------------- desenho
  draw(ctx, T, view) {
    if (this.S.limpo) return;                    // modo cinema, foto e cartão-postal: só a cidade
    const { W, H: VH, p } = view;
    const pl = this.life.player, X = view.ox + W / 2 / p, Y = view.oy + VH / 2 / p;
    let x = Y + X / 2, y = Y - X / 2; const d = H(x, y) * KZ; x += d; y += d;
    const mi = this.S.missao, auto = !!pl?.auto;
    for (const it of this.vizinhos(x, y, W / 2 / p + VH / p + 900)) {
      const para = !!mi && (mi.falta.includes(it) || auto && it === mi.alvo);
      if (!para && (auto || this.found.has(it.i))) continue;
      const z = it.z ?? this.resolveZ(it);
      const [sx, sy] = T(it.x, it.y, z);
      if (sx < -200 || sy < -200 || sx > W + 200 || sy > VH + 300) continue;
      this.drawRing(ctx, T, it, z, para); if (para && this.found.has(it.i)) { this.drawBandeira(ctx, T, it, z, p); continue; }
      if (it.pull !== undefined && pl) {
        const k = it.pull * it.pull;
        const o = { ...it, x: it.x + (pl.x - it.x) * k, y: it.y + (pl.y - it.y) * k, zg: it.zg };
        this.drawTile(ctx, T, o, z + (pl.z + (pl.zLoop || 0) - z) * k, p, 1 - k * 0.6);
      } else this.drawTile(ctx, T, it, z, p);
    }
    if (pl && this.flying && !auto) {
      const near = this.nearest(pl);
      if (near && near.d > 40) {
        const [ax, ay] = T(pl.x, pl.y, pl.z), [bx, by] = near.via ? T(near.via[0], near.via[1], pl.z) : T(near.it.x, near.it.y, near.d < 1500 && near.it.z ? near.it.z : pl.z);
        const a = Math.atan2(by - ay, bx - ax), r = 34 * p, s = 5 * Math.max(1, p * 0.8);
        const cx = ax + Math.cos(a) * r, cy = ay + Math.sin(a) * r;
        ctx.fillStyle = '#f7c613'; ctx.strokeStyle = '#16364a'; ctx.lineWidth = Math.max(1, p);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * s * 1.6, cy + Math.sin(a) * s * 1.6);
        ctx.lineTo(cx + Math.cos(a + 2.4) * s, cy + Math.sin(a + 2.4) * s);
        ctx.lineTo(cx + Math.cos(a - 2.4) * s, cy + Math.sin(a - 2.4) * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
  }

  // azulejo de 7 m a girar sobre o eixo vertical, com feixe até ao chão
  // círculo pontilhado à altura do azulejo: entrar nele basta para apanhar
  drawRing(ctx, T, it, z, para) {
    const N = 36, rot = this.t * 0.4, g = para ? 3 : 2;
    ctx.fillStyle = para ? '#ff8a5c' : 'rgba(255,214,64,0.9)';
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.283 + rot, q = T(it.x + Math.cos(a) * R_XY, it.y + Math.sin(a) * R_XY, z);
      ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, g, g);
    }
  }
  // parada de roteiro cuja peça já é da pessoa: uma bandeira no lugar da peça
  drawBandeira(ctx, T, it, z, p) {
    const a = T(it.x, it.y, z - 7), b = T(it.x, it.y, z + 9), w = Math.max(5, 9 * p), h = Math.max(4, 6 * p), o = Math.sin(this.t * 4) * p;
    ctx.strokeStyle = '#16364a'; ctx.lineWidth = Math.max(1, 1.2 * p); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.fillStyle = '#ff8a5c'; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + w, b[1] + h / 2 + o); ctx.lineTo(b[0], b[1] + h); ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  drawTile(ctx, T, it, z, p, sc = 1) {
    const a = this.t * 1.6 + it.ph, ca = Math.cos(a), sa = Math.sin(a), h = 3.5 * sc;
    const bob = Math.sin(this.t * 2 + it.ph) * 1.2;
    const zz = z + bob;
    // feixe e sombra
    const g = T(it.x, it.y, it.zg), top = T(it.x, it.y, zz - h);
    ctx.fillStyle = 'rgba(120,180,255,0.28)';
    if (z - it.zg < 90) ctx.fillRect(Math.round(g[0]), Math.round(top[1]), 1, Math.max(0, Math.round(g[1] - top[1])));
    ctx.fillStyle = 'rgba(20,40,90,0.35)';
    if (z - it.zg < 90) ctx.fillRect(Math.round(g[0] - 3 * p), Math.round(g[1]), Math.max(2, Math.round(6 * p)), Math.max(1, Math.round(p)));
    // quad no plano vertical
    const Q = (u, v) => T(it.x + ca * u, it.y + sa * u, zz + v);
    const quad = (u0, u1, v0, v1, col) => {
      const c = [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]); for (let k = 1; k < 4; k++) ctx.lineTo(c[k][0], c[k][1]); ctx.closePath(); ctx.fill();
    };
    const dia = (r, col) => {
      const c = [Q(0, r), Q(r, 0), Q(0, -r), Q(-r, 0)];
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c[0][0], c[0][1]); for (let k = 1; k < 4; k++) ctx.lineTo(c[k][0], c[k][1]); ctx.closePath(); ctx.fill();
    };
    const front = Math.cos(a - 0.8) > 0;
    quad(-h - 0.5, h + 0.5, -h - 0.5, h + 0.5, '#f4c430');           // moldura dourada
    quad(-h, h, -h, h, front ? '#f7f4ea' : '#dcd6c4');
    if (it.arte === 'cafe') {                                    // grão de café, com o sulco ao meio
      const oval = (ru, rv, col) => {
        ctx.fillStyle = col; ctx.beginPath();
        for (let k = 0; k < 14; k++) { const w = k / 14 * 6.283, c = Q(Math.cos(w) * ru, Math.sin(w) * rv); k ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]); }
        ctx.closePath(); ctx.fill();
      };
      oval(h * 0.6, h * 0.85, front ? '#6f3f22' : '#573019');
      quad(-h * 0.09, h * 0.09, -h * 0.75, h * 0.75, '#d9b98a');
    } else if (it.arte === 'piso') {                             // piso paulista: o mapa do estado em degraus
      const c = front ? '#23211d' : '#1a1916';
      quad(-h, -h * 0.2, 0, h * 0.62, c); quad(-h * 0.2, h * 0.45, -h * 0.3, h * 0.3, c); quad(h * 0.45, h, -h * 0.62, 0, c);
    } else {
      dia(h * 0.95, front ? '#1f5fae' : '#1a4c8a');
      dia(h * 0.55, '#f7f4ea');
      dia(h * 0.25, '#f4c430');
    }
    // brilho
    if (((this.t * 3 + it.ph) % 2) < 0.25) { const s = T(it.x, it.y, zz + h + 1.5); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(s[0]) - 1, Math.round(s[1]), 3, 1); ctx.fillRect(Math.round(s[0]), Math.round(s[1]) - 1, 1, 3); }
  }

  drawMini(g, M, cx, cy, r) {
    for (const it of this.vizinhos(cx, cy, r)) {
      const [x, y] = M(it.x, it.y), f = this.found.has(it.i);
      g.beginPath(); g.arc(x, y, f ? 2.5 : 3.5, 0, 7); g.fillStyle = f ? '#639b58' : '#f7c613'; g.fill();
      if (!f) { g.strokeStyle = '#16364a'; g.lineWidth = 1.2; g.stroke(); }
    }
  }

  openPanel(aba) { this.abrePainel(aba); }
}

export function fmt(s) { s = Math.round(s); const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`; }
