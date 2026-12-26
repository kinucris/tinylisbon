// Tiny World — o jogo: em cada lugar histórico gira uma peça (azulejo, grão de café…).
// Entrar no círculo dela guarda a peça e abre a ficha do lugar.
import { H } from './terrain.js';

const R_XY = 75;                    // raio do círculo de apanha (metros)

const API = new URL('../api/ranking', import.meta.url).href;
const ROBO = /Headless/.test(navigator.userAgent);      // os testes automáticos não entram no ranking

export class Game {
  constructor(o) {
    Object.assign(this, o);
    this.t = 0;
    this.it = this.city.item; this.key = `${this.city.chave}.${this.it.gravacao}.v1`;
    this.mapa = this.city.continuo ? 'estado' : 'lisboa';
    const NAMES = this.city.pilotos;
    this.items = this.places.map(([n, lat, lon, txt, arte], i) => {
      const [x, y] = this.LL2W(lat, lon);
      return { i, n, txt, arte: arte || this.it.arte, x, y, z: null, zg: H(x, y), ph: i * 0.7 };
    });
    // nas pontes o azulejo fica sobre o tabuleiro, a meio caminho
    for (const it of this.items) {
      const b = this.life.data.bridges.find(b => it.n === b.name);
      if (!b) continue;
      const d = b.deck[b.deck.length >> 1];
      it.x = d[0]; it.y = d[1]; it.zg = H(d[0], d[1]); it.z = d[2] + 18;
    }
    let st = null;
    try { st = JSON.parse(localStorage.getItem(this.key)); } catch (e) { /* sem gravação */ }
    if (!st && this.city.herda) st = this.city.herda();          // coleções dos mapas que se juntaram neste
    this.st = st && Array.isArray(st.found) ? st : this.fresh();
    this.cidades = (this.city.cidades || []).map(([n, la, lo, r]) => [n, ...this.LL2W(la, lo), r * 1000]);
    if (!this.st.name) this.st.name = NAMES[(Math.random() * NAMES.length) | 0] + ' ' + (100 + (Math.random() * 900 | 0));
    this.st.best = this.st.best || [];
    this.found = new Set(this.st.found);
    this.flying = false;
    this.lastCatch = -99;
    this.tab = 'azulejos';
    this.build();
  }
  fresh() { return { found: [], time: 0, points: 0, name: this.st && this.st.name, best: this.st ? this.st.best : [] }; }
  save() { this.st.found = [...this.found]; try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) { /* cheio */ } }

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

  startFlight() {
    this.flying = true;
    if (matchMedia('(hover: none) and (pointer: coarse)').matches) this.toast('Aponte o manche para onde quer ir e entre nos círculos dourados.', 5000);
    else if (this.found.size === 0 && this.st.time === 0) this.toast(`${this.items.length} ${this.it.varios} em ${this.city.nome}: entre no círculo dourado de cada um. ← → virar · ↑ ↓ altura · Shift acelerar`, 6000);
    else this.toast(`${cap(this.it.varios)}: ${this.found.size}/${this.items.length} · C abre a coleção`);
  }
  endFlight() { this.flying = false; this.save(); this.envia(); }

  // ---- ranking geral: só para quem apertou "Participar" (publico/servidor/ranking.js)
  resultado() { return { mapa: this.mapa, id: this.st.geral, nome: this.st.name, pecas: this.found.size, segundos: Math.max(Math.round(this.st.time), this.found.size * 2), pontos: this.st.points }; }
  async api(metodo, corpo) {
    const r = await fetch(API + (corpo ? '' : `?mapa=${this.mapa}`), { method: metodo, body: corpo && JSON.stringify(corpo), keepalive: !!corpo });
    const o = await r.json().catch(() => ({ erro: 'servidor' }));
    if (!r.ok) throw new Error(o.erro);
    return o;
  }
  async envia(jaVisto) {
    if (!this.st.geral || !this.found.size || ROBO) return;
    const marca = this.found.size + this.st.name;
    if (!jaVisto && marca === this.enviado) return;
    try { this.geral = await this.api('POST', this.resultado()); this.enviado = marca; } catch (e) { this.geral = { ...(this.geral || {}), erro: e.message }; }
    if (this.panelOpen() && this.tab === 'ranking') this.renderPanel();
  }
  async abreGeral() {
    if (this.st.geral && this.found.size) return this.envia(true);
    try { this.geral = await this.api('GET'); } catch (e) { this.geral = { erro: 'servidor' }; }
    if (this.panelOpen() && this.tab === 'ranking') this.renderPanel();
  }

  update(dt, view) {
    this.t += dt;
    const pl = this.life.player;
    if (!pl || !this.flying) return;
    if (this.found.size < this.items.length) this.st.time += dt;
    const c = this.cidades.find(([, x, y, r]) => Math.hypot(pl.x - x, pl.y - y) < r);
    if (c && c[0] !== this.cidade) { if (this.cidade !== undefined) this.toast(`📍 ${c[0]}`, 3500); this.cidade = c[0]; } else if (this.cidade === undefined) this.cidade = '';
    for (const it of this.items) {
      if (this.found.has(it.i)) continue;
      if (it.pull !== undefined) { it.pull += dt / 0.45; if (it.pull >= 1) { it.pull = undefined; this.catch(it); } continue; }
      if (Math.abs(pl.x - it.x) > R_XY || Math.abs(pl.y - it.y) > R_XY) continue;
      const z = it.z ?? this.resolveZ(it);
      // íman: dentro do círculo, a qualquer altitude razoável, o azulejo voa até ao avião
      if (Math.hypot(pl.x - it.x, pl.y - it.y) < R_XY && pl.z - z < 260 && z - pl.z < 200) it.pull = 0;
    }
    if ((this.t | 0) % 5 === 0) this.save();
  }

  catch(it) {
    this.found.add(it.i);
    const combo = this.t - this.lastCatch < 60;
    const pts = 100 + (combo ? 50 : 0);
    this.lastCatch = this.t;
    this.st.points += pts;
    this.record();
    this.save();
    if (this.found.size % 5 === 0 || this.found.size === this.items.length) this.envia();
    this.chime();
    const n = this.found.size;
    this.openCard(it.n, it.txt, undefined, undefined, `<b>${this.it.icone} ${this.it.um} ${n}/${this.items.length}</b> · +${pts} pontos${combo ? ' (sequência!)' : ''}`);
    clearTimeout(this.cardT); this.cardT = setTimeout(() => { if (this.flying) document.getElementById('card').classList.add('hide'); }, 9000);
    if (n === this.items.length) this.toast(`${this.city.nome}: coleção completa! ${n} ${this.it.varios} em ${fmt(this.st.time)}.`, 8000);
  }

  record() {
    const b = this.st.best, e = b.find(r => r.name === this.st.name);
    const cur = { name: this.st.name, cards: this.found.size, time: Math.round(this.st.time), points: this.st.points, date: new Date().toISOString().slice(0, 10) };
    if (!e) b.push(cur);
    else if (cur.cards > e.cards || (cur.cards === e.cards && cur.time < e.time)) Object.assign(e, cur);
    b.sort((a, c) => c.cards - a.cards || a.time - c.time);
    if (b.length > 50) b.length = 50;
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

  toast(t, ms) { this.toastFn ? this.toastFn(t, ms) : this.toast0(t, ms); }
  toast0(t, ms = 2600) {
    const el = document.getElementById('toast'); el.textContent = t; el.classList.remove('hide');
    clearTimeout(this.tt); this.tt = setTimeout(() => el.classList.add('hide'), ms);
  }

  hud(pl) {
    const near = this.nearest(pl);
    const dist = near ? (near.d > 1000 ? (near.d / 1000).toFixed(1) + ' km' : Math.round(near.d) + ' m') : '';
    return `<b>✈ ${Math.round(pl.z - pl.zg)} m</b> <span class="sep"></span> ${this.it.icone} <b>${this.found.size}/${this.items.length}</b> <span class="sep"></span> ⭐ ${this.st.points} <span class="sep"></span> ⏱ ${fmt(this.st.time)}` +
      (near ? `<br><small>Próximo: ${near.it.n} · ${dist}<span class="seta"> · siga a seta</span></small>` : '') +
      `<small class="teclas"><br><kbd>←</kbd><kbd>→</kbd> virar · <kbd>↑</kbd><kbd>↓</kbd> altura · <kbd>1</kbd>–<kbd>${this.city.continuo ? 5 : 4}</kbd> velocidade (${pl.mult || 1}×) · <kbd>R</kbd> giro · <kbd>L</kbd> looping · <kbd>V</kbd> aeronave · <kbd>C</kbd> coleção · <kbd>Esc</kbd> pousar</small>`;
  }

  nearest(pl) {
    let best = null;
    for (const it of this.items) {
      if (this.found.has(it.i)) continue;
      const d = Math.hypot(it.x - pl.x, it.y - pl.y);
      if (!best || d < best.d) best = { it, d };
    }
    return best;
  }

  // ------------------------------------------------------------- desenho
  draw(ctx, T, view) {
    const { W, H: VH, p } = view;
    const pl = this.life.player;
    for (const it of this.items) {
      if (this.found.has(it.i)) continue;
      const z = it.z ?? this.resolveZ(it);
      const [sx, sy] = T(it.x, it.y, z);
      if (sx < -200 || sy < -200 || sx > W + 200 || sy > VH + 300) continue;
      this.drawRing(ctx, T, it, z);
      if (it.pull !== undefined && pl) {
        const k = it.pull * it.pull;
        const o = { ...it, x: it.x + (pl.x - it.x) * k, y: it.y + (pl.y - it.y) * k, zg: it.zg };
        this.drawTile(ctx, T, o, z + (pl.z + (pl.zLoop || 0) - z) * k, p, 1 - k * 0.6);
      } else this.drawTile(ctx, T, it, z, p);
    }
    if (pl && this.flying) {
      const near = this.nearest(pl);
      if (near && near.d > 40) {
        const [ax, ay] = T(pl.x, pl.y, pl.z), [bx, by] = T(near.it.x, near.it.y, near.it.z ?? near.it.zg + 30);
        const a = Math.atan2(by - ay, bx - ax), r = 34 * p, s = 5 * Math.max(1, p * 0.8);
        const cx = ax + Math.cos(a) * r, cy = ay + Math.sin(a) * r;
        ctx.fillStyle = '#1d4f9c'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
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
  drawRing(ctx, T, it, z) {
    const N = 36, rot = this.t * 0.4;
    ctx.fillStyle = 'rgba(255,214,64,0.9)';
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.283 + rot, q = T(it.x + Math.cos(a) * R_XY, it.y + Math.sin(a) * R_XY, z);
      ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2);
    }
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

  drawMini(g, M) {
    for (const it of this.items) {
      const [x, y] = M(it.x, it.y), f = this.found.has(it.i);
      if (x < -5 || y < -5 || x > 260 || y > 400) continue;
      g.fillStyle = f ? '#9aa3ad' : '#f4c430'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
      if (!f) { g.strokeStyle = '#1f5fae'; g.lineWidth = 1; g.strokeRect(Math.round(x) - 2.5, Math.round(y) - 2.5, 5, 5); }
    }
    const pl = this.life.player;
    if (pl) { const [x, y] = M(pl.x, pl.y); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.stroke(); }
  }

  // --------------------------------------------------------------- painel
  build() {
    const el = document.getElementById('panel');
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-tab],[data-i],[data-act]');
      if (!t) return;
      if (t.dataset.tab) { this.tab = t.dataset.tab; this.renderPanel(); if (this.tab === 'ranking') this.abreGeral(); }
      else if (t.dataset.i !== undefined) {
        const it = this.items[+t.dataset.i];
        if (this.found.has(it.i)) { this.closePanel(); this.openCard(it.n, it.txt, this.S.mode === 'free' ? it.x : undefined, it.y, `<b>${this.it.icone} ${this.it.um}: já na coleção</b>`); }
      } else if (t.dataset.act === 'x') this.closePanel();
      else if (t.dataset.act === 'save') { const v = el.querySelector('#pname').value.trim().slice(0, 24); if (v) { this.st.name = v; if (this.found.size) this.record(); this.save(); this.renderPanel(); this.envia(true); } }
      else if (t.dataset.act === 'entrar') {
        const v = el.querySelector('#pname').value.trim().slice(0, 24); if (v) this.st.name = v;
        this.st.geral = crypto.randomUUID(); this.save(); this.renderPanel(); this.envia();
      } else if (t.dataset.act === 'sair') { this.api('DELETE', { mapa: this.mapa, id: this.st.geral }).then(() => { this.st.geral = this.enviado = null; this.save(); this.abreGeral(); }).catch(() => this.toast('Não deu para sair agora. Tente de novo daqui a pouco.')); }
      else if (t.dataset.act === 'reset') { if (confirm('Começar uma coleção nova? O seu melhor resultado fica no ranking.')) { this.record(); const { best, name, geral } = this.st; this.enviado = null; this.st = { found: [], time: 0, points: 0, name, best, geral }; this.found = new Set(); this.save(); this.renderPanel(); } }
    });
  }
  panelOpen() { return !document.getElementById('panel').classList.contains('hide'); }
  openPanel() { document.getElementById('card').classList.add('hide'); this.renderPanel(); document.getElementById('panel').classList.remove('hide'); }
  closePanel() { document.getElementById('panel').classList.add('hide'); }
  panelKey(k) { if (k === '1') { this.tab = 'azulejos'; this.renderPanel(); } if (k === '2') { this.tab = 'ranking'; this.renderPanel(); this.abreGeral(); } }
  htmlGeral() {
    const g = this.geral, dentro = this.st.geral;
    const erro = g && g.erro && { nome: 'Esse nome não é aceito no ranking. Escolha outro e aperte Salvar.', devagar: 'Muitos envios seguidos. Espere um minuto.' }[g.erro];
    const eu = g && g.eu, igual = r => eu && r.nome === eu.nome && r.pecas === eu.pecas && r.segundos === eu.segundos;
    const linha = (r, k) => `<tr class="${igual(r) ? 'me' : ''}"><td>${k}</td><td>${esc(r.nome)}</td><td>${r.pecas}</td><td>${r.pontos}</td><td>${fmt(r.segundos)}</td></tr>`;
    let t = '<tr><td colspan="5" class="mut">Carregando…</td></tr>';
    if (g && g.top) t = g.top.map((r, k) => linha(r, k + 1)).join('') + (eu && g.posicao > g.top.length ? linha(eu, g.posicao) : '') || '<tr><td colspan="5" class="mut">Ninguém ainda. A primeira posição está livre.</td></tr>';
    else if (g) t = '<tr><td colspan="5" class="mut">O ranking geral não abriu. Verifique a internet e tente de novo.</td></tr>';
    return `<h3>Ranking geral${g && g.total ? ` · ${g.total} ${g.total === 1 ? 'piloto' : 'pilotos'}` : ''}</h3>` +
      (dentro ? `<p class="mut">${this.found.size ? (g && g.posicao ? `Você está em <b>${g.posicao}º lugar</b>.` : 'Você está participando.') : 'Colete uma peça para aparecer na lista.'} <button class="lk" data-act="sair">Sair do ranking</button></p>`
        : '<p class="mut">Compare com pilotos de todo lugar. O seu nome de piloto, as peças, os pontos e o tempo ficam públicos; use um apelido.</p><div class="pil"><button data-act="entrar">Participar</button></div>') +
      (erro ? `<p class="aviso">${erro}</p>` : '') +
      `<table><thead><tr><th>#</th><th>Piloto</th><th>${cap(this.it.varios)}</th><th>Pontos</th><th>Tempo</th></tr></thead><tbody>${t}</tbody></table><p class="mut small">Ganha quem junta mais peças; no empate, quem voou menos tempo.</p>`;
  }
  renderPanel() {
    const el = document.getElementById('panel');
    const tabs = `<nav><button data-tab="azulejos" class="${this.tab === 'azulejos' ? 'on' : ''}">${cap(this.it.varios)} <kbd>1</kbd></button><button data-tab="ranking" class="${this.tab === 'ranking' ? 'on' : ''}">Ranking <kbd>2</kbd></button><button class="ib x" data-act="x" title="Fechar (Esc)">✕</button></nav>`;
    let body;
    if (this.tab === 'azulejos') {
      body = `<p class="mut">${this.found.size} de ${this.items.length} na coleção · ⭐ ${this.st.points} pontos · ⏱ ${fmt(this.st.time)} de voo</p><div class="grid">` +
        this.items.map(it => {
          const f = this.found.has(it.i);
          return `<button data-i="${it.i}" class="az ${it.arte} ${f ? 'f' : ''}" title="${f ? it.n : 'Ainda não coletado'}"><i></i><span>#${it.i + 1}</span><b>${f ? it.n : '?'}</b></button>`;
        }).join('') + '</div>';
    } else {
      const rows = this.st.best.map((r, k) => `<tr class="${r.name === this.st.name ? 'me' : ''}"><td>${k + 1}</td><td>${esc(r.name)}</td><td>${r.cards}</td><td>${r.points}</td><td>${fmt(r.time)}</td></tr>`).join('') ||
        '<tr><td colspan="5" class="mut">Colete uma peça para entrar no ranking.</td></tr>';
      body = `<div class="pil"><label>Nome de piloto <input id="pname" maxlength="24" value="${esc(this.st.name)}"></label><button data-act="save">Salvar</button><button data-act="reset" class="sec">Nova coleção</button></div>
        <table><thead><tr><th>#</th><th>Piloto</th><th>${cap(this.it.varios)}</th><th>Pontos</th><th>Tempo</th></tr></thead><tbody>${rows}</tbody></table>
        <p class="mut small">Seus resultados neste navegador.</p>${this.htmlGeral()}`;
    }
    el.innerHTML = tabs + body;
  }
}

function fmt(s) { s = Math.round(s); const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m ${String(s % 60).padStart(2, '0')}s`; }
function cap(t) { return t[0].toUpperCase() + t.slice(1); }
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
