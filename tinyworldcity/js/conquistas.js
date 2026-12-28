// As conquistas: o que pedem, quanto já foi feito e o que dão. D vem de inicio/dados.js, com o progresso já lido.
import { T } from './inicio/idioma.js';
import { hoje, missoes, anotaMissoes } from './progresso.js';
import { ROTEIROS } from './roteiros.js';
// as 15 cidades paulistas de praia, e as regiões que não são a capital nem o litoral
const PRAIA = 'Ubatuba|Caraguatatuba|São Sebastião|Ilhabela|Bertioga|Guarujá|Santos|São Vicente|Praia Grande|Mongaguá|Itanhaém|Peruíbe|Iguape|Ilha Comprida|Cananéia'.split('|'), FORA = ['saopaulo', 'santos', 'litoralnorte', 'valedoribeira'];
// [id, desenho, nome, o que fazer, feito, quanto precisa]
const lista = D => {
  const v = D.visitadas, M = D.mis, feitos = ROTEIROS.filter(r => M.rot[r.id]?.fim).length, cheias = D.mun.filter(m => D.estado(m) === 'cheio').length, sp = v.filter(m => m.sp).length, regs = new Set(D.mun.map(m => m.r).filter(r => !FORA.includes(r)));
  return [
    ['voo', 'aviao', T('Primeiro voo', 'First flight'), T('Voe o seu primeiro quilômetro', 'Fly your first kilometre'), D.achadas ? 1 : Math.min(1, D.diario.m / 1000), 1],
    ['cidade', 'igreja', T('Primeira cidade', 'First town'), T('Sobrevoe o centro de uma cidade', 'Fly over the centre of a town'), v.length, 1],
    ['peca', 'cafe', T('Primeira peça', 'First piece'), T('Entre num círculo dourado', 'Fly into a golden ring'), D.achadas, 1],
    ['completa', 'coreto', T('Primeira cidade completa', 'First town completed'), T('Ache todos os lugares de uma cidade', 'Find every place in one town'), cheias, 1],
    ['roteiro', 'estacao', T('Primeiro roteiro', 'First route'), T('Termine um roteiro no comando do avião', 'Finish a route at the controls'), feitos, 1],
    ['relogio', 'relogio', T('Contra o relógio', 'Against the clock'), T('Bata o tempo de um roteiro com desafio', 'Beat the time on a route with a challenge'), ROTEIROS.some(r => r.meta && M.rot[r.id]?.rec <= r.meta) ? 1 : 0, 1],
    ['atlantico', 'bonde', T('Atravessou o Atlântico', 'Crossed the Atlantic'), T('Ache um azulejo em Lisboa', 'Find a tile in Lisbon'), D.temLx.size, 1],
    ['dez', 'casario', T('Dez cidades', 'Ten towns'), T('Visite dez cidades', 'Visit ten towns'), v.length, 10],
    ['pecas', 'museu', T('Cem peças', 'A hundred pieces'), T('Junte cem peças, somando os mapas', 'Collect a hundred pieces across both maps'), D.achadas, 100],
    ['litoral', 'onda', T('Explorador do litoral', 'Coast explorer'), T(`Visite as ${PRAIA.length} cidades de praia de São Paulo`, `Visit all ${PRAIA.length} beach towns in São Paulo`), v.filter(m => PRAIA.includes(m.n)).length, PRAIA.length],
    ['interior', 'laranja', T('Explorador do interior', 'Countryside explorer'), T(`Visite uma cidade em cada uma das ${regs.size} regiões do interior`, `Visit a town in each of the ${regs.size} inland regions`), new Set(v.map(m => m.r).filter(r => regs.has(r))).size, regs.size],
    ['km', 'moinho', T('Mil quilômetros', 'A thousand kilometres'), T('Voe mil quilômetros no comando', 'Fly a thousand kilometres at the controls'), Math.floor(D.diario.m / 1000), 1000],
    ['cem', 'ponte', T('Cem cidades', 'A hundred towns'), T('Visite cem cidades', 'Visit a hundred towns'), v.length, 100],
    ['roteiros', 'tropeiro', T('Todos os roteiros', 'Every route'), T(`Termine os ${ROTEIROS.length} roteiros`, `Finish all ${ROTEIROS.length} routes`), feitos, ROTEIROS.length],
    ['estado', 'torre', T('Todas as cidades de São Paulo', 'Every town in São Paulo'), T(`Visite os ${D.mun.length} municípios`, `Visit all ${D.mun.length} towns`), sp, D.mun.length],
    ['colecao', 'cupula', T('Coleção completa', 'Complete collection'), T('Ache todas as peças dos dois mapas', 'Find every piece on both maps'), D.achadas, D.total],
  ];
};
export const conquistas = D => lista(D).map(([id, motivo, n, d, tem, quer]) => ({ id, motivo, n, d, tem: Math.min(tem, quer), quer, dia: D.mis.conq[id] || 0, ok: tem >= quer || !!D.mis.conq[id] }));
// registra as que acabaram de ser cumpridas e as devolve. Na primeira vez, o que a pessoa já tinha feito entra sem aviso.
export function registra(D) {
  const c = conquistas(D).filter(x => x.ok && !x.dia); if (!c.length && D.mis.ini) return [];
  const calado = !D.mis.ini && D.achadas > 1; D.mis = anotaMissoes(m => { for (const x of c) m.conq[x.id] ||= hoje(); m.ini = true; }); return calado ? [] : c;
}
