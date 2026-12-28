// O cartão-postal: a cena do jogo com o que a pessoa escolher por cima. É desenhado em tamanho final; a prévia é a própria imagem.
import { T, num, lang } from '../inicio/idioma.js';
import { ic } from '../inicio/icones.js';
import { conquistas } from '../conquistas.js';
import { ROTEIROS, PREMIOS, roteiro, tem as ganhou } from '../roteiros.js';
import { moldura, B } from './moldura.js';
import { dados, NAVE, ler, gravar, esc, nomeDe } from '../inicio/dados.js';
import { pontos, carimbo, carimboRoteiro } from '../inicio/pixel.js';
import { FONTE, creditos, linhas, pinta, solta, arquivo, nomeDoArquivo, baixa, podeEnviar, envia, svg, logo } from './imagem.js';
import { qr } from './qr.js';
const K = 'tinyworld.postal', TAM = { q: [1080, 1080], v: [1080, 1920], h: [1920, 1080] }, ZOOM = [[1, 1], [1, 2], [1, 3], [2, 2], [2, 3], [2, 4]];      // [nível do desenho, pixels por pixel]
const O = { f: 'q', cidade: true, carimbo: true, piloto: true, nave: true, lugar: true, dist: false, logo: true, site: true, qr: true, moldura: 'simples' };
{ const g = ler(K); if (g && typeof g === 'object') for (const k in O) if (typeof g[k] === typeof O[k]) O[k] = g[k]; if (!TAM[O.f]) O.f = 'q'; if (!PREMIOS.moldura[O.moldura]) O.moldura = 'simples'; }
let J, el, D, A, C = null, vez = 0, blob = null;
const $ = s => el.querySelector(s), KZ = 1.15;

// ---- o que há para dizer deste ponto
function chao(X, Y) { let x = Y + X / 2, y = Y - X / 2; for (let k = 0, x0 = x, y0 = y; k < 4; k++) { const d = J.H(x, y) * KZ; x = x0 + d; y = y0 + d; } return [x, y]; }
function perto(m) { let b = null, bd = Infinity; for (const c of D.mun) { const d = (c.x - m[0]) ** 2 + (c.y - m[1]) ** 2; if (d < bd) { bd = d; b = c; } } return b; }
function lugarPerto([x, y]) { let b = null, bd = 900; for (const i of J.game.vizinhos(x, y, 900)) { if (!J.game.found.has(i.i)) continue; const d = Math.hypot(i.x - x, i.y - y); if (d < bd) { bd = d; b = i; } } return b; }
function situa() {      // cidade, lugar e link seguem o que está no meio do quadro
  const p = A.voo && !A.andou ? [J.life.player.x, J.life.player.y] : A.it && !A.andou ? [A.it.px, A.it.py] : chao(A.X, A.Y), m = J.CONT ? perto(p) : D.lx; A.p = p; A.m = m; A.lugar = A.it && !A.andou ? A.it : lugarPerto(p);
  const base = (document.querySelector('link[rel=canonical]')?.href || location.origin + location.pathname).replace(/[^/]*\/?$/, ''); A.link = `${base}${m.r}/#${Math.round(p[0])},${Math.round(p[1])},1.6${J.CONT ? ',1' : ''}`; A.site = base.replace(/^https?:\/\//, '').replace(/\/$/, '');
  if (!A.escreveu) A.msg = J.S.voou || D.estado(m) !== 'nao' ? T(`Eu sobrevoei ${nomeDe(m)} no Tiny World!`, `I flew over ${nomeDe(m)} in Tiny World!`) : T(`Olha ${nomeDe(m)} no Tiny World!`, `Look at ${nomeDe(m)} in Tiny World!`);
}
const km = m => `${(m / 1000).toLocaleString(lang === 'en' ? 'en' : 'pt-BR', { maximumFractionDigits: m < 1e5 ? 1 : 0 })} km`;
function fatos() {
  const l = []; if (O.lugar && A.lugar) l.push(A.lugar.n); if (O.piloto && D.piloto) l.push(`${T('Piloto', 'Pilot')}: ${D.piloto}`); if (O.nave) l.push(T(...NAVE[J.life.craft])); if (O.dist && D.diario.m >= 100) l.push(T(`${km(D.diario.m)} voados`, `${km(D.diario.m)} flown`)); if (A.conq) l.push(`${T('Conquista', 'Achievement')}: ${A.conq}`); return l;
}

// ---- desenho
const selos = new Map();
function selo() {
  const r = roteiro(A.rot), e = r ? 'cheio' : D.estado(A.m), k = (r ? '@' + r.id + lang : A.m.n) + e; if (e === 'nao') return null; if (!selos.has(k)) { selos.set(k, null); svg(r ? carimboRoteiro(T(r.selo, r.n[1]), r.motivo, true) : carimbo(nomeDe(A.m), e, null, A.m.motivo), 448, 448).then(i => { selos.set(k, i); A && (A.sujo = true); }).catch(() => {}); } return selos.get(k);
}
function titulo(g, t, x, y, larg) {      // o nome da cidade em letras de pixel, com contorno
  let ls = [t], w = pontos(t).w, k = Math.floor(larg / w); if (k < 8 && t.includes(' ')) { const p = t.split(' '); let b = 1, bd = Infinity; for (let i = 1; i < p.length; i++) { const d = Math.max(p.slice(0, i).join(' ').length, p.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } ls = [p.slice(0, b).join(' '), p.slice(b).join(' ')]; w = Math.max(...ls.map(s => pontos(s).w)); k = Math.floor(larg / w); }
  k = Math.max(3, Math.min(k, ls.length > 1 ? 10 : 13)); const o = Math.round(k * .6);
  ls.forEach((s, i) => { const { px, w } = pontos(s), x0 = Math.round(x - w * k / 2), y0 = y + (3 + i * 12) * k; g.fillStyle = '#16364a'; for (const [a, b] of px) g.fillRect(x0 + a * k - o, y0 + b * k - o, k + 2 * o, k + 3 * o); g.fillStyle = '#ffdf5a'; for (const [a, b] of px) g.fillRect(x0 + a * k, y0 + b * k, k, k); });
}
let marca = null, QR = ['', null], F = null;
// com moldura, o cartão inteiro é desenhado menor, dentro dela: nada fica coberto, nem os créditos
const comMoldura = () => O.moldura !== 'simples' && ganhou(D.mis, PREMIOS.moldura[O.moldura]) ? B : 0;
function desenha() {
  const [W, H] = TAM[O.f], b = comMoldura(); if (!b) return cartao(C, W, H); F ||= document.createElement('canvas'); const falta = cartao(F, W - 2 * b, H - 2 * b); if (C.width !== W || C.height !== H) { C.width = W; C.height = H; }
  const g = C.getContext('2d'); g.drawImage(F, b, b); moldura(g, O.moldura, W, H); return falta;
}
function cartao(C, W, H) {      // devolve quantos pedaços do mapa faltam
  const deitado = O.f === 'h', m = 30, lw = W - 2 * m; if (C.width !== W || C.height !== H) { C.width = W; C.height = H; } const g = C.getContext('2d'); g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  // a faixa de baixo cresce com o que foi escolhido
  const tq = O.qr ? (deitado ? 200 : O.f === 'v' ? 270 : 220) : 0, larg = lw - (tq ? tq + 34 : 0), fg = O.f === 'v' ? 60 : 48, fi = O.f === 'v' ? 32 : 27, fc = 17;
  // a frase encolhe até um quarto para caber numa linha só; se nem assim, volta ao tamanho cheio em várias
  const frase = A.msg.trim().replace(/Tiny World/g, 'Tiny\u00a0World'), tam = f => { g.font = `900 ${f}px ${FONTE}`; }; let fm = fg; tam(fm); while (fm > fg * .76 && g.measureText(frase).width > larg) tam(--fm); if (g.measureText(frase).width > larg) tam(fm = Math.round(fg * .9)); const msg = frase ? linhas(g, frase, larg).slice(0, 4) : []; g.font = `600 ${fi}px ${FONTE}`; const f = fatos(), inf = []; for (const x of f) { const c = inf.length ? inf.at(-1) + '  ·  ' + x : x; if (inf.length && g.measureText(c).width <= larg) inf[inf.length - 1] = c; else inf.push(...linhas(g, x, larg)); }
  const pe = O.logo || O.site ? 62 : 0; g.font = `500 ${fc}px ${FONTE}`; const cr = linhas(g, creditos(J.CONT), lw), aCr = cr.length * fc * 1.35;
  const aTx = msg.length * fm * 1.14 + (inf.length ? inf.length * fi * 1.4 + 6 : 0) + (pe ? pe + 14 : 0), corpo = Math.max(aTx, tq), faixa = Math.round((corpo ? corpo + 26 : 0) + aCr + 34), sh = H - m - faixa, meio = [A.X, A.Y], [p, n] = ZOOM[A.z];
  g.fillStyle = '#fffdf7'; g.fillRect(0, 0, W, H); const falta = pinta(J, g, { x: m, y: m, w: lw, h: sh - m + 6, X: meio[0], Y: meio[1], p, n, maquete: J.S.tilt, onde: A.onde }); A.k = p * n;
  if (O.cidade) titulo(g, nomeDe(A.m), W / 2, m + 34, lw * .86);
  const s = O.carimbo && selo(); if (s) { const t = O.f === 'v' ? 270 : 220; g.save(); g.translate(W - m - t * .62, sh - t * .56); g.rotate(-.16); g.fillStyle = '#fffdf7'; g.beginPath(); g.arc(0, 0, t * .53, 0, 7); g.fill(); g.drawImage(s, -t / 2, -t / 2, t, t); g.restore(); }
  let y = sh + 28; const x = m + 4; g.fillStyle = '#16364a'; g.font = `900 ${fm}px ${FONTE}`; for (const t of msg) { y += fm * 1.14; g.fillText(t, x, y - fm * .3); } if (inf.length) y += 6; g.fillStyle = '#4f473d'; g.font = `600 ${fi}px ${FONTE}`; for (const t of inf) { y += fi * 1.4; g.fillText(t, x, y - fi * .4); }
  if (pe) { y = Math.max(y + 14, sh + 28 + corpo - pe); let lx = x; if (O.logo && marca) { g.drawImage(marca, lx, y, 232, 60); lx += 222; } if (O.site) { g.fillStyle = '#1f6289'; g.font = `700 27px ${FONTE}`; g.fillText(A.site, lx, y + 40); } }
  if (tq) { if (QR[0] !== A.link) QR = [A.link, qr(A.link)]; const M = QR[1], q = Math.floor(tq / (M.length + 2)), t = q * M.length, qx = W - m - 6 - t, qy = Math.round(sh + 28 + (tq - t) / 2); g.fillStyle = '#16364a'; M.forEach((l, b) => l.forEach((c, a) => { if (c) g.fillRect(qx + a * q, qy + b * q, q, q); })); }
  g.fillStyle = '#655c50'; g.font = `500 ${fc}px ${FONTE}`; cr.forEach((t, i) => g.fillText(t, x, H - 16 - (cr.length - 1 - i) * fc * 1.35)); return falta;
}
// enquanto a folha está aberta: se algo mudou, redesenha até o mapa chegar inteiro e então prepara o arquivo
let ult = '', falta = 1, desde = 0;
function passo(v) {
  if (v !== vez) return; requestAnimationFrame(() => passo(v)); const S = J.S, sig = [A.X, A.Y, A.z, A.msg, A.conq, A.rot, S.night, S.tilt, lang, J.life.craft, ...Object.values(O)].join('|'), agora = performance.now();
  if (sig !== ult || A.sujo) { ult = sig; A.sujo = false; falta = 1; desde = agora; blob = null; pronto(false); } if (!falta) return;
  falta = desenha(); if (falta && agora - desde > 15000) { falta = 0; $('#p-diz').textContent = T('Uma parte do mapa não chegou. Confira a internet.', 'Part of the map did not arrive. Check your connection.'); }
  if (!falta && !A.arrasta) { const s = sig; arquivo(C).then(b => { if (v === vez && s === ult && !falta) { blob = b; pronto(true); } }).catch(() => { $('#p-diz').textContent = T('Este aparelho não conseguiu gerar a imagem.', 'This device could not create the image.'); }); }
}
function pronto(s) { el.querySelectorAll('[data-pronto]').forEach(b => { b.disabled = !s; }); C.setAttribute('aria-busy', !s); }

// ---- a folha
const caixa = (k, t) => `<label class="lin"><span>${t}</span><input type="checkbox" data-o="${k}"${O[k] ? ' checked' : ''}></label>`;
const FORMA = () => [['q', T('Quadrado', 'Square')], ['v', T('Em pé', 'Portrait')], ['h', T('Deitado', 'Landscape')]];
function opcoes() {
  const cq = conquistas(D).filter(c => c.ok).map(c => c.n), rs = ROTEIROS.filter(r => D.mis.rot[r.id]?.fim); if (A.rot && !rs.some(r => r.id === A.rot)) A.rot = ''; if (!cq.includes(A.conq)) A.conq = '';
  const MO = Object.entries(PREMIOS.moldura), minha = comMoldura() ? O.moldura : 'simples';
  return `<label class="lin larga"><span>${T('Moldura', 'Frame')}</span><select data-mold>${MO.map(([k, p]) => { const s = ganhou(D.mis, p); return `<option value="${k}"${k === minha ? ' selected' : ''}${s ? '' : ' disabled'}>${T(...p.n)}${s ? '' : ` (${T('roteiro', 'route')} ${T(...roteiro(p.de[1]).n)})`}</option>`; }).join('')}</select></label>` + [caixa('cidade', T('Nome da cidade', 'Town name')), D.estado(A.m) !== 'nao' || A.rot ? caixa('carimbo', T('Carimbo', 'Stamp')) : '', D.piloto ? caixa('piloto', T('Nome do piloto', 'Pilot name')) : '', caixa('nave', T('Aeronave', 'Aircraft')), A.lugar ? caixa('lugar', T('Lugar visitado', 'Place visited')) : '', D.diario.m >= 100 ? caixa('dist', T('Distância voada', 'Distance flown')) : '', caixa('logo', T('Logotipo', 'Logo')), caixa('site', T('Endereço do site', 'Site address')), caixa('qr', T('Código QR do lugar', 'QR code to this spot'))].join('')
    + (rs.length ? `<label class="lin larga"><span>${T('Qual carimbo', 'Which stamp')}</span><select data-rot><option value="">${T('Da cidade', 'The town')}</option>${rs.map(r => `<option value="${r.id}"${r.id === A.rot ? ' selected' : ''}>${T(...r.n)}</option>`).join('')}</select></label>` : '')
    + (cq.length ? `<label class="lin larga"><span>${T('Conquista', 'Achievement')}</span><select data-conq><option value="">${T('Nenhuma', 'None')}</option>${cq.map(c => `<option${c === A.conq ? ' selected' : ''}>${c}</option>`).join('')}</select></label>` : '');
}
function refazOpcoes() { const h = opcoes(); if (A.op !== h) { A.op = h; $('#p-op').innerHTML = h; } const i = $('#p-msg'); if (!A.escreveu) i.value = A.msg; }
export async function monta(caixa, j, it, op) {
  J = j; el = caixa; el.dataset.quer = '1'; const lingua = A && !el.classList.contains('hide'); [D, marca] = await Promise.all([dados(), logo()]); if (el.dataset.quer !== '1') return; D.progresso({ mapa: J.game.mapa, st: { ...J.game.st, found: [...J.game.found] } });
  if (!lingua) {
    const pl = J.life.player, alvo = Math.max(pl || it ? 4 : 1, J.cam.z * 1080 / Math.min(innerWidth, 1080) * .9);      // com avião ou lugar em cena, perto o bastante para vê-lo
    let z = 0; ZOOM.forEach(([p, n], i) => { if (Math.abs(Math.log(p * n / alvo)) < Math.abs(Math.log(ZOOM[z][0] * ZOOM[z][1] / alvo))) z = i; });
    const [X, Y] = it ? J.W2I(it.px, it.py, J.H(it.px, it.py) + 12) : pl ? J.W2I(pl.x, pl.y, pl.z + (pl.zLoop || 0)) : [J.cam.X, J.cam.Y]; A = { it, voo: !!pl && !it, X, Y, X0: X, Y0: Y, z, conq: '', rot: op?.rot || '', msg: op?.msg || '', escreveu: !!op?.msg }; if (op?.moldura) O.moldura = op.moldura; if (pl && it) { const x = it.px - 34, y = it.py + 34, z = J.H(x, y); A.onde = { x, y, z: Math.max(z, J.H(it.px, it.py)) + 52, zg: z, zLoop: 0, roll: 0, pitch: 0, posa: true }; }
  }
  situa();
  el.innerHTML = `<header class="p-topo"><h2>${T('Cartão-postal', 'Postcard')}</h2><button class="fx" data-fecha aria-label="${T('Fechar', 'Close')}">${ic('x')}</button></header><div class="p-folha"><div class="p-cena"><div class="p-lona" data-f="${O.f}"></div>
    <div class="p-mexe"><button type="button" data-p="menos" aria-label="${T('Afastar', 'Zoom out')}">${ic('menos')}</button><button type="button" data-p="mais" aria-label="${T('Aproximar', 'Zoom in')}">${ic('mais')}</button><button type="button" data-p="centro" aria-label="${T('Voltar ao centro', 'Back to the centre')}">${ic('alvo')}</button><button type="button" data-acao="noite" aria-pressed="${J.S.night}" aria-label="${T('Dia e noite', 'Day and night')}">${ic('lua')}</button><button type="button" data-acao="maquete" aria-pressed="${J.S.tilt}" aria-label="${T('Efeito maquete', 'Tilt-shift effect')}">${ic('maquete')}</button></div><p class="nota">${T('Arraste a imagem para enquadrar.', 'Drag the picture to frame it.')}</p></div>
    <div class="p-lado"><div class="p-forma" role="group" aria-label="${T('Formato', 'Format')}">${FORMA().map(([k, n]) => `<button type="button" data-forma="${k}" aria-pressed="${O.f === k}"><i class="${k}"></i>${n}<small>${TAM[k].join(' × ')}</small></button>`).join('')}</div>
    <label class="p-txt" for="p-msg">${T('Mensagem', 'Message')}</label><input id="p-msg" maxlength="90" autocomplete="off" value="${esc(A.msg)}"><div id="p-op"></div><p class="nota">${T('Os créditos do mapa vão sempre na imagem. Ela é feita no seu aparelho e não é enviada a ninguém.', 'Map credits are always on the picture. It is made on your device and is not sent to anyone.')}</p></div></div>
    <div class="p-pe"><p id="p-diz" role="status"></p><button type="button" class="bt cl" data-p="link">${ic('link', 20)}${T('Copiar link', 'Copy link')}</button>${podeEnviar() ? `<button type="button" class="bt cl" data-p="envia" data-pronto disabled>${ic('seta', 20)}${T('Compartilhar', 'Share')}</button>` : ''}<button type="button" class="bt am" data-p="baixa" data-pronto disabled>${ic('baixa', 20)}${T('Baixar', 'Download')}</button></div>`;
  C ||= document.createElement('canvas'); C.setAttribute('role', 'img'); C.setAttribute('aria-label', T('Prévia do cartão-postal', 'Postcard preview')); $('.p-lona').append(C); A.op = ''; refazOpcoes(); ult = ''; el.onclick = clica; el.onchange = el.oninput = muda; arrasta(); passo(++vez);
}
export function fim() { delete el.dataset.quer; vez++; A = null; blob = null; solta(); if (C) { C.width = C.height = 1; } F = null; }
function clica(e) {
  const b = e.target.closest('button'); if (!b) return; if (b.dataset.forma) { O.f = b.dataset.forma; gravar(K, O); $('.p-lona').dataset.f = O.f; el.querySelectorAll('[data-forma]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
  const nome = () => nomeDoArquivo(nomeDe(A.m) + ' ' + { q: 'quadrado', v: 'vertical', h: 'horizontal' }[O.f]), diz = t => { $('#p-diz').textContent = t; };
  ({ mais: () => { A.z = Math.min(ZOOM.length - 1, A.z + 1); }, menos: () => { A.z = Math.max(0, A.z - 1); }, centro: () => { A.X = A.X0; A.Y = A.Y0; A.andou = false; situa(); refazOpcoes(); },
    baixa: () => { if (blob) { baixa(blob, nome()); diz(T('Pronto. A imagem está nos seus downloads.', 'Done. The picture is in your downloads.')); } }, envia: async () => { if (blob && !await envia(blob, nome(), `${A.msg} ${A.link}`.trim())) diz(T('Não deu para compartilhar daqui. Baixe a imagem.', 'Sharing did not work here. Download the picture.')); },
    link: async () => { try { await navigator.clipboard.writeText(A.link); diz(T(`Link de ${nomeDe(A.m)} copiado`, `Link to ${nomeDe(A.m)} copied`)); } catch (x) { diz(A.link); } } })[b.dataset.p]?.();
}
function muda(e) {
  const c = e.target; if (c.id === 'p-msg') { A.msg = c.value; A.escreveu = true; return; } if (c.dataset.o && e.type === 'change') { O[c.dataset.o] = c.checked; gravar(K, O); } if ('conq' in c.dataset) A.conq = c.value; if ('mold' in c.dataset) { O.moldura = c.value; gravar(K, O); } if ('rot' in c.dataset) { A.rot = c.value; refazOpcoes(); }
}
function arrasta() {
  let de = null; C.onpointerdown = e => { de = [e.clientX, e.clientY, A.X, A.Y]; A.arrasta = true; C.setPointerCapture(e.pointerId); };
  C.onpointermove = e => { if (!de) return; const r = C.width / C.clientWidth / A.k, x = de[2] - (e.clientX - de[0]) * r, y = de[3] - (e.clientY - de[1]) * r, [a, b] = chao(x, y); if (!J.dentro(a, b)) return; A.X = x; A.Y = y; A.andou = Math.hypot(x - A.X0, y - A.Y0) > 40; };
  C.onpointerup = C.onpointercancel = () => { if (!de) return; de = null; A.arrasta = false; situa(); refazOpcoes(); A.sujo = true; };
}
