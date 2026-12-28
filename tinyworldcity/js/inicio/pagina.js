// Página inicial: atlas, busca, cartões-postais, passaporte e ranking. Os textos estão no HTML; aqui entram os dados.
import { dados, REG, foto, url, voar, favoritos, tempo, lugares, cidades, nomeDe, NAVE, esc, ler, gravar } from './dados.js';
import { conquistas } from '../conquistas.js';
import { missoes } from '../progresso.js';
import { ROTEIROS, TIPO, premiosDe, feitas, kmTexto, minutos } from '../roteiros.js';
import { liga } from './busca.js';
import { pinta, ic } from './icones.js';
import { carimbo } from './pixel.js';
import { biplano, ilustra } from './biplano.js';
import { idioma, T, aoMudar, num } from './idioma.js';
import { Mapa } from './mapa.js';
import { setupAd } from '../anuncio.js';
import { area, patrocinio, pronto } from '../comercial.js';
import * as R from '../ranking.js';
const $ = i => document.getElementById(i), quando = (e, f) => { const o = new IntersectionObserver(v => { if (v.some(x => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '400px' }); o.observe(e); };
pinta(); idioma(); setupAd(); quando($('como'), ilustra);

// ---- menu e configurações
const menu = o => { $('nav').classList.toggle('on', o); $('abre-menu').setAttribute('aria-expanded', o); };
$('abre-menu').onclick = () => menu(!$('nav').classList.contains('on'));
$('nav').addEventListener('click', e => { if (e.target.closest('a, #ajustar')) menu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && $('nav').classList.contains('on')) { menu(false); $('abre-menu').focus(); } });
document.addEventListener('pointerdown', e => { if (!e.target.closest('#nav, #abre-menu')) menu(false); });
const raiz = document.documentElement, caixas = [...$('ajustes').querySelectorAll('input')];
$('ajustar').onclick = () => { for (const c of caixas) c.checked = raiz.classList.contains(c.value); $('ajustes').showModal(); };
for (const c of caixas) c.onchange = () => { raiz.classList.toggle(c.value, c.checked); gravar('tinyworld.ajustes', caixas.filter(k => k.checked).map(k => k.value)); };
$('aj-ok').onclick = () => $('ajustes').close(); $('ajustes').onclick = e => { if (e.target === $('ajustes')) $('ajustes').close(); };

// ---- tudo o que depende dos dados
let D, mp, aberta = null, aba = 'dst';
const largo = () => innerWidth > 900, margens = () => largo() ? [90, 60, 40, innerWidth > 1180 ? 430 : 370] : innerHeight <= 450 ? [14, 14, 40, 14] : [66, 66, 40, 14];
function falhou() {
  $('regs').innerHTML = `<li class="falha">${T('O mapa não carregou. Os cartões-postais logo abaixo continuam funcionando.', 'The map did not load. The postcards below still work.')}<br><button type="button" class="bt am">${T('Tentar de novo', 'Try again')}</button></li>`;
  $('regs').querySelector('button').onclick = comeca;
}
async function comeca() {
  try { D = await dados(); } catch (e) { return falhou(); }
  mp = new Mapa($('mp'), D, { pad: margens(), aoEscolher: m => abre(m) });
  let modo = largo(); addEventListener('resize', () => { mp.pad = margens(); if (modo !== largo()) { modo = largo(); mp.tudo(true, true); } });
  $('zin').onclick = () => mp.zoom(1.7); $('zout').onclick = () => mp.zoom(1 / 1.7); $('ztudo').onclick = fecha;
  $('mp').addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); mp.zoom(Math.exp(-e.deltaY * .006), e.offsetX, e.offsetY); } }, { passive: false });
  $('mp').addEventListener('keydown', e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) mp.anda(k[0] * 90, k[1] * 90); else if (e.key === '+' || e.key === '=') mp.zoom(1.5); else if (e.key === '-') mp.zoom(1 / 1.5); else return; e.preventDefault(); });
  escreve();
  // o jogo grava o progresso; quem volta com a seta do navegador precisa ver o passaporte em dia
  addEventListener('pageshow', e => { if (e.persisted) { roteiros(); D.progresso(); escreve(); mp.pinta(); } });
}
function escreve() {
  if (!D) return;
  $('n-mun').textContent = num(D.mun.length); $('n-lug').textContent = num(D.lug.length); $('n-pct').textContent = D.pct + '%';
  const nomes = Object.keys(REG);
  $('regs').innerHTML = nomes.map((r, k) => { const g = D.regiao(r); return `<li><button type="button" data-r="${r}"><span class="mini" style="background-position-x:-${D.regioes.indexOf(r) * 66}px"></span><span><b>${T(REG[r][0], REG[r][1])}</b><small>${cidades(g.mun)} · ${g.n ? T(`${g.n} de ${lugares(g.t)}`, `${g.n} of ${lugares(g.t)}`) : lugares(g.t)}</small></span>${ic('seta', 20)}</button></li>`; }).join('');
  ultimo(); postais(); passaporte(); if (aberta) abre(aberta, false);
}
$('regs').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) regiao(b.dataset.r); });
$('mais-regs').onclick = () => { $('regs').classList.add('todas'); $('regs').querySelector('li:nth-child(6) button')?.focus({ preventScroll: true }); };
function regiao(r) {
  const ms = D.mun.filter(m => m.r === r), xs = ms.map(m => m.x / 1000), ys = ms.map(m => m.y / 1000);
  abre(D.nome(REG[r][2]), false, true); mp.mexeu = true; mp.caixa(Math.min(...xs) - 8, Math.min(...ys) - 8, Math.max(...xs) + 8, Math.max(...ys) + 8);
}
// o jogo grava onde o último voo parou: [pasta, x, y]
function ultimo() {
  const u = ler('tinyworld.ultimo'), a = $('cont'); a.hidden = true; if (!Array.isArray(u) || !Number.isFinite(u[1]) || !Number.isFinite(u[2])) return;
  if (u[0] === 'lisboa') { a.href = url(`lisboa/?voar=1#${u[1]},${u[2]},1.5`); a.querySelector('small').textContent = nomeDe(D.lx); }
  else if (REG[u[0]]) { let b = D.mun[0], d = 1 / 0; for (const m of D.mun) { const k = Math.hypot(m.x - u[1], m.y - u[2]); if (k < d) { d = k; b = m; } } a.href = url(`${b.r}/?voar=1#${u[1]},${u[2]},1.5,1`); a.querySelector('small').textContent = T('perto de ', 'near ') + b.n; }
  else return; a.hidden = false;
}

// ---- cartão da cidade. m pode ser um município ou um lugar da busca (m.m é o município dele)
function abre(m, foca = true, foco = false) {
  aberta = m; const c = m.m || m, alvo = m.m ? { ...c, n: m.n, x: m.x, y: m.y } : c, n = D.achou(c), t = c.pecas.length, nome = nomeDe(m), f = favoritos.tem(c.n), capital = c.sp ? REG[c.r][2] : c.n;
  mp.escolhe(alvo, foca); const F = $('ficha');
  F.innerHTML = `<div class="img" style="background-image:url(${foto(c.r)})">${capital === c.n && !m.m ? '' : `<small>${T('Imagem da região', 'Picture of the region')}: ${capital}</small>`}<button type="button" class="fav" aria-pressed="${f}" aria-label="${T('Favoritar', 'Favourite')} ${esc(nomeDe(c))}">${ic('fav')}</button></div>
    <div class="in"><h2>${esc(nome)}</h2><p>${m.m ? `${T('Perto de', 'Near')} ${esc(c.n)}, São Paulo` : c.sp ? `São Paulo, ${T('Brasil', 'Brazil')}` : 'Portugal'} · ${T(`${n} de ${lugares(t)}`, `${n} of ${lugares(t)}`)}</p><div class="barra"><i style="width:${t ? n / t * 100 : 0}%"></i></div>
    <a class="bt am" href="${voar(alvo)}">${ic('aviao', 24)}${nome.length > 16 ? T('Voar para cá', 'Fly here') : T('Voar para ', 'Fly to ') + esc(nome)}</a>
    ${c.sp ? `<ul class="lug">${c.pecas.slice(0, 4).map(i => `<li class="${D.tem.has(i) ? 'ok' : ''}">${ic('estrela', 20)}<span>${esc(D.lug[i].n)}${D.tem.has(i) ? `<span class="sr"> (${T('já é seu', 'collected')})</span>` : ''}</span></li>`).join('')}${t > 4 ? `<li>${T(`e mais ${t - 4}`, `and ${t - 4} more`)}</li>` : ''}</ul>` : ''}
    <button type="button" class="volta">${ic('mapa', 20)}${T('Ver todas as regiões', 'See all regions')}</button></div>`;
  F.hidden = false; $('lista').hidden = true; $('lado').classList.add('esc'); $('lado').scrollTop = 0; $('diz').textContent = nome;
  F.querySelector('.volta').onclick = () => { fecha(); $('q').focus({ preventScroll: true }); };
  F.querySelector('.fav').onclick = e => { e.currentTarget.setAttribute('aria-pressed', favoritos.troca(c.n)); postais(); };
  if (foco) F.querySelector('.bt').focus({ preventScroll: largo() });
}
function fecha() { aberta = null; $('ficha').hidden = true; $('lista').hidden = false; $('lado').classList.remove('esc'); mp.sel = mp.rota = null; mp.mexeu = false; mp.tudo(false, false); }
const escolhe = (m, foco) => { if (!mp) return; if (m.reg) regiao(m.reg); else abre(m, true, foco); };
const b = liga($('q'), $('res'), escolhe);
$('f').onsubmit = async e => { e.preventDefault(); const m = await b.atual().catch(() => null); if (m) escolhe(m, true); else $('q').focus(); };
$('dado').onclick = () => { if (D) abre(D.mun[Math.random() * D.mun.length | 0], true, true); };

// ---- cartões-postais: as 16 entradas estão no HTML; favoritas e visitadas podem trazer outras cidades
const cartoes = [...document.querySelectorAll('.postal')];
for (const li of cartoes) li.insertAdjacentHTML('afterbegin', `<button type="button" class="fav" data-f="${li.dataset.r === 'lisboa' ? 'Lisboa' : REG[li.dataset.r][2]}" aria-pressed="false">${ic('fav')}</button>`);
const medida = (n, t) => n ? `<small>${T(`${n} de ${lugares(t)}`, `${n} of ${lugares(t)}`)}</small><div class="barra"><i style="width:${n / t * 100}%"></i></div>` : '';
function postais() {
  const ul = $('postais'), fv = favoritos.ler(), visto = aba === 'visto', dyn = visto || aba === 'fav'; ul.classList.remove('so-dst');
  $('abas').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.k === aba));
  ul.querySelectorAll('.extra, .vazio').forEach(e => e.remove());
  const cid = !D || !dyn ? [] : aba === 'fav' ? fv.map(n => D.nome(n)).filter(Boolean) : [...new Set([...D.sp.found].reverse().map(i => D.lug[i].m)), ...(D.temLx.size ? [D.lx] : [])].slice(0, 12);
  const usa = new Set();
  for (const li of cartoes) {
    const r = li.dataset.r, c = li.querySelector('.fav').dataset.f; li.hidden = dyn ? !cid.some(m => m.n === c) : aba !== 'tudo' && !li.dataset.c.split(' ').includes(aba); if (!li.hidden) usa.add(c);
    const f = li.querySelector('.fav'); f.setAttribute('aria-pressed', fv.includes(c)); f.setAttribute('aria-label', `${T('Favoritar', 'Favourite')} ${c}`);
    if (D) { const g = D.regiao(r); li.querySelector('.sel').textContent = r === 'lisboa' ? 'Portugal' : `São Paulo · ${cidades(g.mun)} · ${lugares(g.t)}`; li.querySelector('.prog').innerHTML = medida(g.n, g.t); }
  }
  ul.insertAdjacentHTML('beforeend', cid.filter(m => !usa.has(m.n)).map(m => `<li class="postal extra"><button type="button" class="fav" data-f="${esc(m.n)}" aria-pressed="${fv.includes(m.n)}" aria-label="${T('Favoritar', 'Favourite')} ${esc(m.n)}">${ic('fav')}</button><img src="${foto(m.r)}" alt="" loading="lazy" width="640" height="480"><h3><a href="${voar(m)}">${esc(m.n)}</a></h3><p class="sel">São Paulo · ${lugares(m.pecas.length)}</p><p>${T('Imagem da região', 'Picture of the region')}: ${REG[m.r][2]}</p><div class="prog">${medida(D.achou(m), m.pecas.length)}</div></li>`).join('')
    || (dyn && !cid.length ? `<li class="vazio">${visto ? T('Você ainda não pegou nenhuma peça. As cidades aparecem aqui depois do primeiro lugar achado.', 'No pieces yet. Towns show up here after the first place you find.') : T('Toque no coração de um postal ou de uma cidade do mapa para guardar aqui.', 'Tap the heart on a postcard or on a town in the map to keep it here.')}</li>` : ''));
}
$('abas').onclick = e => { const k = e.target.closest('[data-k]'); if (k) { aba = k.dataset.k; postais(); $('postais').scrollLeft = 0; } };
$('postais').addEventListener('click', e => { const f = e.target.closest('[data-f]'); if (!f) return; const n = f.dataset.f; f.setAttribute('aria-pressed', favoritos.troca(n)); if (aba === 'fav') { postais(); ($('postais').querySelector('.postal:not([hidden]) .fav') || $('abas').querySelector('[data-k=fav]')).focus({ preventScroll: true }); } if (aberta && (aberta.m || aberta).n === n) abre(aberta, false); });

// ---- roteiros: o texto em português está no HTML (pipeline/roteiros.mjs); aqui entram o progresso e o inglês
function roteiros() {
  const M = missoes(), dura = m => m < 60 ? `${m} min` : `${m / 60 | 0} h ${String(m % 60).padStart(2, '0')}`;
  for (const li of document.querySelectorAll('[data-rot]')) {
    const r = ROTEIROS.find(o => o.id === li.dataset.rot); if (!r) continue; const e = M.rot[r.id], k = feitas(M, r), n = r.p.length, q = s => li.querySelector(s);
    q('h3 a').textContent = T(...r.n); q('.sel').textContent = `${kmTexto(r)} · ${n} ${T('paradas', 'stops')} · ${dura(minutos(r))}`; q('.txt').textContent = T(...r.d); q('.pre').textContent = `${T('Ganha', 'Earns')}: ${premiosDe('r', r.id).map(([t, , p]) => `${T(...TIPO[t]).toLowerCase()} ${T(...p.n)}`).join(', ')}`;
    q('.patro')?.remove(); q('.pre').insertAdjacentHTML('beforebegin', patrocinio(r.id)); q('.prog').innerHTML = k && k < n ? `<small>${T(`${k} de ${n} paradas`, `${k} of ${n} stops`)}</small><div class="barra"><i style="width:${k / n * 100}%"></i></div>` : e?.fim ? `<small class="fez">${ic('estrela', 18)}${T('Concluído', 'Completed')}</small>` : '';
  }
}

// ---- resumo do passaporte
const SUGESTOES = ['Santos', 'São Paulo', 'Aparecida', 'Dois Córregos', 'Lisboa', 'Ubatuba', 'Campos do Jordão', 'Holambra', 'Barretos', 'Iguape', 'Franca', 'Itu'];
function passaporte() {
  const fez = D.visitadas;
  $('dados').innerHTML = [[T('Piloto', 'Pilot'), esc(D.piloto || T('Sem nome ainda', 'No name yet'))], [T('Aeronave', 'Aircraft'), T(...NAVE[D.nave])], [T('Cidades visitadas', 'Towns visited'), num(fez.length)], [T('Lugares descobertos', 'Places found'), T(`${num(D.achadas)} de ${num(D.total)}`, `${num(D.achadas)} of ${num(D.total)}`)], [T('Tempo de voo', 'Flight time'), tempo(D.tempo)], [T('Pontos', 'Points'), num(D.pontos)]].map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('');
  $('mrz').textContent = `P<TINY<WORLD<<${(D.piloto || T('NOVO PILOTO', 'NEW PILOT')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '<')}<<<<<<<<<<<<<<<<`.slice(0, 40);
  const c = $('retrato').getContext('2d'); c.clearRect(0, 0, 110, 110); biplano(c, 55, 52, 1, -.3, 1.8, .02, 0, D.nave);
  const cq = conquistas(D), feitos = cq.filter(c => c.ok).length, ok = cq.filter(c => c.ok).slice(-5);      // as últimas cumpridas e as mais perto
  $('conq').innerHTML = [...ok, ...cq.filter(c => !c.ok).sort((a, b) => b.tem / b.quer - a.tem / a.quer).slice(0, 7 - ok.length)].map(c => `<li class="${c.ok ? '' : 'nao'}">${ic(c.ok ? 'estrela' : 'alvo', 18)}${c.n}${c.ok ? '' : `<span class="sr"> (${T('falta', 'to do')})</span>`}</li>`).join('') + `<li class="soma">${T(`${feitos} de ${cq.length} conquistas`, `${feitos} of ${cq.length} achievements`)}</li>`;
  const dito = { nao: T('ainda não visitada', 'not visited yet'), visto: T('visitada', 'visited'), parte: T('explorada em parte', 'partly explored'), cheio: T('completa', 'completed') };
  $('carimbos').innerHTML = [...[...fez].sort((a, k) => D.achou(k) - D.achou(a)), ...SUGESTOES.map(n => D.nome(n)).filter(m => !fez.includes(m))].slice(0, 12).map(m => { const e = D.estado(m); return `<li>${carimbo(nomeDe(m), e, `${T('Carimbo de', 'Stamp of')} ${nomeDe(m)}: ${dito[e]}`, m.motivo)}</li>`; }).join('');
  $('carimbos-n').textContent = fez.length ? T(`${num(fez.length)} ${fez.length === 1 ? 'carimbo' : 'carimbos'} de ${D.mun.length + 1}. A estrela marca as completas.`, `${num(fez.length)} of ${D.mun.length + 1} stamps. The star marks completed towns.`) : T('Nenhum carimbo ainda. O primeiro vem com a primeira cidade que você sobrevoar.', 'No stamps yet. The first one comes with the first town you fly over.');
}

// ---- o passaporte inteiro, numa janela: o mesmo do jogo (../passaporte.js)
let livro = null;
async function abrePassa(aba) {
  if (!D) { comeca(); return; } let m; try { m = await import('../passaporte.js'); await m.estilo(); } catch (e) { return $('carimbos-n').textContent = T('Sem internet: o passaporte não abriu. Tente de novo.', 'No connection: the passport did not open. Try again.'); }
  if (!livro) { livro = document.createElement('dialog'); livro.setAttribute('aria-label', T('Passaporte', 'Passport')); document.body.append(livro); livro.onclick = e => { if (e.target === livro) livro.close(); }; livro.onclose = () => { D.progresso(); escreve(); mp.pinta(); ranking(); }; }
  const vai = u => { location.href = u; };
  m.monta(livro, { D, mapa, roteiro: id => vai(url(`${ROTEIROS.find(r => r.id === id).pasta}/?roteiro=${id}`)), fecha: () => livro.close(), mudou: () => {}, voar: c => vai(m.endereco(c)), lugar: (k, i) => vai(m.endereco(k === 'estado' ? D.lug[i].m : D.lx, i)) }, aba); if (!livro.open) livro.showModal(); livro.scrollTop = 0; passa = m;
}
let passa = null;
$('abre-passa').onclick = () => abrePassa('piloto');

// ---- ranking: o mesmo do jogo, pedido só quando se chega perto dele
let mapa = 'estado', perto = false;
async function ranking() {
  if (!perto) return; const m = mapa, el = $('rk'); await Promise.resolve();
  $('rk-abas').querySelectorAll('button').forEach(k => k.setAttribute('aria-pressed', k.dataset.m === m));
  const poe = () => { el.innerHTML = R.geral(m, 8) + `<a class="liga" href="${m === 'lisboa' ? 'lisboa' : 'saopaulo'}/?colecao=1">${ic('trofeu', 20)}${T('Ver tudo e participar', 'See it all and join')}</a>`; };
  if (!R.R[m]?.top) poe(); import('../passaporte.js').then(k => k.estilo()).catch(() => {});
  await R.busca(m); if (m === mapa) poe();
}
$('rk').onclick = e => { if (e.target.closest('[data-p=de-novo]')) { R.R[mapa] = null; ranking(); } else if (D && e.target.closest('.liga')) { e.preventDefault(); abrePassa('ranking'); } };
$('rk-abas').onclick = e => { const k = e.target.closest('[data-m]'); if (k) { mapa = k.dataset.m; ranking(); } };
quando($('ranking'), () => { perto = true; ranking(); });
function parceiros() { const h = area(); $('parceiros').innerHTML = h; $('parceiros').hidden = !h; }
aoMudar(() => { parceiros(); roteiros(); escreve(); ranking(); if (livro?.open) passa.refaz(); });
roteiros(); parceiros(); pronto.then(() => { roteiros(); parceiros(); }); comeca();
