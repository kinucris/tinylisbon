// Ranking geral do Tiny World. Só entra quem aperta "Participar" no jogo.
// Guarda, por mapa: um código sorteado no navegador, o apelido, as peças, o tempo e os pontos. Mais nada.
//   GET    /tinyworldcity/api/ranking?mapa=estado
//   POST   { mapa, id, nome, pecas, segundos, pontos }   fica sempre o melhor resultado de cada um
//   DELETE { mapa, id }
const MAPAS = { estado: 1000, lisboa: 50 };          // só valem se o índice do jogo não puder ser lido
const VISTOS = 50, GUARDA = 60;                      // quantos aparecem na lista; por quantos segundos ela serve a todos sem ir ao banco
// Outros rankings usam a mesma tabela: a coluna `mapa` leva "estado@semana-2026-53". Só o geral está ligado; para ligar
// outro basta dizer aqui que chaves ele aceita. { geral, semana, mes, regiao, desafio, roteiro }
const RECORTES = { geral: v => !v };
const FEIO = /(caralh|porra|buceta|bucet|foda|fodase|fdp|puta|puto|merda|viad|cuzao|cuzão|arromb|nazi|hitler|racist|estupr|fuck|shit|bitch|nigg|cunt|whore|https?:|www\.|\.com)/i;
const json = (o, s = 200, c = 'no-store') => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': c } });
const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

// o quadro pedido: o mapa e, no futuro, o recorte. null se não existir
export function quadro(mapa, recorte = 'geral', valor = '') {
  if (!Object.hasOwn(MAPAS, mapa) || !Object.hasOwn(RECORTES, recorte) || !RECORTES[recorte](valor)) return null;
  return recorte === 'geral' ? mapa : `${mapa}@${recorte}-${valor}`;
}
// quantas peças cada mapa tem agora: o próprio índice do jogo, lido uma vez por cópia do programa (é um arquivo, não gasta banco)
let totais = null;
async function limite(env, url, mapa) {
  totais ||= env.ASSETS.fetch(new Request(new URL('/tinyworldcity/sp/indice.json', url))).then(r => r.json()).then(o => {
    if (!(o.lugares.length > 0 && o.lisboa > 0)) throw new Error('índice'); return { estado: o.lugares.length, lisboa: o.lisboa };
  });
  try { return (await totais)[mapa]; } catch (e) { totais = null; return MAPAS[mapa]; }
}
const daLista = (env, q) => [
  env.BANCO.prepare('SELECT nome, pecas, segundos, pontos FROM ranking WHERE mapa = ? ORDER BY pecas DESC, segundos LIMIT ?').bind(q, VISTOS),
  env.BANCO.prepare('SELECT COUNT(*) n FROM ranking WHERE mapa = ?').bind(q),
];
const lista = ([t, n]) => ({ top: t.results, total: n.results[0].n });

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname !== '/tinyworldcity/api/ranking') return env.ASSETS.fetch(req);
    const copia = globalThis.caches?.default, chave = q => `${url.origin}${url.pathname}?quadro=${encodeURIComponent(q)}`;
    const guarda = (q, l) => { const r = json(l, 200, `public, max-age=${GUARDA}`); if (copia) ctx.waitUntil(copia.put(chave(q), r.clone())); return r; };
    try {
      if (req.method === 'GET') {
        const p = url.searchParams, q = quadro(p.get('mapa'), p.get('recorte') || undefined, p.get('valor') || undefined);
        if (!q) return json({ erro: 'mapa' }, 400);
        return await copia?.match(chave(q)) || guarda(q, lista(await env.BANCO.batch(daLista(env, q))));
      }
      if (req.method !== 'POST' && req.method !== 'DELETE') return json({ erro: 'método' }, 405);
      const { success } = await env.LIMITE.limit({ key: req.headers.get('cf-connecting-ip') || 'x' });
      if (!success) return json({ erro: 'devagar' }, 429);
      const corpo = await req.text();
      if (corpo.length > 600) return json({ erro: 'tamanho' }, 413);
      const d = JSON.parse(corpo), q = d && quadro(d.mapa, d.recorte, d.valor);
      if (!q || !/^[0-9a-f-]{36}$/.test(d.id)) return json({ erro: 'dados' }, 400);
      if (req.method === 'DELETE') {
        await env.BANCO.prepare('DELETE FROM ranking WHERE mapa = ? AND id = ?').bind(q, d.id).run();
        if (copia) ctx.waitUntil(copia.delete(chave(q)));
        return json({ ok: true });
      }
      const nome = String(d.nome || '').normalize('NFC').replace(/[^\p{L}\p{N} .,'’_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (nome.length < 2 || FEIO.test(nome) || FEIO.test(nome.replace(/[ ._-]/g, ''))) return json({ erro: 'nome' }, 422);
      // o jogo corre no navegador e não dá para provar cada voo; isto só recusa o impossível
      if (!inteiro(d.pecas, 1, await limite(env, url, d.mapa)) || !inteiro(d.segundos, d.pecas * 2, 1e7) || !inteiro(d.pontos, d.pecas * 100, d.pecas * 150)) return json({ erro: 'resultado' }, 422);
      // tudo numa ida só ao banco
      const [, eu, p, ...l] = await env.BANCO.batch([
        env.BANCO.prepare(`INSERT INTO ranking (mapa, id, nome, pecas, segundos, pontos, quando) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
        ON CONFLICT (mapa, id) DO UPDATE SET nome = excluded.nome,
          segundos = CASE WHEN excluded.pecas > pecas OR (excluded.pecas = pecas AND excluded.segundos < segundos) THEN excluded.segundos ELSE segundos END,
          pontos = CASE WHEN excluded.pecas > pecas OR (excluded.pecas = pecas AND excluded.segundos < segundos) THEN excluded.pontos ELSE pontos END,
          quando = excluded.quando, pecas = MAX(pecas, excluded.pecas)`)
          .bind(q, d.id, nome, d.pecas, d.segundos, d.pontos, new Date().toISOString().slice(0, 10)),
        env.BANCO.prepare('SELECT nome, pecas, segundos, pontos FROM ranking WHERE mapa = ? AND id = ?').bind(q, d.id),
        env.BANCO.prepare(`SELECT COUNT(*) n FROM ranking r JOIN (SELECT pecas p, segundos s FROM ranking WHERE mapa = ?1 AND id = ?2) e
          WHERE r.mapa = ?1 AND (r.pecas > e.p OR (r.pecas = e.p AND r.segundos < e.s))`).bind(q, d.id),
        ...daLista(env, q),
      ]);
      const nova = lista(l); guarda(q, nova);
      return json({ ...nova, eu: eu.results[0], posicao: p.results[0].n + 1 });
    } catch (e) {
      return json({ erro: e instanceof SyntaxError ? 'dados' : 'servidor' }, e instanceof SyntaxError ? 400 : 500);
    }
  },
};
