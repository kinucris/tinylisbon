// Ranking geral do Tiny World. Só entra quem aperta "Participar" no jogo.
// Guarda, por mapa: um código sorteado no navegador, o apelido, as peças, o tempo e os pontos. Mais nada.
//   GET    /tinyworldcity/api/ranking?mapa=estado
//   POST   { mapa, id, nome, pecas, segundos, pontos }   fica sempre o melhor resultado de cada um
//   DELETE { mapa, id }
const MAPAS = { estado: 1000, lisboa: 50 };          // peças que o mapa pode ter
const VISTOS = 50;
const FEIO = /(caralh|porra|buceta|bucet|foda|fodase|fdp|puta|puto|merda|viad|cuzao|cuzão|arromb|nazi|hitler|racist|estupr|fuck|shit|bitch|nigg|cunt|whore|https?:|www\.|\.com)/i;
const json = (o, s = 200, c = 'no-store') => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': c } });
const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

async function lista(env, mapa) {
  const [t, n] = await env.BANCO.batch([
    env.BANCO.prepare('SELECT nome, pecas, segundos, pontos FROM ranking WHERE mapa = ? ORDER BY pecas DESC, segundos LIMIT ?').bind(mapa, VISTOS),
    env.BANCO.prepare('SELECT COUNT(*) n FROM ranking WHERE mapa = ?').bind(mapa),
  ]);
  return { top: t.results, total: n.results[0].n };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname !== '/tinyworldcity/api/ranking') return env.ASSETS.fetch(req);
    try {
      if (req.method === 'GET') {
        const mapa = url.searchParams.get('mapa');
        return Object.hasOwn(MAPAS, mapa) ? json(await lista(env, mapa), 200, 'public, max-age=20') : json({ erro: 'mapa' }, 400);
      }
      if (req.method !== 'POST' && req.method !== 'DELETE') return json({ erro: 'método' }, 405);
      const { success } = await env.LIMITE.limit({ key: req.headers.get('cf-connecting-ip') || 'x' });
      if (!success) return json({ erro: 'devagar' }, 429);
      const corpo = await req.text();
      if (corpo.length > 600) return json({ erro: 'tamanho' }, 413);
      const d = JSON.parse(corpo);
      if (!d || !Object.hasOwn(MAPAS, d.mapa) || !/^[0-9a-f-]{36}$/.test(d.id)) return json({ erro: 'dados' }, 400);
      if (req.method === 'DELETE') {
        await env.BANCO.prepare('DELETE FROM ranking WHERE mapa = ? AND id = ?').bind(d.mapa, d.id).run();
        return json({ ok: true });
      }
      const nome = String(d.nome || '').normalize('NFC').replace(/[^\p{L}\p{N} .,'’_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (nome.length < 2 || FEIO.test(nome) || FEIO.test(nome.replace(/[ ._-]/g, ''))) return json({ erro: 'nome' }, 422);
      // o jogo corre no navegador e não dá para provar cada voo; isto só recusa o impossível
      if (!inteiro(d.pecas, 1, MAPAS[d.mapa]) || !inteiro(d.segundos, d.pecas * 2, 1e7) || !inteiro(d.pontos, d.pecas * 100, d.pecas * 150)) return json({ erro: 'resultado' }, 422);
      await env.BANCO.prepare(`INSERT INTO ranking (mapa, id, nome, pecas, segundos, pontos, quando) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)
        ON CONFLICT (mapa, id) DO UPDATE SET nome = excluded.nome,
          segundos = CASE WHEN excluded.pecas > pecas OR (excluded.pecas = pecas AND excluded.segundos < segundos) THEN excluded.segundos ELSE segundos END,
          pontos = CASE WHEN excluded.pecas > pecas OR (excluded.pecas = pecas AND excluded.segundos < segundos) THEN excluded.pontos ELSE pontos END,
          quando = excluded.quando, pecas = MAX(pecas, excluded.pecas)`)
        .bind(d.mapa, d.id, nome, d.pecas, d.segundos, d.pontos, new Date().toISOString().slice(0, 10)).run();
      const [eu, l] = [await env.BANCO.prepare('SELECT nome, pecas, segundos, pontos FROM ranking WHERE mapa = ? AND id = ?').bind(d.mapa, d.id).first(), await lista(env, d.mapa)];
      const p = await env.BANCO.prepare('SELECT COUNT(*) n FROM ranking WHERE mapa = ?1 AND (pecas > ?2 OR (pecas = ?2 AND segundos < ?3))').bind(d.mapa, eu.pecas, eu.segundos).first();
      return json({ ...l, eu, posicao: p.n + 1 });
    } catch (e) {
      return json({ erro: e instanceof SyntaxError ? 'dados' : 'servidor' }, e instanceof SyntaxError ? 400 : 500);
    }
  },
};
