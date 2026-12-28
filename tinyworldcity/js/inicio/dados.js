// Municípios, lugares e progresso. O progresso é só lido: quem grava é o jogo. O índice sai de pipeline/inicio.py.
import { T, num } from './idioma.js';
import { ler, gravar, colecao, diario, missoes, MAPAS } from '../progresso.js';
export { ler, gravar };
export const REG = {      // pasta: [região, region, cidade onde se decola]
  saopaulo: ['Grande São Paulo', 'Greater São Paulo', 'São Paulo'], campinas: ['Campinas e Jundiaí', 'Campinas and Jundiaí', 'Campinas'], santos: ['Baixada Santista', 'Santos and the coast', 'Santos'],
  doiscorregos: ['Dois Córregos e Bauru', 'Dois Córregos and Bauru', 'Dois Córregos'], valedoparaiba: ['Vale do Paraíba', 'Paraíba Valley', 'Aparecida'], litoralnorte: ['Litoral norte', 'North coast', 'Ubatuba'], sorocaba: ['Sorocaba e Itu', 'Sorocaba and Itu', 'Sorocaba'],
  araraquara: ['Araraquara e Barretos', 'Araraquara and Barretos', 'Araraquara'], ribeiraopreto: ['Ribeirão Preto e Franca', 'Ribeirão Preto and Franca', 'Ribeirão Preto'], circuitodasaguas: ['Circuito das Águas', 'Spa towns and hills', 'Amparo'], riopreto: ['Rio Preto e Olímpia', 'Rio Preto and Olímpia', 'São José do Rio Preto'],
  marilia: ['Marília e Araçatuba', 'Marília and Araçatuba', 'Marília'], prudente: ['Presidente Prudente', 'Presidente Prudente', 'Presidente Prudente'], botucatu: ['Botucatu e Itapetininga', 'Botucatu and Itapetininga', 'Botucatu'], valedoribeira: ['Vale do Ribeira', 'Ribeira Valley', 'Iguape'],
};
const W = new URL('../../', import.meta.url).href;      // a raiz do site
export const url = p => W + p, foto = r => url(`img/postal/${r}.webp`);
export const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[-’'`]/g, ' ').replace(/\s+/g, ' ').trim();
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// uma falha passageira da rede não pode deixar a página sem mapa
export async function pede(p, n = 3) { for (let i = 1; ; i++) try { const r = await fetch(url(p)); if (!r.ok) throw new Error(r.status); return await r.json(); } catch (e) { if (i >= n) throw e; await new Promise(k => setTimeout(k, 700 * i)); } }
let P = null;
export const dados = () => P ||= pede('sp/indice.json').then(prepara).catch(e => { P = null; throw e; });
function prepara(D) {
  D.mun = D.municipios.map(([n, x, y, r], i) => ({ n, x, y, r: D.regioes[r], pecas: [], sp: true, chave: norm(n), motivo: D.motivos?.[i] }));
  D.lug = D.lugares.map(([n, x, y, m], i) => { D.mun[m].pecas.push(i); return { i, n, x, y, m: D.mun[m], chave: norm(n) }; });
  D.lx = { n: 'Lisboa', chave: 'lisboa', r: 'lisboa', motivo: 'bonde', pecas: Array.from({ length: D.lisboa }, (_, i) => i) };
  D.total = D.lug.length + D.lisboa;
  D.achou = m => m.sp ? m.pecas.filter(i => D.tem.has(i)).length : D.temLx.size;
  D.visto = m => D.achou(m) > 0 || !!D.diario.cid[m.n];
  D.estado = m => { const n = D.achou(m); return n ? n >= m.pecas.length ? 'cheio' : 'parte' : D.visto(m) ? 'visto' : 'nao'; };
  D.dia = m => { const l = [D.diario.cid[m.n], ...m.pecas.map(i => D.diario.pecas[(m.sp ? 'sp' : 'lx') + i])].filter(Boolean); return l.length ? Math.min(...l) : 0; };      // primeiro dia lá; 0 sem data
  D.regiao = r => { if (r === 'lisboa') return { n: D.temLx.size, t: D.lisboa, mun: 1 }; const ms = D.mun.filter(m => m.r === r), s = f => ms.reduce((a, m) => a + f(m), 0); return { n: s(D.achou), t: s(m => m.pecas.length), mun: ms.length }; };
  D.nome = n => { const k = norm(n); return k === 'lisboa' || k === 'lisbon' ? D.lx : D.mun.find(m => m.chave === k); };
  // vivo: a coleção que o jogo tem na mão, { mapa, st }, mais nova que a gravada
  D.progresso = vivo => {
    const pega = (mapa, t) => { const o = vivo?.mapa === mapa ? vivo.st : colecao(mapa); return { found: (o?.found || []).filter(i => i < t), time: o?.time || 0, points: o?.points || 0, name: o?.name || '', best: Array.isArray(o?.best) ? o.best : [], geral: o?.geral || '' }; };
    D.diario = diario(); D.mis = missoes(); D.sp = pega('estado', D.lug.length); D.lisb = pega('lisboa', D.lisboa); D.tem = new Set(D.sp.found); D.temLx = new Set(D.lisb.found);
    D.achadas = D.tem.size + D.temLx.size; D.pontos = D.sp.points + D.lisb.points; D.tempo = D.sp.time + D.lisb.time; D.piloto = D.diario.nome || D.sp.name || D.lisb.name; D.visitadas = [...D.mun, D.lx].filter(D.visto);
    let nave = ''; for (const n in D.diario.naves) if (D.diario.naves[n] > (D.diario.naves[nave] || 0)) nave = n;
    try { nave ||= localStorage.getItem(MAPAS.estado.nave) || localStorage.getItem(MAPAS.lisboa.nave); } catch (e) { /* sem gravação */ } D.nave = NAVE[nave] ? nave : 'biplano';
  };
  D.progresso(); return D;
}
export const NAVE = { biplano: ['Biplano', 'Biplane'], hidro: ['Hidroavião', 'Seaplane'], disco: ['Disco voador', 'Flying saucer'] };
export const nomeDe = m => m.sp || m.m ? m.n : T('Lisboa', 'Lisbon');
const mun = m => m.m || m;
// o jogo já no ar, sobre o ponto escolhido
export const voar = m => mun(m).sp ? url(`${mun(m).r}/?voar=1#${m.x},${m.y},1.5,1`) : url('lisboa/?voar=1');
export const favoritos = { ler: () => { const f = ler('tinyworld.favoritos'); return Array.isArray(f) ? f : []; }, tem(n) { return this.ler().includes(n); }, troca(n) { const f = this.ler(), i = f.indexOf(n); i < 0 ? f.push(n) : f.splice(i, 1); gravar('tinyworld.favoritos', f); return i < 0; } };
export const tempo = s => { const m = Math.round(s / 60); return m >= 60 ? `${m / 60 | 0} h ${String(m % 60).padStart(2, '0')}` : `${m} min`; };
export const lugares = n => `${num(n)} ${n === 1 ? T('lugar', 'place') : T('lugares', 'places')}`;
export const cidades = n => `${num(n)} ${n === 1 ? T('cidade', 'town') : T('cidades', 'towns')}`;
// 0 igual, 1 começa por, 2 palavra começa por, 3 contém
const nota = (k, q) => k === q ? 0 : k.startsWith(q) ? 1 : k.includes(' ' + q) ? 2 : k.includes(q) ? 3 : 9;
let extra = null;
export const nomes = () => extra ||= pede('sp/busca.json', 2).then(l => l.map(([n, x, y, m, t]) => ({ n, x, y, mi: m, t, chave: norm(n) }))).catch(() => { extra = null; return []; });
export function procura(D, q, mais = [], max = 7) {
  q = norm(q); if (q.length < 2) return []; const out = [], cid = new Set();
  for (const m of [D.lx, ...D.mun]) { const k = Math.min(nota(m.chave, q), m === D.lx ? nota('lisbon', q) : 9); if (k < 9) { out.push([k, -m.pecas.length, m]); cid.add(m.chave); } }
  for (const r in REG) { const k = Math.min(nota(norm(REG[r][0]), q), nota(norm(REG[r][1]), q)); if (k < 3 && !cid.has(norm(REG[r][0]))) out.push([k + 1.5, 0, { ...D.nome(REG[r][2]), reg: r, n: T(REG[r][0], REG[r][1]) }]); }
  for (const l of D.lug) { const k = nota(l.chave, q); if (k < 9 && !cid.has(l.chave)) out.push([k + 2, 0, l]); }
  for (const l of mais) { const k = nota(l.chave, q); if (k < 9) out.push([k + 2.5, l.chave.length, l, l.m ||= D.mun[l.mi]]); }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, max).map(o => o[2]);
}
