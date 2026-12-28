// O roteiro em andamento: paradas feitas, a próxima, o caminho até ela e o fim. Quem desenha a lista e o prêmio é jogo/roteiros.js.
import { caminho, comprimento } from './rumo.js';
import { roteiro } from '../roteiros.js';
import { missoes, anotaMissoes, hoje } from '../progresso.js';
export const virar0 = (para, hd) => { const d = para - hd; return Math.max(-1, Math.min(1, Math.atan2(Math.sin(d), Math.cos(d)) * 2)); };
// em Lisboa o mapa é um retângulo inteiro; no contínuo há buracos entre as faixas
export const caminhoDe = (J, a, b) => J.CONT && caminho(J.dentro, J.info.chunk, a, b) || [b];
// ver: só para assistir no piloto automático; não mexe no que está guardado
export function comeca(J, id, ver) {
  const r = roteiro(id); if (!r || r.mapa !== J.game.mapa) return null; const itens = r.p.map(q => J.game.items[q[0]]);
  let e = missoes().rot[id]; const cheia = !!e && itens.every(it => e.p.includes(it.i)); if (ver && (!e || cheia)) e = { p: [], seg: 0 }; else if (!e || cheia) { const m = anotaMissoes(m => { const v = m.rot[id] || {}; m.rot[id] = { p: [], seg: 0, ...(v.fim ? { fim: v.fim } : {}), ...(v.rec ? { rec: v.rec } : {}) }; }); e = m.rot[id]; }
  const mi = { id, r, itens, falta: itens.filter(it => !e.p.includes(it.i)), seg: e.seg, pulou: !!e.pulou, trilha: [], em: 0 }; mi.alvo = mi.falta[0];
  // distância até a parada pelo caminho, e o próximo ponto dele quando não dá para ir em linha reta
  mi.rumo = pl => {
    const a = [pl.x, pl.y], b = [mi.alvo.x, mi.alvo.y], agora = performance.now(), u = mi.trilha.at(-1);
    if (!pl.auto && (!u || u[0] !== b[0] || u[1] !== b[1] || agora - mi.em > 5000)) { mi.em = agora; mi.trilha = caminhoDe(J, a, b); }
    while (!pl.auto && mi.trilha.length > 1 && Math.hypot(mi.trilha[0][0] - a[0], mi.trilha[0][1] - a[1]) < 700) mi.trilha.shift();
    return { d: comprimento(a, mi.trilha), via: mi.trilha.length > 1 ? mi.trilha[0] : null };
  };
  return J.S.missao = mi;
}
// passou por uma parada, no comando: devolve o que dizer
export function parou(J, it) {
  const mi = J.S.missao; mi.falta = mi.falta.filter(o => o !== it); if (mi.alvo === it || !mi.falta.includes(mi.alvo)) mi.alvo = mi.falta.find(o => mi.itens.indexOf(o) > mi.itens.indexOf(it)) || mi.falta[0]; const n = mi.itens.length, k = n - mi.falta.length, o = { mi, r: mi.r, k, n, fim: !mi.falta.length, novo: false, recorde: false };
  anotaMissoes(m => {
    const e = m.rot[mi.id] ||= { p: [], seg: 0 }; if (!e.p.includes(it.i)) e.p.push(it.i); e.seg = Math.round(mi.seg); if (mi.pulou) e.pulou = true;
    if (o.fim) { o.novo = !e.fim; e.fim ||= hoje(); o.seg = e.seg; if (!mi.pulou && e.seg > 0 && !(e.rec <= e.seg)) { o.recorde = !!e.rec; e.rec = e.seg; } delete e.pulou; }
  });
  if (o.fim) J.S.missao = null; return o;
}
// guarda o tempo desta volta. pulou: houve um salto ou piloto automático no meio, e o tempo já não vale como recorde
export function guarda(mi, pulou) { if (pulou && mi.falta.length < mi.itens.length) mi.pulou = true; anotaMissoes(m => { const e = m.rot[mi.id] ||= { p: [], seg: 0 }; if (e.p.length >= mi.itens.length) return; e.seg = Math.round(mi.seg); if (mi.pulou) e.pulou = true; }); }
export const zera = id => anotaMissoes(m => { const e = m.rot[id]; if (e) { e.p = []; e.seg = 0; delete e.pulou; } });
// põe o avião a uns 900 m da parada, do lado oposto ao da seguinte, já virado para ela
export async function posta(J, mi) {
  const a = mi.alvo, s = mi.itens[mi.itens.indexOf(a) + 1], g = s ? Math.atan2(a.y - s.y, a.x - s.x) : Math.PI * .75; let b = [a.x, a.y];
  for (const o of [0, .5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) { const p = [a.x + Math.cos(g + o) * 900, a.y + Math.sin(g + o) * 900]; if (J.dentro(...p) && J.dentro(p[0] + Math.cos(g + o) * 300, p[1] + Math.sin(g + o) * 300)) { b = p; break; } }
  await J.vai(...b); if (!J.life.player) J.voar(); const p = J.life.player; if (!p) return; const z = J.H(...b); Object.assign(p, { x: b[0], y: b[1], zg: z, z: Math.max(z, J.teto(...b)) + 90, hd: Math.atan2(a.y - b[1], a.x - b[0]) });
}
