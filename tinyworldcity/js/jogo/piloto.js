// O piloto automático dos roteiros: segue o caminho por dentro do mapa, passa por cima do relevo e dos prédios, dá a volta em cada
// parada enquanto a história está aberta e vai para a próxima. Nada do que ele voa conta como progresso (ver Game.update).
import { virar0, caminhoDe } from './missao.js';
const VOLTA = 170, PERTO = 260;       // raio da volta sobre o lugar; distância em que ela começa
export function liga(J, mi, { chegou, partiu, acabou }) {
  const pl = J.life.player, H = J.H, E = { i: mi.itens.indexOf(mi.alvo), fase: 'vai', t: 0, resta: 0, lado: 1, pts: [], olhou: 0, chao: 0 };
  const alvo = () => mi.itens[E.i], tracado = () => { mi.alvo = alvo(); E.pts = mi.trilha = caminhoDe(J, [pl.x, pl.y], [alvo().x, alvo().y]); };
  pl.mult = J.CONT ? 10 : 4; pl.freio = .1; tracado();
  // o teto do que vem pela frente, seis segundos adiante
  const altura = v => { let z = Math.max(J.teto(pl.x, pl.y), pl.zg); const n = Math.max(200, Math.min(3000, v * 6)), passo = Math.max(45, n / 24); for (let s = passo; s <= n; s += passo) z = Math.max(z, J.teto(pl.x + Math.cos(pl.hd) * s, pl.y + Math.sin(pl.hd) * s)); return z; };
  const segue = () => {
    if (E.fase !== 'mostra') return; pl.olha = null; partiu();
    if (E.i + 1 >= mi.itens.length) { E.fim = true; E.resta = Infinity; return acabou(); }      // fica dando a volta no último lugar
    E.i++;
    E.fase = 'vai'; tracado();
  };
  pl.auto = (p, dt) => {
    const o = alvo(), d = Math.hypot(o.x - p.x, o.y - p.y), M = p.mult || 1; let quer = 1, hd;
    if (E.fase === 'vai') {
      const passa = Math.max(260, p.v * 1.1); while (E.pts.length > 1 && Math.hypot(E.pts[0][0] - p.x, E.pts[0][1] - p.y) < passa) E.pts.shift();
      if (E.pts.length > 1 && (E.olhou += dt) > 8) { E.olhou = 0; if (!J.dentro(p.x + Math.cos(p.hd) * 900, p.y + Math.sin(p.hd) * 900)) tracado(); }
      hd = Math.atan2(E.pts[0][1] - p.y, E.pts[0][0] - p.x); const e = Math.abs(Math.atan2(Math.sin(hd - p.hd), Math.cos(hd - p.hd)));
      quer = Math.min(M, Math.max(1, (d - PERTO) / 330)); if (e > .5) quer = Math.min(quer, 3); if (e > 1.4) quer = Math.min(quer, 1.5);
      if (d < PERTO) { E.fase = 'mostra'; E.t = 0; const c = Math.cos(p.hd) * (o.y - p.y) - Math.sin(p.hd) * (o.x - p.x); E.lado = c > 0 ? 1 : -1; p.olha = { x: o.x, y: o.y, z: H(o.x, o.y) + 25 }; E.resta = chegou(o, E.i); }
    }
    if (E.fase === 'mostra') {      // roda em volta: na tangente, corrigindo para dentro ou para fora
      const a = Math.atan2(p.y - o.y, p.x - o.x); hd = a + E.lado * (Math.PI / 2 + Math.max(-.9, Math.min(1.1, (d - VOLTA) / 110))); quer = 1;
      E.t += dt; if (E.t >= E.resta) { segue(); hd = p.hd; }
    }
    p.freio += (quer / M - p.freio) * Math.min(1, dt * (quer / M < p.freio ? 2.4 : 1)); p.freio = Math.max(Math.min(1, .8 / M), Math.min(1, p.freio));
    p.steer = virar0(hd, p.hd); if ((E.chao -= dt) <= 0) { E.chao = .25; p.alvoZ = altura(p.v) + (E.fase === 'mostra' ? 38 : 50 + Math.min(60, p.v * .12)); }
  };
  return { E, segue: () => { if (E.fase === 'mostra') segue(); }, resta: () => E.fase === 'mostra' && !E.fim ? Math.max(0, Math.ceil(E.resta - E.t)) : 0, espera: s => { E.resta = Math.max(E.resta, E.t + s); }, retraca: () => { E.fase = 'vai'; tracado(); },
    // para a frente. Parado num lugar: segue. Já perto do próximo: passa ao outro. Longe: devolve o lugar, para a tela saltar até lá.
    proxima: () => { if (E.fase === 'vai' && Math.hypot(alvo().x - pl.x, alvo().y - pl.y) > 3000) return alvo(); if (!E.fim) { E.fase = 'mostra'; segue(); } return null; },
    fim: () => { pl.auto = null; pl.olha = null; delete pl.alvoZ; delete pl.freio; pl.mult = 1; pl.steer = 0; } };
}
