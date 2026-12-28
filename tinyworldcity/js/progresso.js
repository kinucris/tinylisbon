// O que o jogador guarda neste navegador: coleções, diário de viagem, cópia em arquivo. Sem tela e sem dependências.
// Cada peça tem um NÚMERO PERMANENTE (registro em pipeline/pecas.json). É o número que as coleções sempre gravaram em `found`,
// por isso gravações antigas valem como estão, e uma versão anterior do jogo também lê as novas.
export const MAPAS = {
  estado: { chave: 'tinyworld.estado.pecas.v1', letra: 'sp', nave: 'tinyworld.estado.aeronave' },
  lisboa: { chave: 'tinylisbon.azulejos.v1', letra: 'lx', nave: 'tinylisbon.aeronave' },
};
const DIARIO = 'tinyworld.viagem', MISSOES = 'tinyworld.missoes', ANTES = 'tinyworld.antes', LISTAS = ['tinyworld.favoritos', 'tinyworld.lugares'], NAVES = ['biplano', 'hidro', 'disco'];
export const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
export const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const texto = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : {}, pos = v => Number.isFinite(v) && v > 0 ? v : 0;
const pecas = l => Array.isArray(l) ? [...new Set(l.filter(i => Number.isInteger(i) && i >= 0 && i < 20000))] : [];
const nome = v => typeof v === 'string' ? v.trim().slice(0, 24) : '';

// quem jogou os dois mapas separados, antes de se juntarem: grãos 0 a 35, pisos 36 a 92
export function herda() {
  const g = ler('tinyworld.doiscorregos.graos.v1'), s = ler('tinyworld.saopaulo.pisos.v1'); if (!g && !s) return null;
  return { found: [...pecas(g?.found).filter(i => i < 36), ...pecas(s?.found).filter(i => i < 57).map(i => i + 36)], time: pos(g?.time) + pos(s?.time), points: pos(g?.points) + pos(s?.points), name: nome(g?.name) || nome(s?.name), best: [] };
}
// a coleção de um mapa, ou null. Campos que esta versão não conhece ficam na gravação.
export function colecao(mapa) {
  const o = ler(MAPAS[mapa].chave); if (o && typeof o === 'object' && Array.isArray(o.found)) return { ...o, found: pecas(o.found), time: pos(o.time), points: pos(o.points), name: nome(o.name), best: recordes(o.best) };
  return mapa === 'estado' ? herda() : null;
}
const recordes = b => Array.isArray(b) ? b.filter(r => r && typeof r.name === 'string' && pos(r.cards)).map(r => ({ name: r.name.slice(0, 24), cards: r.cards, time: pos(r.time), points: pos(r.points), date: String(r.date || '').slice(0, 10) })) : [];
const ordena = b => b.sort((a, c) => c.cards - a.cards || a.time - c.time).slice(0, 50);
// ranking deste navegador: o melhor resultado de cada nome
export function recorde(st) {
  if (!st.found.length) return; const cur = { name: st.name, cards: st.found.length, time: Math.round(st.time), points: st.points, date: new Date().toISOString().slice(0, 10) };
  const e = st.best.find(r => r.name === cur.name); if (!e) st.best.push(cur); else if (cur.cards > e.cards || cur.cards === e.cards && cur.time < e.time) Object.assign(e, cur);
  st.best = ordena(st.best);
}

// ---- diário: distância, dias e cidades. Começou em 27/12/2026; o que veio antes não tem data nem distância.
export const hoje = (d = new Date()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export function diario() {
  const o = obj(ler(DIARIO)), mapa = m => Object.fromEntries(Object.entries(obj(m)).filter(([, v]) => Number.isInteger(v) && v > 0));
  return { ini: Number.isInteger(o.ini) ? o.ini : 0, antes: o.antes === true, m: pos(o.m), naves: Object.fromEntries(NAVES.map(n => [n, pos(obj(o.naves)[n])])), pecas: mapa(o.pecas), cid: mapa(o.cid), nome: nome(o.nome) };
}
// soma ao que está gravado agora, para duas abas abertas não se apagarem
export function anota({ m = 0, nave, seg = 0, peca, cidade, nome: n, voo }) {
  const d = diario(), h = hoje();
  if (voo && !d.ini) { d.ini = h; d.antes = Object.keys(MAPAS).some(k => colecao(k)?.found.length); }
  d.m = Math.round(d.m + m); if (NAVES.includes(nave)) d.naves[nave] = Math.round(d.naves[nave] + seg);
  if (peca) d.pecas[peca] ||= h; if (cidade) d.cid[cidade] ||= h; if (n) d.nome = nome(n); return gravar(DIARIO, d);
}

// ---- roteiros, conquistas e prêmios em uso. rot: { id: { p: paradas feitas, seg: tempo desta volta, fim: dia, rec: melhor tempo } }, conq: { id: dia }.
// Só acrescenta: uma conquista registrada não some quando o mapa cresce.
export function missoes() {
  const o = obj(ler(MISSOES)), rot = {}, conq = {}, usa = {}, id = k => /^[a-z]{2,20}$/.test(k);
  for (const [k, v] of Object.entries(obj(o.rot))) if (id(k) && v && typeof v === 'object') { const r = rot[k] = { p: pecas(v.p), seg: pos(v.seg) }; if (Number.isInteger(v.fim) && v.fim > 0) r.fim = v.fim; if (pos(v.rec)) r.rec = v.rec; if (v.pulou === true) r.pulou = true; }
  for (const [k, v] of Object.entries(obj(o.conq))) if (id(k) && Number.isInteger(v) && v > 0) conq[k] = v;
  for (const [k, v] of Object.entries(obj(o.usa))) if (id(k) && typeof v === 'string' && id(v)) usa[k] = v;
  return { rot, conq, usa, ini: o.ini === true };
}
export function anotaMissoes(f) { const m = missoes(); f(m); gravar(MISSOES, m); return m; }
function juntaMissoes(a, b) {
  const r = { rot: { ...b.rot }, conq: { ...b.conq }, usa: { ...b.usa, ...a.usa }, ini: a.ini || b.ini }, cedo = (x, y) => Math.min(x || 1 / 0, y || 1 / 0);
  for (const k in a.conq) r.conq[k] = cedo(a.conq[k], b.conq[k]);
  for (const k in a.rot) { const x = a.rot[k], y = b.rot[k]; if (!y) { r.rot[k] = x; continue; } const z = r.rot[k] = { ...(y.p.length > x.p.length ? y : x) }; if (x.fim || y.fim) z.fim = cedo(x.fim, y.fim); if (x.rec || y.rec) z.rec = cedo(x.rec, y.rec); }
  return r;
}

// ---- juntar duas coleções sem perder nada. Juntar duas vezes o mesmo arquivo dá o mesmo resultado.
export function junta(a, b) {
  if (!a) return b; if (!b) return a; const A = new Set(a.found), so = b.found.filter(i => !A.has(i)), B = new Set(b.found);
  const r = { ...b, ...a, found: [...a.found, ...so], name: a.found.length || !b.name ? a.name || b.name : b.name, geral: a.geral || b.geral }, n = r.found.length;
  if (so.length) { const tudo = a.found.every(i => B.has(i)), f = tudo ? 1 : so.length / b.found.length; r.time = tudo ? b.time : a.time + b.time * f; r.points = tudo ? b.points : a.points + b.points * f; }
  r.points = Math.max(n * 100, Math.min(n * 150, Math.round(r.points / 10) * 10)); r.best = [...a.best];
  for (const x of b.best) { const e = r.best.find(y => y.name === x.name); if (!e) r.best.push(x); else if (x.cards > e.cards || x.cards === e.cards && x.time < e.time) Object.assign(e, x); }
  r.best = ordena(r.best); if (!r.geral) delete r.geral; return r;
}
function juntaDiario(a, b) {
  const cedo = (x, y) => { const r = { ...y, ...x }; for (const k in r) r[k] = Math.min(x[k] || 1 / 0, y[k] || 1 / 0); return r; };
  return { ini: a.ini && b.ini ? Math.min(a.ini, b.ini) : a.ini || b.ini, antes: a.antes || b.antes, m: Math.max(a.m, b.m), naves: Object.fromEntries(NAVES.map(n => [n, Math.max(a.naves[n], b.naves[n])])), pecas: cedo(a.pecas, b.pecas), cid: cedo(a.cid, b.cid), nome: a.nome || b.nome };
}

// ---- o arquivo. Vai para o computador do jogador; nada sobe para a internet.
export function exporta() {
  return { jogo: 'Tiny World', formato: 1, em: new Date().toISOString(), estado: colecao('estado'), lisboa: colecao('lisboa'), viagem: diario(), missoes: missoes(), favoritos: ler(LISTAS[0]) || [], lugares: ler(LISTAS[1]) || [], naves: Object.fromEntries(Object.entries(MAPAS).map(([k, v]) => [k, texto(v.nave)])) };
}
const CHAVES = () => [...Object.values(MAPAS).flatMap(m => [m.chave, m.nave]), DIARIO, MISSOES, ...LISTAS];
export function guardaAntes(motivo) { return gravar(ANTES, { motivo, em: Date.now(), k: Object.fromEntries(CHAVES().map(k => [k, texto(k)])) }); }
export const temAntes = () => { const a = ler(ANTES); return a && a.k && typeof a.k === 'object' ? a : null; };
function repoe(k) { for (const c of CHAVES()) if (!(c in k)) continue; else if (typeof k[c] === 'string') localStorage.setItem(c, k[c]); else localStorage.removeItem(c); }
export function desfaz() { const a = temAntes(); if (!a) return false; const m = missoes(); repoe(a.k); if (a.motivo === 'nova') gravar(MISSOES, juntaMissoes(missoes(), m)); localStorage.removeItem(ANTES); return true; }
// junta o arquivo ao que está aqui. Devolve quantas peças novas vieram; em caso de erro, nada muda.
export function importa(t) {
  let o; if (typeof t !== 'string' || t.length > 3e6) throw new Error('arquivo'); try { o = JSON.parse(t); } catch (e) { throw new Error('arquivo'); }
  if (!o || o.jogo !== 'Tiny World' || !Number.isInteger(o.formato)) throw new Error('arquivo'); if (o.formato > 1) throw new Error('novo');
  const limpa = c => c && typeof c === 'object' && Array.isArray(c.found) ? { found: pecas(c.found), time: pos(c.time), points: pos(c.points), name: nome(c.name), best: recordes(c.best), ...(/^[0-9a-f-]{36}$/.test(c.geral) ? { geral: c.geral } : {}) } : null;
  if (!limpa(o.estado) && !limpa(o.lisboa)) throw new Error('arquivo');
  if (!guardaAntes('arquivo')) throw new Error('cheio');
  let novas = 0, ok = true;
  for (const m in MAPAS) { const a = colecao(m), b = limpa(o[m]), r = junta(a, b); if (!b) continue; novas += r.found.length - (a ? a.found.length : 0); ok &&= gravar(MAPAS[m].chave, r); if (!texto(MAPAS[m].nave) && NAVES.includes(o.naves?.[m])) try { localStorage.setItem(MAPAS[m].nave, o.naves[m]); } catch (e) { ok = false; } }
  const v = obj(o.viagem), d = diario(); gravar(DIARIO, v); const b = diario(); ok &&= gravar(DIARIO, juntaDiario(d, b));
  const mi = missoes(); gravar(MISSOES, obj(o.missoes)); const mj = missoes(); ok &&= gravar(MISSOES, juntaMissoes(mi, mj));
  LISTAS.forEach((k, i) => { const x = o[['favoritos', 'lugares'][i]], y = ler(k); if (Array.isArray(x)) ok &&= gravar(k, [...new Set([...(Array.isArray(y) ? y : []), ...x.filter(s => typeof s === 'string' && s.length < 60)])].slice(0, 2000)); });
  if (!ok) { desfaz(); throw new Error('cheio'); } return novas;
}
