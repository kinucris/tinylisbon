// Tiny World — miniaturas dos monumentos, montadas com caixas, pirâmides e telhados.
// Cada cidade traz a sua lista em monumentos.js:
// [nome, lat, lon, raio de corte (m), altura total (m), desenho, rotação (rad), alcance do desenho (m), se passar do corte]
// A miniatura substitui os prédios genéricos cujo centro cai no raio de corte.
import { drawBox, KZ, CLAREIRAS } from './render.js';
import { H } from './terrain.js';

export function miniatures(LIST, LL2W) {
  const out = [];
  for (const [n, lat, lon, cut, h, fn, rot, alcance] of LIST) {
    if (!fn) continue;
    const [x, y] = LL2W(lat, lon);
    for (const [a, b, raio] of fn.livre || []) CLAREIRAS.push([x + a, y + b, raio]);
    const r = (alcance || cut) + 6;
    const o = { t: 'lm', n, x, y, h, cut, rot, fn, depth: x + y + 0.5 };
    // refeito quando chega o relevo fino do sítio
    o.assenta = () => { const z = o.z = H(x, y); o.ib = [x - y - r * 1.5, (x + y) / 2 - (z + h) * KZ - r, x - y + r * 1.5, (x + y) / 2 - z * KZ + r]; };
    o.assenta();
    o.draw = (ctx, T, p, P) => fn(ctx, T, o, p, P, kit(ctx, T, o, P));
    out.push(o);
  }
  return out;
}

// desenho num referencial local: u ao longo de (ca, sa), v perpendicular
function kit(ctx, T, o, P) {
  const ca = Math.cos(o.rot), sa = Math.sin(o.rot);
  const at = (u, v) => [o.x + ca * u - sa * v, o.y + sa * u + ca * v];
  const box = (u, v, L, W, z0, z1, c = P.stone) => {
    if (typeof c === 'string') c = [c, c, c];
    const [x, y] = at(u, v);
    drawBox(ctx, T, x, y, ca, sa, L, W, o.z + z0, o.z + z1, c[2] || c[0], c[0], c[1]);
  };
  const pyr = (u, v, L, W, z0, h, c = P.stone) => {
    if (typeof c === 'string') c = [c, c, c];
    const hl = L / 2, hw = W / 2, base = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([a, b]) => at(u + a, v + b));
    const [ax, ay] = at(u, v), apex = T(ax, ay, o.z + z0 + h);
    for (let i = 0; i < 4; i++) {
      const a = base[i], b = base[(i + 1) % 4], ex = b[0] - a[0], ey = b[1] - a[1];
      if (ey - ex <= 0) continue;
      const pa = T(a[0], a[1], o.z + z0), pb = T(b[0], b[1], o.z + z0);
      ctx.fillStyle = -ex > ey ? c[0] : c[1];
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.lineTo(apex[0], apex[1]); ctx.closePath(); ctx.fill();
    }
  };
  // ameias à volta de um retângulo
  const crenels = (u, v, L, W, z, s = 1.2, c = P.stone) => {
    const pts = [];
    for (let a = -L / 2 + s / 2; a <= L / 2 - s / 2 + 0.01; a += s * 2) { pts.push([a, -W / 2 + s / 2]); pts.push([a, W / 2 - s / 2]); }
    for (let b = -W / 2 + s * 2.5; b <= W / 2 - s * 2.5 + 0.01; b += s * 2) { pts.push([-L / 2 + s / 2, b]); pts.push([L / 2 - s / 2, b]); }
    pts.sort((p, q) => (at(u + p[0], v + p[1])[0] + at(u + p[0], v + p[1])[1]) - (at(u + q[0], v + q[1])[0] + at(u + q[0], v + q[1])[1]));
    for (const [a, b] of pts) box(u + a, v + b, s, s, z, z + s * 1.1, c);
  };
  // janela/arco escuro numa face (u fixo = face leste se sinal +)
  const dot = (u, v, z, col, w = 1, h = 1) => { const [x, y] = at(u, v); const [sx, sy] = T(x, y, o.z + z); ctx.fillStyle = col; ctx.fillRect(Math.round(sx), Math.round(sy), w, h); };
  // telhado de duas águas com a cumeeira ao longo de u; `end`: cor da empena
  const gable = (u, v, L, W, z0, h, roof, end) => {
    const P3 = (a, b, z) => { const [x, y] = at(u + a, v + b); return T(x, y, o.z + z); }, l = L / 2, w = W / 2;
    const face = (col, ...q) => { ctx.fillStyle = col; ctx.beginPath(); q.forEach((c, i) => (i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.closePath(); ctx.fill(); };
    const near = ca - sa >= 0 ? 1 : -1, e = ca + sa >= 0 ? 1 : -1;   // lado de v e topo de u virados para nós
    face(roof[1], P3(-l, -near * w, z0), P3(l, -near * w, z0), P3(l, 0, z0 + h), P3(-l, 0, z0 + h));
    face(roof[0], P3(-l, near * w, z0), P3(l, near * w, z0), P3(l, 0, z0 + h), P3(-l, 0, z0 + h));
    if (end) face(end, P3(e * l, -w, z0), P3(e * l, w, z0), P3(e * l, 0, z0 + h));
  };
  // retângulo pintado numa face vertical: 'u' (face virada a ±u, em u fixo) ou 'v'
  // `lado` (±1): para que lado a face olha, quando a peça não está no centro
  const pane = (side, u, v, w, z0, z1, col, lado) => {
    const n = side === 'u' ? (ca + sa) * (lado || Math.sign(u || 1)) : (ca - sa) * (lado || Math.sign(v || 1));
    if (n <= 0) return;
    const a = side === 'u' ? at(u, v - w / 2) : at(u - w / 2, v), b = side === 'u' ? at(u, v + w / 2) : at(u + w / 2, v);
    const q = [T(a[0], a[1], o.z + z0), T(b[0], b[1], o.z + z0), T(b[0], b[1], o.z + z1), T(a[0], a[1], o.z + z1)];
    ctx.fillStyle = col; ctx.beginPath(); q.forEach((c, i) => (i ? ctx.lineTo(c[0], c[1]) : ctx.moveTo(c[0], c[1]))); ctx.closePath(); ctx.fill();
  };
  return { box, pyr, crenels, dot, at, gable, pane };
}
