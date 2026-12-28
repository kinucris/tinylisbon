// TinyLisbon — vida na cidade: elétricos, carros, comboios, cacilheiros, aviões e pássaros.
import { drawBox, KZ, hash } from './render.js';
import { H, TER } from './terrain.js';
import { drawAircraft } from './aircraft.js';

// ------------------------------------------------------------- caminhos
class Path {
  constructor(xs, ys, zs) {
    this.x = xs; this.y = ys; this.z = zs;
    this.cum = [0];
    for (let i = 1; i < xs.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
    this.L = this.cum[this.cum.length - 1] || 0.001;
    this.k = 0;
  }
  static fromPairs(pts) { return new Path(pts.map(p => p[0]), pts.map(p => p[1]), null); }
  at(s, out = {}) {
    s = Math.max(0, Math.min(this.L, s));
    let k = this.k;
    const c = this.cum;
    if (k >= c.length - 1 || c[k] > s) k = 0;
    while (k < c.length - 2 && c[k + 1] < s) k++;
    this.k = k;
    const seg = c[k + 1] - c[k] || 1e-6, f = (s - c[k]) / seg;
    const dx = this.x[k + 1] - this.x[k], dy = this.y[k + 1] - this.y[k], L = Math.hypot(dx, dy) || 1;
    out.x = this.x[k] + dx * f; out.y = this.y[k] + dy * f;
    out.z = Math.max(this.z ? this.z[k] + (this.z[k + 1] - this.z[k]) * f : 0, this.flat ? 0 : H(out.x, out.y));
    out.dx = dx / L; out.dy = dy / L;
    return out;
  }
}

// ---------------------------------------------------------------- grafo
class Graph {
  constructor(g, bridges) {
    this.nodes = g.nodes;
    this.edges = g.edges.map(e => {
      const f = e[4], xs = [], ys = [];
      for (let i = 0; i < f.length; i += 2) { xs.push(f[i]); ys.push(f[i + 1]); }
      const path = new Path(xs, ys, e[5] || null);
      let bridge = null;
      if (e[5] && bridges) {
        const mx = xs[xs.length >> 1], my = ys[ys.length >> 1];
        let best = 1e18;
        for (const b of bridges) for (const d of b.deck) { const dd = (d[0] - mx) ** 2 + (d[1] - my) ** 2; if (dd < best) { best = dd; bridge = b.name; } }
      }
      return { a: e[0], b: e[1], ow: e[2], cls: e[3], path, bridge };
    });
    this.adj = this.nodes.map(() => []);
    this.edges.forEach((e, i) => { this.adj[e.a].push([i, true]); if (!e.ow) this.adj[e.b].push([i, false]); });
  }
  options(node, fromEdge) {
    const o = this.adj[node].filter(([i]) => i !== fromEdge);
    return o.length ? o : this.adj[node];
  }
  nearestNode(x, y) {
    let best = 1e18, bi = 0;
    this.nodes.forEach((n, i) => { const d = (n[0] - x) ** 2 + (n[1] - y) ** 2; if (d < best && this.adj[i].length) { best = d; bi = i; } });
    return bi;
  }
}

// veículo que anda no grafo
class Runner {
  constructor(g, e, fwd, s, v) { this.g = g; this.e = e; this.fwd = fwd; this.s = s; this.v = v; this.hist = []; this.pos = {}; }
  get edge() { return this.g.edges[this.e]; }
  advance(d, choose) {
    this.s += d;
    let guard = 0;
    while (this.s > this.edge.path.L && guard++ < 8) {
      this.s -= this.edge.path.L;
      const node = this.fwd ? this.edge.b : this.edge.a;
      const opts = this.g.options(node, this.e);
      if (!opts.length) { // beco sem saída (limite do mapa): reaparece noutra via
        this.e = (Math.random() * this.g.edges.length) | 0; this.fwd = true; this.s = 0; this.hist = []; return;
      }
      const [ne, nf] = choose ? choose(opts, this) : opts[(Math.random() * opts.length) | 0];
      this.hist.unshift([this.e, this.fwd]); if (this.hist.length > 4) this.hist.pop();
      this.e = ne; this.fwd = nf;
    }
  }
  // posição a `back` metros atrás da frente
  where(back = 0, out = this.pos) {
    let s = this.s - back, e = this.e, fwd = this.fwd, h = 0;
    while (s < 0 && h < this.hist.length) { [e, fwd] = this.hist[h++]; s += this.g.edges[e].path.L; }
    const P = this.g.edges[e].path;
    P.at(fwd ? s : P.L - s, out);
    if (!fwd) { out.dx = -out.dx; out.dy = -out.dy; }
    out.bridge = this.g.edges[e].bridge;
    return out;
  }
  heading() { return this.where(0, {}); }
}

const CAR_COLS = [['#f2f2ee', '#cfcfca'], ['#b9bec4', '#959aa1'], ['#2d3137', '#1c1f24'], ['#c8372d', '#9c2a22'],
  ['#2f5f9e', '#244a7a'], ['#e9e3d2', '#c7c0ae'], ['#3d7a4b', '#2c5b37'], ['#e4b43c', '#bf932a']];
const SPEED = { 1: 27, 2: 22, 3: 15, 4: 13, 5: 11 };

export class Life {
  constructor(data, city = {}) {
    this.data = data; this.city = city;
    this.t = 0;
    this.trams = [];
    this.ferries = [];
    this.cars = [];
    this.trains = [];
    this.planes = [];
    this.flocks = [];
    this.gulls = [];
    this.planeIdx = 0;
    this.player = null;
    this.parado = false;                    // em pausa: o avião espera, a cidade continua
    this.parte = 1;                         // que parte do trânsito e dos pássaros se mexe e se vê (qualidade econômica)
    this.mouse = null;
    // elétricos: o 15E usa os articulados compridos, os outros os Remodelados
    for (const tr of data.trams) {
      const path = Path.fromPairs(tr.path);
      const n = tr.ref === '28E' ? 8 : tr.ref === '15E' ? 4 : 3;
      for (let i = 0; i < n; i++) {
        this.trams.push({ path, ref: tr.ref, s: (path.L * (i + hash(i, 9))) / n, dir: i % 2 ? -1 : 1,
          v: 0, vmax: 6.5, stop: 0, nextStop: 150 + hash(i, 3) * 250, len: tr.ref === '15E' ? 24 : 8.6, pos: {} });
      }
    }
    for (const f of data.ferries) {
      if (f.path.length < 2) continue;
      const path = Path.fromPairs(f.path); path.flat = true;
      if (path.L < 400) continue;
      this.ferries.push({ path, name: f.name, s: hash(path.L | 0) * path.L, dir: 1, wait: 0, pos: {}, wake: [] });
    }
    // gaivotas ao longo do rio; bandos nas praças e parques
    data.birds.forEach(([x, y, r, k], i) => {
      if (k === 2) {
        for (let j = 0; j < 3; j++) this.gulls.push({ cx: x, cy: y, r: 25 + hash(i, j) * 60, a: hash(j, i) * 7, w: (0.12 + hash(i, j, 3) * 0.15) * (j % 2 ? 1 : -1), z: 14 + hash(i, j, 5) * 25 });
      } else this.flocks.push({ x, y, r: Math.max(6, r * 0.45), k, birds: null, state: 'ground', t: 0, cool: 0, zg: null });
    });
  }

  setNet(net) {
    this.rail = new Graph(net.rail, this.data.bridges);
    this.addCars(net.roads, this.city.carros ?? 2200);
    this.addTrains();
  }
  // mapa contínuo: a rede de trens vem inteira, as ruas e os pássaros vêm por células
  setRail(rail) { this.rail = new Graph(rail, null); this.addTrains(); }
  addCell(k, c) {
    this.addCars(c.roads, c.carros, k);
    for (const [x, y, r, t] of c.birds) this.flocks.push({ x, y, r: Math.max(6, r * 0.45), k: t, birds: null, state: 'ground', t: 0, cool: 0, zg: null, cel: k });
  }
  dropCell(k) { this.cars = this.cars.filter(c => c.cel !== k); this.flocks = this.flocks.filter(f => f.cel !== k); }

  addCars(roads, n, cel) {
    const R = new Graph(roads, this.data.bridges);
    const weights = R.edges.map(e => e.path.L * (e.cls <= 2 ? 3 : e.cls === 3 ? 1.6 : 1));
    const tot = weights.reduce((a, b) => a + b, 0);
    if (!R.edges.length) return;
    const pick = r => { let acc = 0; for (let i = 0; i < weights.length; i++) { acc += weights[i]; if (acc >= r * tot) return i; } return 0; };
    for (let i = 0; i < n; i++) {
      const e = pick(hash(i, 11)), ed = R.edges[e];
      const fwd = ed.ow ? true : hash(i, 12) < 0.5;
      const c = new Runner(R, e, fwd, hash(i, 13) * ed.path.L, SPEED[ed.cls] * (0.8 + hash(i, 14) * 0.35));
      c.col = CAR_COLS[(hash(i, 15) * CAR_COLS.length) | 0];
      c.bus = hash(i, 16) < 0.06; c.cel = cel; c.k = i % 10 / 10;
      this.cars.push(c);
    }
  }
  addTrains() {
    const RL = this.rail;
    let long = RL.edges.map((e, i) => [e.path.L, i]).sort((a, b) => b[0] - a[0]);
    if (this.city.continuo) {                 // espalhados pela linha toda, por quilômetro
      const tot = long.reduce((a, b) => a + b[0], 0), n = this.city.comboios, out = [];
      let acc = 0;
      for (const l of long) { acc += l[0]; while (out.length < n && acc > (out.length + 0.5) * tot / n) out.push(l); }
      long = out;
    }
    for (let i = 0; i < (this.city.comboios ?? 26) && i < long.length; i++) {
      const e = long[i % long.length][1];
      const tr = new Runner(RL, e, i % 2 === 0, RL.edges[e].path.L * hash(i, 21), 22);
      tr.cars = 4 + (i % 3);
      this.trains.push(tr);
    }
    // garante um comboio na ponte 25 de Abril
    const onBridge = RL.edges.findIndex(e => e.bridge && e.bridge.includes('25'));
    if (onBridge >= 0) { const tr = new Runner(RL, onBridge, true, 0, 24); tr.cars = 6; this.trains.push(tr); }
  }

  // --------------------------------------------------------- atualização
  update(dt, view) {
    this.t += dt;
    for (const tr of this.trams) {
      if (tr.stop > 0) { tr.stop -= dt; tr.v = 0; continue; }
      tr.v = Math.min(tr.vmax, tr.v + 1.2 * dt);
      tr.s += tr.dir * tr.v * dt;
      tr.nextStop -= tr.v * dt;
      if (tr.nextStop < 0) { tr.stop = 6 + hash(tr.s | 0) * 10; tr.nextStop = 220 + hash(tr.s | 0, 1) * 260; }
      if (tr.s > tr.path.L) { tr.s = tr.path.L; tr.dir = -1; tr.stop = 20; }
      if (tr.s < 0) { tr.s = 0; tr.dir = 1; tr.stop = 20; }
    }
    for (const f of this.ferries) {
      if (f.wait > 0) { f.wait -= dt; continue; }
      const sp = 7.5 * Math.min(1, Math.min(f.s, f.path.L - f.s) / 120 + 0.15);
      f.s += f.dir * sp * dt;
      if (f.s > f.path.L) { f.s = f.path.L; f.dir = -1; f.wait = 25; }
      if (f.s < 0) { f.s = 0; f.dir = 1; f.wait = 25; }
      f.path.at(f.s, f.pos);
      if (hash(this.t * 10 | 0, f.s | 0) < dt * 6) f.wake.push([f.pos.x, f.pos.y, 0]);
      for (const w of f.wake) w[2] += dt;
      while (f.wake.length && f.wake[0][2] > 9) f.wake.shift();
    }
    for (const c of this.cars) {
      if (c.k >= this.parte) continue;
      const e = c.edge;
      const target = SPEED[e.cls] * (c.bus ? 0.7 : 1) * (0.8 + (c.e % 7) * 0.05);
      c.v += (target - c.v) * Math.min(1, dt * 0.5);
      c.advance(c.v * dt);
    }
    for (const t of this.trains) t.advance(t.v * dt);
    for (const g of this.gulls) { g.a += g.w * dt; if (g.zg === undefined) g.zg = H(g.cx, g.cy); }
    this.updatePlanes(dt);
    if (this.parte > 0.5) this.updateBirds(dt, view);
    if (this.player && !this.parado) this.updatePlayer(dt);
  }

  // ------------------------------------------------------------ aviões
  updatePlanes(dt) {
    const rw = this.data.runway;
    if (!rw || rw.length < 1) return;
    // uma pista [A, B] (Lisboa) ou várias [[A, B], …] (São Paulo): cada uma com o seu tráfego
    if (!this.runways) this.runways = (typeof rw[0][0] === 'number' ? [rw] : rw).map(([A, B], i) => {
      const rx = B[0] - A[0], ry = B[1] - A[1], RL = Math.hypot(rx, ry);
      return { A, B, RL, ux: rx / RL, uy: ry / RL, z: (H(A[0], A[1]) + H(B[0], B[1])) / 2, v: TER.v, next: 4 + i * 7, idx: 0 };
    });
    for (const r of this.runways) {
      if (r.v !== TER.v) { r.v = TER.v; r.z = (H(r.A[0], r.A[1]) + H(r.B[0], r.B[1])) / 2; }
      r.next -= dt;
      if (r.next > 0 || this.planes.filter(p => p.r === r).length >= 3) continue;
      const { A, RL, ux, uy } = r, land = r.idx++ % 2 === 1;
      const tail = ['#2a6f3e', '#c0392b', '#1f4f8f', '#e08a1e', '#5b2c83', '#1d8a8a'][this.planeIdx++ % 6];
      this.planes.push(land ? { r, land: true, s: -11000, v: 72, z: 0, tail, ux, uy, A, RL } : { r, land: false, s: 60, v: 0, z: 0, tail, ux, uy, A, RL });
      r.next = 28 + Math.random() * 22;
    }
    const glide = Math.tan(3 * Math.PI / 180);
    for (const pl of this.planes) {
      if (pl.land) {
        const td = 350;
        if (pl.s < td) { pl.z = (td - pl.s) * glide; pl.s += pl.v * dt; }
        else { pl.z = 0; pl.v = Math.max(14, pl.v - 2.6 * dt); pl.s += pl.v * dt; }
        if (pl.s > pl.RL - 300) pl.done = true;
      } else {
        if (pl.z <= 0 && pl.v < 78) { pl.v += 2.4 * dt; pl.z = 0; }
        else { pl.v = Math.min(95, pl.v + 0.8 * dt); pl.z += pl.v * Math.sin(9 * Math.PI / 180) * dt; }
        pl.s += pl.v * dt;
        if (pl.z > 700) pl.done = true;
      }
      pl.x = pl.A[0] + pl.ux * pl.s; pl.y = pl.A[1] + pl.uy * pl.s;
    }
    this.planes = this.planes.filter(p => !p.done);
  }

  // ------------------------------------------------------------ pássaros
  updateBirds(dt, view) {
    if (!view) return;
    for (const f of this.flocks) {
      f.cool -= dt;
      if (f.zv !== TER.v) { f.zv = TER.v; f.zg = H(f.x, f.y); }
      const sx = (f.x - f.y - view.ox) * view.p, sy = ((f.x + f.y) / 2 - f.zg * KZ - view.oy) * view.p;
      const vis = sx > -50 && sy > -50 && sx < view.W + 50 && sy < view.H + 50;
      if (!vis || view.p < 0.5) { if (f.state === 'ground' && f.birds && !vis) f.birds = null; continue; }
      if (!f.birds) {
        const n = f.k === 0 ? 9 + (hash(f.x | 0, f.y | 0) * 8 | 0) : 6 + (hash(f.y | 0) * 6 | 0);
        f.birds = [];
        for (let i = 0; i < n; i++) {
          const a = hash(i, f.x | 0) * 6.283, r = Math.sqrt(hash(i, f.y | 0)) * f.r;
          f.birds.push({ hx: f.x + Math.cos(a) * r, hy: f.y + Math.sin(a) * r, x: 0, y: 0, z: 0, a: hash(i, 5) * 6.28, ph: hash(i, 6) * 6, rr: 8 + hash(i, 7) * 22, w: (0.9 + hash(i, 8)) * (i % 2 ? 1 : -1), up: 0 });
        }
        for (const b of f.birds) { b.x = b.hx; b.y = b.hy; }
      }
      if (f.state === 'ground') {
        const cx = sx / view.W, cy = sy / view.H;
        let near = view.p >= 1 && cx > 0.3 && cx < 0.7 && cy > 0.3 && cy < 0.7;
        if (this.mouse) { const d = Math.hypot(this.mouse[0] - sx, this.mouse[1] - sy); if (d < 70 / view.s * 1.5) near = true; }
        if (this.player) { const pp = this.player; if (Math.hypot(pp.x - f.x, pp.y - f.y) < 70 && pp.z - f.zg < 70) near = true; }
        if (near && f.cool <= 0) { f.state = 'fly'; f.t = 7 + Math.random() * 6; for (const b of f.birds) b.up = 0; }
      } else {
        f.t -= dt;
        for (const b of f.birds) {
          b.a += b.w * dt;
          const landing = f.t < 0;
          const tz = landing ? 0 : 10 + b.rr * 0.5;
          b.z += (tz - b.z) * Math.min(1, dt * (landing ? 0.8 : 1.4));
          const tx = landing ? b.hx : f.x + Math.cos(b.a) * b.rr, ty = landing ? b.hy : f.y + Math.sin(b.a) * b.rr;
          b.x += (tx - b.x) * Math.min(1, dt * 1.2); b.y += (ty - b.y) * Math.min(1, dt * 1.2);
        }
        if (f.t < -5) { f.state = 'ground'; f.cool = 15; for (const b of f.birds) { b.z = 0; b.x = b.hx; b.y = b.hy; } }
      }
    }
  }

  // ------------------------------------------------------ modos do jogador
  startFly(x, y) {
    const zg = H(x, y);
    this.player = { kind: 'plane', x, y, z: zg + 90, zg, hd: -Math.PI / 4, v: 50, steer: 0, thr: 0, craft: this.craft || 'biplano', mult: 1, roll: 0, pitch: 0, man: null, bank: 0 };
  }
  stopPlayer() { this.player = null; this.rolo = []; }
  maneuver(kind) { const pl = this.player; if (pl && !pl.man) pl.man = { kind, t: 0, d: kind === 'roll' ? 0.9 : 2.2 }; }

  // fumaça colorida (prêmio): this.fumaca é a lista de cores, uma faixa para cada; this.rolo são os pontos por onde a cauda passou
  solta(pl) {
    const f = this.rolo ||= [], c = this.fumaca; if (!c?.length) { if (f.length) f.length = 0; return; }
    while (f.length && this.t - f[0][3] > 3) f.shift();
    const u = f.at(-1), x = pl.x - pl.dx * 16, y = pl.y - pl.dy * 16, d = u ? Math.hypot(u[0] - x, u[1] - y) : 99;
    if (d > 400) f.length = 0; if (d > 5) f.push([x, y, pl.z + (pl.zLoop || 0) + 2, this.t, -pl.dy, pl.dx]);
  }
  drawRolo(ctx, T, p, night) {
    const f = this.rolo, c = this.fumaca; if (!c?.length || !f || f.length < 2) return; ctx.save(); ctx.lineCap = 'round';
    for (let i = 1; i < f.length; i++) {
      const a = f[i - 1], b = f[i], v = (this.t - b[3]) / 3, L = (c.length > 1 ? 2.2 : 3) + v * 5; if (v > 1) continue; ctx.globalAlpha = (1 - v) * (night ? .5 : .8); ctx.lineWidth = Math.max(1, L * p);
      c.forEach((k, j) => { const o = (j - (c.length - 1) / 2) * L * .95, q = T(a[0] + a[4] * o, a[1] + a[5] * o, a[2]), r = T(b[0] + b[4] * o, b[1] + b[5] * o, b[2]); ctx.strokeStyle = k; ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke(); });
    } ctx.restore();
  }
  updatePlayer(dt) {
    const pl = this.player;
    if (pl.auto) pl.auto(pl, dt);                // piloto automático (jogo/piloto.js): decide a curva, a altura e o ritmo
    pl.hd += pl.steer * 0.85 * dt;
    pl.zg = H(pl.x, pl.y);
    // manobras: tonneau (R) e looping (L)
    let dz = 0;
    if (pl.man) {
      pl.man.t += dt / pl.man.d;
      const k = Math.min(1, pl.man.t), e = k * k * (3 - 2 * k);
      if (pl.man.kind === 'roll') pl.roll = e * Math.PI * 2;
      else { pl.pitch = e * Math.PI * 2; dz = 28 * (1 - Math.cos(pl.pitch)); }
      if (pl.man.t >= 1) { pl.man = null; pl.roll = 0; pl.pitch = 0; }
    }
    pl.bank += ((-pl.steer * 0.45) - pl.bank) * Math.min(1, dt * 4);
    pl.zLoop = dz;
    const agl = pl.z - pl.zg;
    if (pl.auto && pl.alvoZ !== undefined) { const r = Math.max(22, pl.v * 0.3) * dt; pl.z += Math.max(-r, Math.min(r * 2, pl.alvoZ - pl.z)); } else pl.z += pl.thr * Math.max(18, agl * 0.5) * dt;
    pl.z = Math.max(pl.zg + 10, Math.min(pl.zg + 420, pl.z));
    pl.v = (38 + Math.min(40, (pl.z - pl.zg) * 0.12) + (pl.boost ? 30 : 0)) * (pl.mult || 1) * (pl.freio ?? 1);
    pl.dx = Math.cos(pl.hd); pl.dy = Math.sin(pl.hd);
    pl.x += pl.dx * pl.v * dt; pl.y += pl.dy * pl.v * dt;
    this.solta(pl);
    const w = this.data.info.world;
    if (this.dentro) {                        // borda irregular: vira para o lado onde ainda há mapa
      if (!this.dentro(pl.x, pl.y)) {
        pl.x -= pl.dx * pl.v * dt; pl.y -= pl.dy * pl.v * dt;
        if (!pl.vira) {
          const ve = s => { let n = 0; for (let a = 0.4; a < 2.6; a += 0.4) for (const r of [600, 1500]) if (this.dentro(pl.x + Math.cos(pl.hd + s * a) * r, pl.y + Math.sin(pl.hd + s * a) * r)) n++; return n; };
          pl.vira = ve(1) >= ve(-1) ? 1 : -1;
        }
        pl.hd += pl.vira * Math.PI * dt;
      } else pl.vira = 0;
    } else if (pl.x < w[0] || pl.x > w[2] || pl.y < w[1] || pl.y > w[3]) {
      pl.x = Math.max(w[0], Math.min(w[2], pl.x)); pl.y = Math.max(w[1], Math.min(w[3], pl.y));
      pl.hd += Math.PI * dt;
    }
  }

  // ---------------------------------------------------------- desenho
  draw(ctx, T, view, P) {
    const { p, W, H: VH } = view, night = P.night;   // VH: o nome H é da função de relevo
    const onScreen = (x, y, z = 0, m = 40) => { const [sx, sy] = T(x, y, z); return sx > -m && sy > -m && sx < W + m && sy < VH + m; };
    const items = [];
    // carros
    if (p >= 0.5) {
      for (const c of this.cars) {
        if (c.k >= this.parte) continue;
        const w = c.where(0);
        const ow = c.edge.ow;
        const x = w.x + (ow ? 0 : -w.dy * 1.8), y = w.y + (ow ? 0 : w.dx * 1.8);
        if (!onScreen(x, y, w.z)) continue;
        items.push([x + y, () => this.drawCar(ctx, T, x, y, w.z, w.dx, w.dy, c.col, c.bus, p, P)]);
      }
      for (const t of this.trains) {
        for (let k = 0; k < t.cars; k++) {
          const w = t.where(k * 26.5, {});
          if (!onScreen(w.x, w.y, w.z)) continue;
          if (w.bridge && w.bridge.includes('25') && w.z > 20) continue;   // no tabuleiro inferior, dentro da treliça
          const first = k === 0;
          items.push([w.x + w.y, () => {
            drawBox(ctx, T, w.x, w.y, w.dx, w.dy, 25, 3, w.z + 0.6, w.z + 4.4, night ? '#4c5363' : '#e4e2dc', night ? '#5b6577' : '#dcdad3', night ? '#3b4252' : '#b9b6ad');
            this._p = p; if (p >= 1) this.windows(ctx, T, w, 25, 3, w.z + 2.2, w.z + 3.4, night ? P.lit : '#3a4550');
            if (first && night) { const f = T(w.x + w.dx * 12.6, w.y + w.dy * 12.6, w.z + 1.4); ctx.fillStyle = '#fff6c8'; ctx.fillRect(f[0] - 1, f[1] - 1, 2, 2); }
          }]);
        }
      }
    }
    // elétricos (amarelos!)
    if (p >= 0.25) {
      for (const tr of this.trams) {
        const w = tr.path.at(tr.s, tr.pos);
        if (!onScreen(w.x, w.y, w.z)) continue;
        const dx = w.dx * tr.dir, dy = w.dy * tr.dir, z = w.z;
        items.push([w.x + w.y, () => this.drawTram(ctx, T, w.x, w.y, dx, dy, tr.len, p, P, z), w.x + dx * tr.len / 2, w.y + dy * tr.len / 2, z, w.x - dx * tr.len / 2, w.y - dy * tr.len / 2]);
      }
    }
    // cacilheiros
    if (p >= 0.125) {
      for (const f of this.ferries) {
        const w = f.pos.x === undefined ? f.path.at(f.s, f.pos) : f.pos;
        if (!onScreen(w.x, w.y, 0, 80)) continue;
        ctx.fillStyle = night ? '#41587a' : '#dcecf4';
        for (const [wx, wy, age] of f.wake) {
          const [sx, sy] = T(wx, wy, 0);
          const sp = age * 1.2 * p;
          ctx.fillRect(Math.round(sx - sp), Math.round(sy), 1, 1); ctx.fillRect(Math.round(sx + sp), Math.round(sy), 1, 1);
        }
        const dx = w.dx * f.dir, dy = w.dy * f.dir;
        items.push([w.x + w.y, () => {
          drawBox(ctx, T, w.x, w.y, dx, dy, 40, 10, 0, 2.6, night ? '#7a5a40' : '#e0743a', night ? '#6b4a33' : '#d0612a', night ? '#553a28' : '#a84b1f');
          drawBox(ctx, T, w.x - dx * 2, w.y - dy * 2, dx, dy, 24, 8, 2.6, 5.6, night ? '#5a6070' : '#f4f2ec', night ? '#59607a' : '#ecebe5', night ? '#44495a' : '#c9c7c0');
          this._p = p; if (p >= 1) this.windows(ctx, T, { x: w.x - dx * 2, y: w.y - dy * 2, dx, dy }, 24, 8, 3.6, 4.8, night ? P.lit : '#3a4550');
        }]);
      }
    }
    // pássaros e gaivotas
    if (p >= 0.5 && this.parte > 0.5) {
      for (const f of this.flocks) {
        if (!f.birds) continue;
        for (const b of f.birds) items.push([b.x + b.y + b.z, () => this.drawBird(ctx, T, b, f.k, p, night, f.state, f.zg)]);
      }
      for (const g of this.gulls) {
        const x = g.cx + Math.cos(g.a) * g.r, y = g.cy + Math.sin(g.a) * g.r;
        if (!onScreen(x, y, g.z)) continue;
        items.push([x + y + g.z, () => this.drawBird(ctx, T, { x, y, z: g.z + Math.sin(this.t + g.r) * 2, ph: g.r }, 2, p, night, 'fly', g.zg || 0)]);
      }
    }
    items.sort((a, b) => a[0] - b[0]);
    for (const it of items) {
      it[1]();
      if (this.occ && it.length > 2) {
        this.occ(it[2], it[3], it[4]);
        if (it.length > 5) this.occ(it[5], it[6], it[4]);
      }
    }
    // aviões por cima de tudo
    for (const pl of this.planes) {
      if (pl.x === undefined || !onScreen(pl.x, pl.y, pl.z + pl.r.z, 120)) continue;
      this.drawPlane(ctx, T, pl.x, pl.y, pl.z + pl.r.z, pl.ux, pl.uy, pl.tail, p, P, false, Math.min(pl.z + pl.r.z, H(pl.x, pl.y)));
    }
    // jogador
    const pl = this.player;
    if (pl && !this.oculto && !pl.posa) this.drawRolo(ctx, T, p, P.night);
    if (pl && !this.oculto) drawAircraft(ctx, T, pl.craft, pl.x, pl.y, pl.z + (pl.zLoop || 0), pl.dx, pl.dy, pl.roll + pl.bank, pl.pitch, this.t, pl.zg, P.night, p);
    if (this.after) this.after(ctx, T, view);
  }

  windows(ctx, T, w, L, Wd, z0, z1, col) {
    const nx = -w.dy, ny = w.dx, hl = L / 2, hw = Wd / 2, p = this._p;
    const sides = [[w.x - w.dx * hl - nx * hw, w.y - w.dy * hl - ny * hw, w.dx, w.dy],
      [w.x + w.dx * hl + nx * hw, w.y + w.dy * hl + ny * hw, -w.dx, -w.dy]];
    ctx.fillStyle = col;
    for (const [axw, ayw, ex, ey] of sides) {
      if (ey - ex <= 0) continue;
      const [ax, ay] = T(axw, ayw, z0);
      ctx.setTransform((ex - ey) * p, (ex + ey) / 2 * p, 0, -KZ * p, ax, ay);
      for (let u = 1.0; u < L - 1.4; u += 2.2) ctx.fillRect(u, 0, 1.3, z1 - z0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }

  drawCar(ctx, T, x, y, z, dx, dy, col, bus, p, P, player) {
    this._p = p;
    const night = P.night;
    const L = bus ? 12 : 4.4, Wd = bus ? 2.5 : 1.9, H = bus ? 3.1 : 1.45;
    const c0 = night ? col.map(c => shade(c, 0.45)) : col;
    if (bus) drawBox(ctx, T, x, y, dx, dy, L, Wd, z + 0.3, z + H, night ? '#56606e' : '#e9e7e1', night ? '#3e5a8a' : '#f2f1ec', night ? '#2c4369' : '#c9c7c0');
    else {
      drawBox(ctx, T, x, y, dx, dy, L, Wd, z + 0.25, z + 0.95, c0[0], c0[0], c0[1]);
      drawBox(ctx, T, x - dx * 0.3, y - dy * 0.3, dx, dy, 2.4, 1.6, z + 0.95, z + H, c0[0], night ? '#30384a' : '#55697a', night ? '#262c3b' : '#43535f');
    }
    if (night || player) {
      const f = T(x + dx * L / 2, y + dy * L / 2, z + 0.7), b = T(x - dx * L / 2, y - dy * L / 2, z + 0.7);
      if (night) { ctx.fillStyle = '#fff3c0'; ctx.fillRect(Math.round(f[0]) - 1, Math.round(f[1]) - 1, 2, 2); ctx.fillStyle = '#ff3b2f'; ctx.fillRect(Math.round(b[0]), Math.round(b[1]), 1, 1); }
    }
    if (player) {
      const [sx, sy] = T(x, y, z + H + 3);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 4, 3, 3);
      ctx.fillStyle = '#e43d2f'; ctx.fillRect(Math.round(sx), Math.round(sy) - 3, 1, 1);
    }
  }

  drawTram(ctx, T, x, y, dx, dy, len, p, P, z = 0) {
    this._p = p;
    const night = P.night;
    if (p < 0.5) { const [sx, sy] = T(x, y, z + 2); ctx.fillStyle = '#f5c400'; ctx.fillRect(Math.round(sx) - 1, Math.round(sy) - 1, 3, 2); return; }
    const yl = night ? '#b38f2a' : '#f7c613', yd = night ? '#8c6f1f' : '#d9a90a';
    drawBox(ctx, T, x, y, dx, dy, len, 2.3, z + 0.35, z + 1.7, yl, yl, yd);
    drawBox(ctx, T, x, y, dx, dy, len, 2.3, z + 1.7, z + 3.0, night ? '#cfc6a8' : '#fbf3d9', night ? '#bfb698' : '#f6eccb', night ? '#9d957b' : '#ddd1ac');
    drawBox(ctx, T, x, y, dx, dy, len - 0.6, 2.0, z + 3.0, z + 3.25, night ? '#6b6b70' : '#c9c7c2', '#8d8b86', '#77756f');
    if (p >= 1) this.windows(ctx, T, { x, y, dx, dy }, len, 2.3, z + 1.9, z + 2.75, night ? P.lit : '#3d4652');
    // trólei
    const a = T(x - dx * len * 0.3, y - dy * len * 0.3, z + 3.25), b = T(x - dx * len * 0.55, y - dy * len * 0.55, z + 5.6);
    ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
  }

  drawBird(ctx, T, b, k, p, night, state, zg = 0) {
    const [sx, sy] = T(b.x, b.y, b.z + zg);
    const col = k === 2 ? (night ? '#b8c0d0' : '#ffffff') : k === 0 ? (night ? '#6d7280' : '#8a8f99') : (night ? '#6c5a48' : '#8b6a4a');
    const X = Math.round(sx), Y = Math.round(sy);
    if (b.z > 0.5) {
      const [gx, gy] = T(b.x, b.y, zg);
      ctx.fillStyle = night ? '#0d1020' : '#5a5345'; ctx.fillRect(Math.round(gx), Math.round(gy), 1, 1);
      const flap = Math.sin(this.t * 14 + (b.ph || 0)) > 0;
      ctx.fillStyle = col;
      const w = p >= 2 ? 2 : 1;
      ctx.fillRect(X, Y, 1, 1);
      ctx.fillRect(X - w, Y - (flap ? 1 : 0), w, 1); ctx.fillRect(X + 1, Y - (flap ? 1 : 0), w, 1);
      if (k === 2 && p >= 2) { ctx.fillRect(X - 3, Y + (flap ? -1 : 1), 1, 1); ctx.fillRect(X + 3, Y + (flap ? -1 : 1), 1, 1); }
    } else {
      ctx.fillStyle = col;
      const peck = Math.sin(this.t * 3 + (b.ph || 0) * 4) > 0.7 ? 1 : 0;
      ctx.fillRect(X, Y - 1 + peck, p >= 2 ? 2 : 1, 1);
      if (p >= 2) { ctx.fillStyle = k === 0 ? '#5b616b' : '#6a5038'; ctx.fillRect(X, Y + peck, 2, 1); }
    }
  }

  drawPlane(ctx, T, x, y, z, dx, dy, tail, p, P, player, zg = 0) {
    const night = P.night;
    const rx = -dy, ry = dx;
    const pt = (f, r, zz = z) => T(x + dx * f + rx * r, y + dy * f + ry * r, zz);
    const shape = (zz, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      // fuselagem
      const fus = [[19, 0], [16, -1.9], [-16, -1.9], [-19, -0.6], [-19, 0.6], [-16, 1.9], [16, 1.9]];
      fus.forEach(([f, r], i) => { const q = pt(f, r, zz); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      for (const sg of [1, -1]) {
        const w = [[4, 1.8], [-3, 17.5], [-7, 17.5], [-5, 1.8]];
        w.forEach(([f, r], i) => { const q = pt(f, r * sg, zz); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
        ctx.closePath();
        const t = [[-13, 1.5], [-17, 6.5], [-19, 6.5], [-18, 1.5]];
        t.forEach(([f, r], i) => { const q = pt(f, r * sg, zz); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
        ctx.closePath();
      }
      ctx.fill();
    };
    if (z - zg > 0.5) shape(zg, night ? 'rgba(0,0,10,0.35)' : 'rgba(40,40,30,0.28)');
    shape(z, night ? '#7d8597' : '#c8ccd2');
    // corpo mais claro por cima
    ctx.fillStyle = night ? '#aab2c4' : '#f6f7f8';
    ctx.beginPath();
    [[18, 0], [15, -1.3], [-15, -1.3], [-15, 1.3], [15, 1.3]].forEach(([f, r], i) => { const q = pt(f, r, z + 1.5); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
    ctx.closePath(); ctx.fill();
    // deriva
    ctx.fillStyle = tail; ctx.beginPath();
    [[-12, 0, z + 1.5], [-19, 0, z + 1.5], [-19.5, 0, z + 9], [-16, 0, z + 9]].forEach(([f, r, zz], i) => { const q = pt(f, r, zz); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); });
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = tail; ctx.lineWidth = 1; ctx.beginPath(); let q = pt(-12, 0, z + 1.6), r = pt(-19, 0, z + 9); ctx.moveTo(q[0], q[1]); ctx.lineTo(r[0], r[1]); ctx.stroke();
    // luzes
    const blink = (this.t * 1.3) % 1 < 0.12;
    if (night || p >= 1) {
      q = pt(-5, 17.5); ctx.fillStyle = '#ff3030'; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
      q = pt(-5, -17.5); ctx.fillStyle = '#30ff60'; ctx.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1);
      if (blink) { q = pt(0, 0, z + 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); }
    }
  }
}

function shade(c, k) {
  const r = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) * k + 20 * (1 - k));
  return '#' + r.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
