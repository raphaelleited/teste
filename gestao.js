/* O LIMIAR - abas da campanha: Jogadores, Combate e Missões.
   Usa as variáveis globais do app.js (M, ME, chars, NOMES, api, esc, cubes...) somente dentro de funções. */

const GI = {
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', open: '<path d="M9 5l7 7-7 7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  pin: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
  token: '<circle cx="12" cy="8" r="4"/><path d="M5 21c1-4 4-6 7-6s6 2 7 6"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  zoomin: '<circle cx="11" cy="11" r="6"/><path d="M21 21l-5-5M11 8v6M8 11h6"/>', zoomout: '<circle cx="11" cy="11" r="6"/><path d="M21 21l-5-5M8 11h6"/>',
  next: '<path d="M5 5l9 7-9 7zM18 5v14"/>', prev: '<path d="M19 5l-9 7 9 7zM6 5v14"/>', play: '<path d="M7 5l12 7-12 7z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>', reset: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
  flow: '<rect x="3" y="4" width="6" height="5" rx="1"/><rect x="15" y="4" width="6" height="5" rx="1"/><rect x="9" y="15" width="6" height="5" rx="1"/><path d="M9 6.5h6M6 9v3h12V9M12 12v3"/>'
};
const gi = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GI[n]}</svg>`;
const gb = (g, i, t, c = '', l = '') => `<button class="${c}" data-g="${g}"${l ? ` aria-label="${esc(l)}" title="${esc(l)}"` : ''}>${gi(i)}${t ? `<span>${t}</span>` : ''}</button>`;
const uid = p => p + Math.random().toString(36).slice(2, 8);
const gz = () => document.getElementById('gz');
const $g = s => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const KN = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const ST = { pendente: 'Pendente', andamento: 'Em andamento', concluida: 'Concluída' };
const NW = 190, NH = 60;
const bib = id => (window.TOKENS_BIB || []).find(t => t.id === id);
function libFor(nome, n) {
  const base = KN(nome).replace(/[\d\s]+$/, '').trim(); if (!base) return null;
  const t = (window.TOKENS_BIB || []).find(o => (o.chave || []).some(k => base === k || base.startsWith(k))); if (!t) return null;
  return t.alt ? (bib(t.alt[n % t.alt.length]) || t) : t;
}
const iniciais = n => (String(n || '?').trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('') || '?').toUpperCase();

/* ---------- Salvamento com espera ---------- */
const pend = new Map();
const setSt = t => document.querySelectorAll('#gst').forEach(e => e.textContent = t);
function later(key, fn, ms = 600) { clearTimeout(pend.get(key)?.t); setSt('Salvando…'); pend.set(key, { fn, t: setTimeout(() => run(key), ms) }); }
async function run(key) {
  const p = pend.get(key); if (!p) return; clearTimeout(p.t); pend.delete(key);
  try { await p.fn(); if (!pend.size) setSt('Salvo'); } catch (e) { setSt('Erro ao salvar: ' + e.message); }
}
const flush = async () => { for (const k of [...pend.keys()]) await run(k); };
addEventListener('pagehide', () => { for (const k of [...pend.keys()]) run(k); });

const G = { tab: null, tk: 0, combs: [], cid: null, mis: [], m: null, maps: [], map: null, vista: 'mapa', cena: null, alvo: null, add: null, pal: false, sig: '', flush };
G.mh = (() => { try { return clamp(+localStorage.mh || 62, 30, 96); } catch (_) { return 62; } })();
const wide = on => document.querySelector('main')?.classList.toggle('wide', !!on);
G.reset = () => { G.combs = []; G.cid = null; G.mis = []; G.m = null; G.maps = []; G.map = null; G.cena = null; G.alvo = null; G.add = null; G.pal = false; G.vista = 'mapa'; wide(false); };

G.show = async function (tab) {
  const tk = ++G.tk; if (!gz()) return; G.tab = tab; if (tab !== 'missoes') wide(false);
  gz().style.setProperty('--mh', G.mh + 'vh');
  try {
    if (tab === 'jogadores') { const h = await jogadoresHTML(); if (tk === G.tk && gz()) gz().innerHTML = h; }
    else if (tab === 'combate') { await loadCombs(); if (tk === G.tk && gz()) drawComb(); }
    else if (tab === 'missoes') { await loadMis(); if (tk === G.tk && gz()) drawMisTop(); }
  } catch (e) {
    if (tk === G.tk && gz()) gz().innerHTML = `<div class="card"><p>${esc(e.message)}</p><p class="mut">Se esta é a primeira vez usando esta aba (ou a versão com mapas e tokens), rode o arquivo <b>supabase-gestao.sql</b> no SQL Editor do Supabase.</p></div>`;
  }
};
/* a cada 4 s o app.js recarrega as fichas: atualiza só os recursos mostrados */
G.tick = () => document.querySelectorAll('[data-res]').forEach(e => { const p = (G.m?.dados.cb || curC()?.dados)?.part.find(o => o.id === e.dataset.res); if (p) e.innerHTML = resHTML(p); });

const ggrow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
const growG = () => gz()?.querySelectorAll('textarea').forEach(ggrow);
addEventListener('resize', growG); document.fonts?.ready.then(growG);
document.addEventListener('toggle', e => { if (e.target.matches?.('#gz details')) { growG(); if (e.target.id === 'g-addd') G.addOpen = e.target.open; } }, true);
document.addEventListener('load', e => { const i = e.target; if (i.matches?.('#g-mapa > img') && i.naturalHeight) i.closest('#g-mapa').style.setProperty('--ar', (i.naturalWidth / i.naturalHeight).toFixed(4)); }, true);

/* ---------- Jogadores ---------- */
async function jogadoresHTML() {
  const ms = await api('GET', 'membros', 'mesa_id=eq.' + M.id + '&select=user_id'); await loadPerfis();
  const ids = [...new Set([M.owner, ...ms.map(m => m.user_id)])];
  return `<div class="cards">${ids.map(id => {
    const nome = NOMES[id] || 'Jogador', fs = chars.filter(c => c.owner === id);
    const tag = [id === M.owner ? 'Mestre' : 'Jogador', id === ME.id ? 'você' : null].filter(Boolean).join(' · ');
    return `<div class="card jg" style="margin:0">${avHTML(id, 'avm')}<div style="min-width:0;flex:1"><button class="lnk" data-a="pf:open:${id}"><b>${esc(nome)}</b></button><br><small>${tag} · ${fs.length} ${fs.length === 1 ? 'ficha' : 'fichas'}</small>
    ${fs.length ? `<div class="chips" style="margin-top:8px">${fs.map(c => `<button class="chip" data-a="ver:${c.id}">${esc(c.nome)}</button>`).join('')}</div>` : ''}</div></div>`;
  }).join('')}</div><p class="mut" style="margin-top:14px">${ids.length} ${ids.length === 1 ? 'pessoa' : 'pessoas'} nesta campanha. Para convidar mais gente, use o código no topo da página.</p>`;
}

/* ================= ORDEM DE JOGADA (usada no Combate e dentro das Missões) ================= */
const normCb = d => { d.rodada ??= 0; d.atual ??= null; d.part ??= []; d.seq ??= d.part.length; return d; };
const normC = c => { normCb(c.dados ??= {}); return c; };
const curC = () => G.combs.find(c => c.id === G.cid);
const saveC = c => later('c' + c.id, () => api('PATCH', 'combates', 'id=eq.' + c.id, { nome: c.nome, dados: c.dados }));
const saveM = () => { const m = G.m; later('m' + m.id, () => api('PATCH', 'missoes', 'id=eq.' + m.id, { nome: m.nome, dados: m.dados })); };
const CX = {
  c: () => { const c = curC(); return c && { d: c.dados, save: () => saveC(c), ctl: '#cb-ctl', list: '#cb-list', mini: false, tok: false, again: () => combDetail(c), mon: [] }; },
  m: () => G.m && { d: G.m.dados.cb, save: () => { saveM(); tokRefresh(); }, ctl: '#mc-ctl', list: '#mc-list', mini: true, tok: true, again: drawCbM, mon: G.m.dados.monstros || [] }
};
const cxOf = el => el?.closest?.('.mcb') ? CX.m() : CX.c();
const ordem = ps => [...ps].sort((a, b) => ((+b.ini || 0) - (+a.ini || 0)) || ((a.ord || 0) - (b.ord || 0)));
async function loadCombs() { G.combs = (await api('GET', 'combates', 'mesa_id=eq.' + M.id + '&order=created_at.asc')).map(normC); }

const resHTML = p => {
  const ch = chars.find(c => c.id === p.pers); if (!ch) return '<small>Ficha indisponível</small>';
  const rs = (ch.data.recursos || []).filter(r => 'm' in r);
  return rs.length && typeof cubes === 'function' ? rs.map(r => `<div class="rs"><small>${esc(r.n)} <b>${r.v} | ${r.m}</b></small>${cubes(r, 0, true)}</div>`).join('') : '<small>Sem recursos na ficha</small>';
};
function addFormHTML(x) {
  const ja = new Set(x.d.part.map(p => p.pers).filter(Boolean)), livres = chars.filter(c => !ja.has(c.id)), q0 = Math.max(1, chars.length);
  return `<div class="addf">
  ${x.mon.length ? `<small style="display:block;margin-bottom:6px">Monstros desta missão (usam a iniciativa e a quantidade abaixo)</small><div class="chips" style="margin-bottom:10px">${x.mon.map(o => `<button class="chip" data-g="mq:${o.id}">${gi('plus')}<span>${esc(o.n)}</span></button>`).join('')}</div>` : ''}
  <div class="row w" style="border:0;padding:0;margin-bottom:8px"><input class="f-n" placeholder="Nome do monstro ou inimigo" aria-label="Nome do monstro" style="flex:1 1 150px"><input class="f-i sm" type="number" placeholder="Inic." aria-label="Iniciativa"><input class="f-pv sm" type="number" placeholder="PV" aria-label="PV"><input class="f-q sm" type="number" min="1" max="30" value="${x.mini ? q0 : 1}" aria-label="Quantidade">${gb('cmon', 'plus', 'Monstro', 'pri')}</div>
  <div class="row w" style="border:0;padding:0;margin:0"><select class="f-pc" aria-label="Personagem da campanha" style="flex:1 1 150px"${livres.length ? '' : ' disabled'}>${livres.length ? livres.map(c => `<option value="${c.id}">${esc(c.nome)}</option>`).join('') : '<option>Todos os personagens já estão aqui</option>'}</select><input class="f-pci sm" type="number" placeholder="Inic." aria-label="Iniciativa do personagem">${gb('cpc', 'plus', 'Personagem')}${x.mini && livres.length > 1 ? gb('cpcall', 'plus', 'Todos') : ''}</div></div>`;
}
function drawCtl(x) {
  const d = x.d, on = d.rodada > 0, at = d.part.find(p => p.id === d.atual);
  $g(x.ctl).innerHTML = `<div class="cbc"><div><small>Rodada</small><div class="big">${on ? d.rodada : '—'}</div></div><div style="flex:1;min-width:110px"><small>Vez de</small><div class="big">${at ? esc(at.n || 'Sem nome') : '—'}</div></div>
  <div class="row" style="margin:0;flex-wrap:wrap">${on ? gb('cprev', 'prev', x.mini ? '' : 'Anterior', x.mini ? 'ico' : '', 'Turno anterior') + gb('cnext', 'next', 'Próximo', 'pri') + gb('cstop', 'stop', x.mini ? '' : 'Encerrar', x.mini ? 'ico danger' : 'danger', 'Encerrar combate') : gb('cstart', 'play', 'Iniciar combate', 'pri')}</div></div>`;
}
function partHTML(p, i, x) {
  const d = x.d, cls = `pt${x.mini ? ' mini' : ''}${d.rodada > 0 && d.atual === p.id ? ' atual' : ''}${p.fora ? ' fora' : ''}`;
  const live = x.mini && p.tipo === 'pc';
  const pv = live ? `<div class="rsl" data-res="${p.id}">${resHTML(p)}</div>` : `<small>PV</small><div class="pv">${gb('pv:' + p.id + ':-1', 'minus', '', 'ico', 'Tirar 1 PV')}<input type="number" data-g="cp:${p.id}:pv" value="${p.pv ?? ''}" aria-label="PV atual"><span>/</span><input type="number" data-g="cp:${p.id}:max" value="${p.max ?? ''}" aria-label="PV máximo">${gb('pv:' + p.id + ':1', 'plus', '', 'ico', 'Somar 1 PV')}</div>`;
  return `<div class="${cls}" data-pt="${p.id}">
    <div class="pn" title="Posição na ordem de iniciativa">${i + 1}</div>
    <div class="pnm"><input data-g="cp:${p.id}:n" value="${esc(p.n)}" aria-label="Nome"><small>${p.tipo === 'pc' ? 'Personagem' : 'Monstro'}</small></div>
    <div class="pi">${x.mini ? '' : '<small>Iniciativa</small>'}<input type="number" data-g="cp:${p.id}:ini" value="${p.ini ?? ''}" aria-label="Iniciativa" title="Iniciativa"></div>
    <div class="ppv">${pv}</div>
    <div class="pnt">${x.mini ? '' : '<small>Notas</small>'}<textarea rows="1" data-g="cp:${p.id}:nota" placeholder="Notas, condições, ataques" aria-label="Notas">\n${esc(p.nota || '')}</textarea></div>
    <div class="pb"><label class="chk"><input type="checkbox" data-g="cp:${p.id}:fora"${p.fora ? ' checked' : ''}> Fora de combate</label>${x.tok ? gb('ptk:' + p.id, 'target', '', 'ico', 'Mostrar token no mapa') : ''}${gb('cpdel:' + p.id, 'trash', '', 'ico danger', 'Remover da ordem')}</div></div>`;
}
function drawPart(x) {
  const ps = ordem(x.d.part); G.sig = ps.map(p => p.id).join();
  $g(x.list).innerHTML = ps.length ? ps.map((p, i) => partHTML(p, i, x)).join('') : '<p class="mut">Ninguém na ordem ainda. Adicione monstros e personagens acima.</p>';
  growG();
}
function turno(x, dir) {
  const d = x.d, ps = ordem(d.part); if (!ps.some(p => !p.fora)) return alert('Todos estão fora de combate.');
  let i = ps.findIndex(p => p.id === d.atual); if (i < 0) i = dir > 0 ? -1 : ps.length;
  for (let k = 0; k < ps.length; k++) {
    i += dir; if (i >= ps.length) { i = 0; d.rodada++; } else if (i < 0) { if (d.rodada <= 1) return; i = ps.length - 1; d.rodada--; }
    if (!ps[i].fora) { d.atual = ps[i].id; break; }
  }
}
function partEdit(t, ch) {
  const x = cxOf(t); if (!x) return; const [, id, f] = t.dataset.g.split(':'), p = x.d.part.find(o => o.id === id); if (!p) return;
  if (f === 'n' || f === 'nota') p[f] = t.value; else if (f === 'fora') p.fora = t.checked; else p[f] = t.value === '' ? null : +t.value;
  const row = t.closest('.pt');
  if (ch && f === 'pv' && p.pv != null && p.pv <= 0 && !p.fora) { p.fora = true; row.querySelector('[data-g$=":fora"]').checked = true; }
  if (f === 'fora' || (ch && f === 'pv')) row.classList.toggle('fora', !!p.fora);
  if (ch && f === 'ini' && ordem(x.d.part).map(o => o.id).join() !== G.sig) drawPart(x);
  if (f === 'n' && x.d.atual === id) drawCtl(x);
  x.save();
}
function addMon(x, o) {
  const q = clamp(Math.round(o.q || 1), 1, 30), base = KN(o.n).replace(/[\d\s]+$/, '');
  const n0 = x.d.part.filter(p => p.tipo === 'mon' && KN(p.n).replace(/[\d\s]+$/, '') === base).length;
  for (let i = 0; i < q; i++) {
    const p = { id: uid('m'), tipo: 'mon', n: q > 1 ? `${o.n} ${i + 1}` : o.n, ini: o.ini || 0, pv: o.pv ?? null, max: o.pv ?? null, nota: o.nota || '', fora: false, ord: x.d.seq++ };
    x.d.part.push(p); if (x.tok) tokParaPart(p, n0 + i);
  }
}
function addPc(x, ch, ini) {
  const r = (ch.data.recursos || []).find(o => /^(pv|vida|hp|pontos de vida)/i.test(o.n || ''));
  const p = { id: uid('m'), tipo: 'pc', pers: ch.id, n: ch.nome, ini: ini || 0, pv: r ? +r.v : null, max: r ? (r.m ?? r.max ?? null) : null, nota: '', fora: false, ord: x.d.seq++ };
  x.d.part.push(p); if (x.tok) tokParaPart(p, 0);
}

/* ================= COMBATE (aba) ================= */
function drawComb() { const c = curC(); if (!c) { G.cid = null; combList(); } else combDetail(c); }
function combList() {
  gz().innerHTML = `<div class="card"><h3>Novo combate</h3><div class="row"><input id="cb-nome" placeholder="Nome do combate (ex.: Emboscada na estrada)" aria-label="Nome do combate">${gb('cnovo', 'plus', 'Criar combate', 'pri')}</div></div>
  ${G.combs.length ? `<div class="cards">${G.combs.map(c => { const d = c.dados; return `<div class="card" style="margin:0"><b>${esc(c.nome)}</b><br><small>${d.rodada > 0 ? 'Em andamento · rodada ' + d.rodada : 'Preparação'} · ${d.part.length} ${d.part.length === 1 ? 'participante' : 'participantes'}</small>
  <div class="row" style="margin:12px 0 0">${gb('cabrir:' + c.id, 'open', 'Abrir', 'pri')}${gb('cdel:' + c.id, 'trash', '', 'ico danger', 'Excluir combate')}</div></div>`; }).join('')}</div>` : '<p class="mut">Nenhum combate criado ainda. Crie o primeiro acima.</p>'}`;
}
function combDetail(c) {
  gz().innerHTML = `<div class="bar">${gb('cback', 'back', 'Combates')}<input class="nm" data-g="cnome" value="${esc(c.nome)}" aria-label="Nome do combate"><span class="gst" id="gst"></span></div>
  <div class="card" id="cb-ctl"></div><div class="card"><h3>Adicionar ao combate</h3>${addFormHTML(CX.c())}</div><div id="cb-list"></div>`;
  const x = CX.c(); drawCtl(x); drawPart(x);
}

/* ================= MISSÕES ================= */
const stOf = (d, p) => d.cenas.find(c => c.id === p.cena)?.st || 'pendente';
function normM(m) {
  const d = m.dados ??= {}; d.resumo ??= ''; d.cenas ??= []; d.pontos ??= []; d.tokens ??= []; d.monstros ??= []; normCb(d.cb ??= {});
  d.cenas.forEach((c, i) => { c.acoes ??= []; c.prox ??= []; c.st ??= 'pendente'; c.desc ??= ''; c.n ??= ''; c.mapa ??= null; if (typeof c.fx !== 'number') c.fx = 30 + (i % 4) * 230; if (typeof c.fy !== 'number') c.fy = 30 + Math.floor(i / 4) * 100; c.acoes.forEach(a => { a.id ??= uid('a'); a.ok ??= false; }); });
  d.pontos.forEach(p => { p.nota ??= ''; p.cena ??= null; p.mapa ??= null; p.l ??= ''; });
  d.tokens.forEach(t => { t.mapa ??= null; t.part ??= null; t.src ??= null; t.n ??= ''; t.w ??= 7; });
  return m;
}
async function loadMis() { G.mis = (await api('GET', 'missoes', 'mesa_id=eq.' + M.id + '&select=id,nome,dados,origem,created_at&order=created_at.asc')).map(normM); if (G.m && !G.mis.some(x => x.id === G.m.id)) G.m = null; }
async function abreMis(id) {
  const [m] = await api('GET', 'missoes', 'id=eq.' + id + '&select=*'); G.m = normM(m);
  G.maps = await api('GET', 'missao_mapas', 'missao_id=eq.' + id + '&order=created_at.asc&select=*');
  if (m.mapa && !G.maps.length) { /* migra o mapa único da versão anterior */
    const [r] = await api('POST', 'missao_mapas', '', { missao_id: id, nome: 'Mapa', src: m.mapa }); G.maps.push(r); await api('PATCH', 'missoes', 'id=eq.' + id, { mapa: null }); m.mapa = null;
  }
  const d = G.m.dados, p0 = G.maps[0]?.id || null;
  [...d.pontos, ...d.tokens].forEach(o => { if (o.mapa == null || !G.maps.some(k => k.id === o.mapa)) o.mapa = p0; });
  d.cenas.forEach(c => { if (c.mapa && !G.maps.some(k => k.id === c.mapa)) c.mapa = null; });
  G.cena = d.cenas[0]?.id || null; G.alvo = null; G.add = null; G.pal = false; G.vista = 'mapa';
  G.map = d.cenas[0]?.mapa || p0; drawMis();
}
const drawMisTop = () => G.m ? drawMis() : misList();

function misList() {
  wide(false);
  const pr = window.MISSOES_PRONTAS || [], nCl = m => `${m.dados.cenas.filter(c => c.st === 'concluida').length}/${m.dados.cenas.length} cenas concluídas · ${m.dados.pontos.length} ${m.dados.pontos.length === 1 ? 'ponto' : 'pontos'}`;
  gz().innerHTML = `<div class="card"><h3>Nova missão</h3><div class="row"><input id="ms-nome" placeholder="Nome da missão" aria-label="Nome da missão">${gb('mnova', 'plus', 'Criar missão', 'pri')}</div></div>
  <h3 style="margin:20px 0 10px">Missões da campanha</h3>
  ${G.mis.length ? `<div class="cards">${G.mis.map(m => `<div class="card" style="margin:0"><b>${esc(m.nome)}</b>${m.dados.resumo ? `<p class="mut clamp">${esc(m.dados.resumo)}</p>` : '<br>'}<small>${nCl(m)}${m.origem ? ' · baseada em missão pronta' : ''}</small>
    <div class="row" style="margin:12px 0 0">${gb('mabrir:' + m.id, 'open', 'Abrir', 'pri')}${gb('mdelx:' + m.id, 'trash', '', 'ico danger', 'Excluir missão')}</div></div>`).join('')}</div>` : '<p class="mut">Nenhuma missão nesta campanha. Crie uma acima ou use uma missão pronta abaixo.</p>'}
  <h3 style="margin:24px 0 10px">Missões prontas</h3>
  ${pr.length ? `<div class="cards">${pr.map(p => `<div class="card" style="margin:0"><b>${esc(p.nome)}</b><p class="mut clamp">${esc(p.resumo || '')}</p>
    <small>${p.sistema ? esc(META[p.sistema]?.nome || p.sistema) : 'Qualquer sistema'} · ${p.cenas.length} cenas · ${(p.mapas || []).length} ${(p.mapas || []).length === 1 ? 'mapa' : 'mapas'}${G.mis.some(m => m.origem === p.id) ? ' · já usada aqui' : ''}</small>
    <div class="row" style="margin:12px 0 0">${gb('musar:' + p.id, 'plus', 'Usar nesta campanha', 'pri')}</div></div>`).join('')}</div>` : '<p class="mut">Nenhuma missão pronta cadastrada ainda.</p>'}`;
}

/* --- mapa e fluxo --- */
const mapObj = () => G.maps.find(m => m.id === G.map) || null;
const onMap = o => (o.mapa ?? null) === (G.map ?? null);
function fcvSize() { const cs = G.m.dados.cenas; return { W: Math.max(900, ...cs.map(c => c.fx + NW + 40)), H: Math.max(420, ...cs.map(c => c.fy + NH + 40)) }; }
function linhas() {
  const cs = G.m.dados.cenas;
  return '<defs><marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 1l9 4-9 4z" fill="currentColor"/></marker></defs>' + cs.flatMap(c => c.prox.map(id => {
    const t = cs.find(x => x.id === id); if (!t) return '';
    const x1 = c.fx + NW, y1 = c.fy + NH / 2, x2 = t.fx, y2 = t.fy + NH / 2, k = Math.max(50, Math.abs(x2 - x1) / 2);
    return `<path d="M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="1.8" marker-end="url(#seta)"/>`;
  })).join('');
}
const redraw = () => { const s = $g('#g-fcv svg'); if (s) s.innerHTML = linhas(); };
function resizeFcv() { const f = $g('#g-fcv'); if (!f) return; const { W, H } = fcvSize(); f.style.width = W + 'px'; f.style.height = H + 'px'; const s = f.querySelector('svg'); s.setAttribute('width', W); s.setAttribute('height', H); }
const pinHTML = (p, i) => `<button class="pino st-${stOf(G.m.dados, p)}${G.alvo?.id === p.id ? ' sel' : ''}" data-pino="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${esc(p.n)}" aria-label="Ponto ${esc(p.l || i + 1)}: ${esc(p.n)}">${esc(p.l || i + 1)}</button>`;
function tkHTML(t) {
  const d = G.m.dados, p = t.part && d.cb.part.find(o => o.id === t.part), nome = p ? p.n : t.n;
  return `<div class="tk${G.alvo?.id === t.id ? ' sel' : ''}${p?.fora ? ' fora' : ''}${p && d.cb.rodada > 0 && d.cb.atual === p.id ? ' atual' : ''}" data-tk="${t.id}" style="left:${t.x}%;top:${t.y}%;width:${t.w}%" title="${esc(nome)}" role="button" aria-label="Token ${esc(nome)}">${t.src ? `<img src="${esc(t.src)}" alt="" draggable="false">` : `<span class="tkg">${esc(iniciais(nome))}</span>`}<span class="tkn">${esc(nome || '')}</span></div>`;
}
function tokRefresh() {
  const d = G.m?.dados; if (!d) return;
  d.tokens.forEach(t => {
    const e = $g(`[data-tk="${t.id}"]`); if (!e) return; const p = t.part && d.cb.part.find(o => o.id === t.part);
    e.classList.toggle('fora', !!p?.fora); e.classList.toggle('atual', !!p && d.cb.rodada > 0 && d.cb.atual === p.id);
    if (p) { const n = e.querySelector('.tkn'); if (n) n.textContent = p.n; const g = e.querySelector('.tkg'); if (g) g.textContent = iniciais(p.n); e.title = p.n; }
  });
}
const noHTML = (c, i) => `<div class="no st-${c.st}${G.cena === c.id ? ' sel' : ''}" data-no="${c.id}" style="left:${c.fx}px;top:${c.fy}px" tabindex="0" role="button" aria-label="Cena ${i + 1}"><span class="sd"></span><div class="nbody"><div class="nn">${esc(c.n || 'Cena sem nome')}</div><small>${i + 1} · ${c.acoes.length} ${c.acoes.length === 1 ? 'ação' : 'ações'}</small></div></div>`;

function drawStage() {
  const m = G.m, d = m.dados, st = $g('#g-stage'), mp = mapObj();
  document.querySelectorAll('[data-g^="vista:"]').forEach(b => b.classList.toggle('on', b.dataset.g === 'vista:' + G.vista));
  if (G.vista === 'mapa') {
    st.innerHTML = `<div class="row w" style="border:0;padding:0;margin-bottom:8px;align-items:center">${G.maps.length ? `<select data-g="mapsel" aria-label="Mapa atual" style="flex:1 1 120px;min-width:0">${G.maps.map(o => `<option value="${o.id}"${o.id === G.map ? ' selected' : ''}>${esc(o.nome)}</option>`).join('')}</select>` : ''}${gb('mpin', G.add ? 'x' : 'pin', G.add ? 'Cancelar' : 'Ponto', G.add ? 'on' : '')}${gb('mtok', 'token', 'Token', G.pal ? 'on' : '')}${gb('mzoom:-1', 'zoomout', '', 'ico', 'Diminuir mapa')}${gb('mzoom:1', 'zoomin', '', 'ico', 'Aumentar mapa')}</div>
    ${G.pal ? '<div id="g-pal" class="card pal"></div>' : ''}${G.add ? '<small style="display:block;margin-bottom:8px">Clique ou toque no mapa para posicionar o ponto.</small>' : ''}
    <div class="mapa${mp ? '' : ' vazio'}${G.add ? ' add' : ''}" id="g-mapa"${mp?.ar ? ` style="--ar:${mp.ar}"` : ''}>${mp ? `<img src="${esc(mp.src)}" alt="${esc(mp.nome)}" draggable="false">` : '<span class="mut">Sem imagem de mapa. Use “Opções do mapa” para enviar uma, ou posicione pontos e tokens neste quadro.</span>'}${d.pontos.filter(onMap).map(p => pinHTML(p, d.pontos.indexOf(p))).join('')}${d.tokens.filter(onMap).map(tkHTML).join('')}</div>
    <details class="mopt"><summary>Opções do mapa</summary><div class="row w" style="border:0;padding:0;margin-top:8px">${mp ? `<input data-g="mapnome" value="${esc(mp.nome)}" aria-label="Nome do mapa" style="flex:1 1 140px;min-width:0">` : ''}${gb('mfile:novo', 'img', 'Novo mapa')}${mp ? gb('mfile:trocar', 'img', 'Trocar imagem') + gb('mrmmapa', 'x', 'Remover') : ''}</div></details><input type="file" id="g-file" accept="image/*" hidden>`;
    if (G.pal) drawPal();
  } else {
    const { W, H } = fcvSize(); st.innerHTML = `<div class="row w" style="border:0;padding:0">${gb('mcena', 'plus', 'Cena', 'pri')}${gb('mauto', 'flow', 'Organizar')}</div>
    <div class="fluxo"><div class="fcv" id="g-fcv" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" aria-hidden="true">${linhas()}</svg>${d.cenas.map(noHTML).join('')}</div></div>
    <small style="display:block;margin-top:6px">Arraste as cenas para organizar. Defina as ligações no painel da cena, em “Leva para”.</small>`;
  }
}
function drawPal() {
  const el = $g('#g-pal'); if (!el) return;
  el.innerHTML = `<h3>Biblioteca de tokens</h3><div class="palg">${(window.TOKENS_BIB || []).map(t => `<button data-g="tkadd:bib:${t.id}" title="${esc(t.n)}"><img src="${esc(t.src)}" alt=""><small>${esc(t.n)}</small></button>`).join('')}</div>
  ${chars.length ? `<h3 style="margin-top:12px">Personagens da campanha</h3><div class="chips">${chars.map(c => `<button class="chip" data-g="tkadd:pc:${c.id}">${esc(c.nome)}</button>`).join('')}</div>` : ''}
  <h3 style="margin-top:12px">Token genérico</h3><div class="row" style="margin:0"><input class="f-gn" placeholder="Nome (ex.: Baú, Guarda)" aria-label="Nome do token genérico">${gb('tkadd:gen', 'plus', 'Adicionar', 'pri')}</div>`;
}
function drawListM() {
  const d = G.m.dados, cs = d.cenas, ps = d.pontos;
  $g('#g-list').innerHTML = `<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">Cenas</h3>${gb('mcena', 'plus', 'Cena')}</div>
  ${cs.length ? cs.map((c, i) => `<button class="li st-${c.st}${G.cena === c.id ? ' sel' : ''}" data-g="sel:c:${c.id}" data-li="${c.id}"><span class="sd"></span><span class="ln">${i + 1}. ${esc(c.n || 'Cena sem nome')}</span><small>${ST[c.st]}</small></button>`).join('') : '<p class="mut">Nenhuma cena ainda.</p>'}
  <h3 style="margin:16px 0 10px">Pontos de interesse</h3>
  ${ps.length ? ps.map((p, i) => `<button class="li${G.alvo?.id === p.id ? ' sel' : ''}" data-g="sel:p:${p.id}" data-lp="${p.id}"><span class="pn2">${esc(p.l || i + 1)}</span><span class="ln">${esc(p.n || 'Ponto sem nome')}</span><small>${esc(G.maps.find(k => k.id === p.mapa)?.nome || '')}</small></button>`).join('') : '<p class="mut">Nenhum ponto. Use “Ponto” na aba Mapa.</p>'}`;
}
const acaoHTML = (c, a, i) => `<div class="ax${a.ok ? ' ok' : ''}" data-ax="${a.id}"><input type="checkbox" data-g="a:${c.id}:${a.id}:ok"${a.ok ? ' checked' : ''} aria-label="Ação feita"><span class="an2">${i + 1}</span><textarea rows="1" data-g="a:${c.id}:${a.id}:t" aria-label="Ação ${i + 1}">\n${esc(a.t || '')}</textarea>${gb('amove:' + c.id + ':' + a.id + ':-1', 'up', '', 'ico', 'Subir ação')}${gb('amove:' + c.id + ':' + a.id + ':1', 'down', '', 'ico', 'Descer ação')}${gb('adel:' + c.id + ':' + a.id, 'x', '', 'ico', 'Remover ação')}</div>`;
function drawEd() {
  const d = G.m.dados, ed = $g('#g-ed'), c = d.cenas.find(x => x.id === G.cena);
  if (!c) { ed.innerHTML = '<div class="card"><p class="mut" style="margin:0">Selecione uma cena para ver a descrição e as ações.</p></div>'; return; }
  const outros = d.cenas.filter(o => o.id !== c.id), pins = d.pontos.filter(x => x.cena === c.id);
  ed.innerHTML = `<div class="card"><h3>Cena</h3><input data-g="c:${c.id}:n" value="${esc(c.n)}" placeholder="Nome da cena" aria-label="Nome da cena">
  <div class="fg"><label class="fl"><small>Status</small><select data-g="c:${c.id}:st">${Object.keys(ST).map(k => `<option value="${k}"${c.st === k ? ' selected' : ''}>${ST[k]}</option>`).join('')}</select></label>
  <label class="fl"><small>Mapa da cena</small><select data-g="c:${c.id}:mapa"><option value="">Manter o atual</option>${G.maps.map(o => `<option value="${o.id}"${c.mapa === o.id ? ' selected' : ''}>${esc(o.nome)}</option>`).join('')}</select></label></div>
  <label class="fl"><small>Descrição</small><textarea rows="3" data-g="c:${c.id}:desc" placeholder="Texto de abertura, o que acontece, segredos…">\n${esc(c.desc)}</textarea></label>
  <h3 style="margin-top:6px">Ações em ordem</h3><div id="g-acoes">${c.acoes.map((a, i) => acaoHTML(c, a, i)).join('')}</div>
  <div class="row"><input id="g-na" placeholder="Nova ação (Enter para adicionar)" aria-label="Nova ação">${gb('aadd', 'plus', '', 'ico', 'Adicionar ação')}</div>
  <h3 style="margin-top:14px">Leva para</h3>${outros.length ? `<div class="chips">${outros.map(o => `<button class="chip${c.prox.includes(o.id) ? ' on' : ''}" data-g="liga:${c.id}:${o.id}" aria-pressed="${c.prox.includes(o.id)}">${esc(o.n || 'Cena sem nome')}</button>`).join('')}</div>` : '<small>Crie outras cenas para ligá-las.</small>'}
  <h3 style="margin-top:14px">Pontos no mapa</h3><div class="chips">${pins.map(x => `<button class="chip" data-g="sel:p:${x.id}">${esc(x.l || d.pontos.indexOf(x) + 1)}. ${esc(x.n)}</button>`).join('')}${gb('mpin:' + c.id, 'pin', 'Novo ponto para esta cena')}</div>
  <div class="row" style="margin:16px 0 0">${gb('cmove:' + c.id + ':-1', 'up', '', 'ico', 'Mover cena para cima na lista')}${gb('cmove:' + c.id + ':1', 'down', '', 'ico', 'Mover cena para baixo na lista')}<span style="flex:1"></span>${gb('cdelc:' + c.id, 'trash', 'Excluir cena', 'danger')}</div></div>`;
  growG();
}
function drawSel() {
  const d = G.m.dados, el = $g('#g-sel'), a = G.alvo; if (!el) return;
  const p = a?.t === 'p' && d.pontos.find(x => x.id === a.id), t = a?.t === 't' && d.tokens.find(x => x.id === a.id);
  if (p) el.innerHTML = `<div class="card"><h3>Ponto de interesse</h3><div class="row" style="margin:0 0 8px"><input data-g="pt:${p.id}:l" value="${esc(p.l)}" placeholder="Nº" aria-label="Número do ponto" style="width:70px;flex:none"><input data-g="pt:${p.id}:n" value="${esc(p.n)}" placeholder="Nome do ponto" aria-label="Nome do ponto"></div>
    <label class="fl"><small>Cena ligada</small><select data-g="pt:${p.id}:cena"><option value="">Nenhuma</option>${d.cenas.map(o => `<option value="${o.id}"${p.cena === o.id ? ' selected' : ''}>${esc(o.n || 'Cena sem nome')}</option>`).join('')}</select></label>
    <label class="fl"><small>Notas</small><textarea rows="3" data-g="pt:${p.id}:nota" placeholder="O que há neste lugar?">\n${esc(p.nota)}</textarea></label>
    <div class="row" style="margin:12px 0 0">${p.cena ? gb('sel:c:' + p.cena, 'open', 'Abrir cena') : ''}<span style="flex:1"></span>${gb('pdelp:' + p.id, 'trash', 'Excluir ponto', 'danger')}</div></div>`;
  else if (t) {
    const part = t.part && d.cb.part.find(o => o.id === t.part);
    el.innerHTML = `<div class="card"><h3>Token</h3><label class="fl"><small>Nome${part ? ' (vem da ordem de jogada)' : ''}</small><input data-g="tk:${t.id}:n" value="${esc(part ? part.n : t.n)}"${part ? ' disabled' : ''} aria-label="Nome do token"></label>
    <div class="fg"><label class="fl"><small>Tamanho: <b id="tk-w">${t.w}</b>%</small><input type="range" min="2" max="30" step="0.5" value="${t.w}" data-g="tk:${t.id}:w" aria-label="Tamanho do token"></label>
    <label class="fl"><small>Imagem</small><select data-g="tk:${t.id}:src"><option value="">Genérico (iniciais)</option>${(window.TOKENS_BIB || []).map(o => `<option value="${esc(o.src)}"${t.src === o.src ? ' selected' : ''}>${esc(o.n)}</option>`).join('')}</select></label></div>
    <div class="row" style="margin:12px 0 0">${gb('tkdup:' + t.id, 'copy', 'Duplicar')}<span style="flex:1"></span>${gb('tkdel:' + t.id, 'trash', 'Remover token', 'danger')}</div></div>`;
  } else el.innerHTML = '<p class="mut" style="margin:0 0 12px"><small>Clique num ponto ou token do mapa para editar. Arraste para mover.</small></p>';
  growG();
}
function drawCbM() {
  const x = CX.m(); $g('#g-comb').innerHTML = `<h3>Ordem de jogada</h3><div id="mc-ctl"></div><details id="g-addd" class="mopt"${x.d.part.length && !G.addOpen ? '' : ' open'}><summary>Adicionar à ordem</summary>${addFormHTML(x)}</details><div id="mc-list" style="margin-top:12px"></div>`;
  drawCtl(x); drawPart(x);
}
function drawMis() {
  const m = G.m, d = m.dados; wide(true); gz().style.setProperty('--mh', G.mh + 'vh');
  gz().innerHTML = `<div class="bar">${gb('mback', 'back', 'Missões')}<input class="nm" data-g="mnome" value="${esc(m.nome)}" aria-label="Nome da missão"><span class="gst" id="gst"></span><span style="flex:1"></span>${gb('mreset', 'reset', 'Reiniciar progresso', '', 'Zera o status das cenas e as ações marcadas')}${gb('mdel', 'trash', 'Excluir', 'danger')}</div>
  <div class="gm3"><div class="gcol gleft"><details class="card"${d.resumo ? '' : ' open'}><summary>Resumo da missão</summary><textarea rows="3" data-g="mresumo" placeholder="Sinopse, objetivo, ganchos…" aria-label="Resumo da missão" style="margin-top:8px">\n${esc(d.resumo)}</textarea></details><div class="card" id="g-list"></div><div id="g-ed"></div></div>
  <div class="gcol gmid"><div class="tabs"><button class="on" data-g="vista:mapa">Mapa</button><button data-g="vista:fluxo">Fluxo de cenas</button></div><div id="g-stage"></div><div id="g-sel"></div></div>
  <div class="gcol gright"><div class="card mcb" id="g-comb"></div></div></div>`;
  drawStage(); drawListM(); drawEd(); drawSel(); drawCbM();
}

/* --- seleção --- */
function selCena(id) {
  G.cena = id; const c = G.m.dados.cenas.find(o => o.id === id);
  if (c?.mapa && c.mapa !== G.map && G.maps.some(k => k.id === c.mapa)) { G.map = c.mapa; G.alvo = null; if (G.vista === 'mapa') drawStage(); drawSel(); }
  document.querySelectorAll('[data-no],[data-li]').forEach(e => e.classList.toggle('sel', (e.dataset.no || e.dataset.li) === id)); drawEd();
}
function selAlvo(t, id) {
  const d = G.m.dados, o = (t === 'p' ? d.pontos : d.tokens).find(x => x.id === id); if (!o) return;
  if (o.mapa !== G.map && G.maps.some(k => k.id === o.mapa)) { G.map = o.mapa; G.alvo = { t, id }; G.vista = 'mapa'; drawStage(); }
  G.alvo = { t, id };
  document.querySelectorAll('[data-pino],[data-tk],[data-lp]').forEach(e => e.classList.toggle('sel', (e.dataset.pino || e.dataset.tk || e.dataset.lp) === id));
  if (t === 'p' && o.cena && o.cena !== G.cena) { G.cena = o.cena; document.querySelectorAll('[data-no],[data-li]').forEach(e => e.classList.toggle('sel', (e.dataset.no || e.dataset.li) === G.cena)); drawEd(); }
  drawSel();
}
function selMapa(id) { G.map = id; G.alvo = null; G.add = null; drawStage(); drawSel(); }
function refreshSt() {
  const d = G.m.dados;
  d.cenas.forEach(c => document.querySelectorAll(`[data-no="${c.id}"],[data-li="${c.id}"]`).forEach(e => { e.classList.remove('st-pendente', 'st-andamento', 'st-concluida'); e.classList.add('st-' + c.st); const s = e.querySelector('small'); if (e.hasAttribute('data-li') && s) s.textContent = ST[c.st]; }));
  d.pontos.forEach(p => { const e = $g(`[data-pino="${p.id}"]`); if (e) { e.classList.remove('st-pendente', 'st-andamento', 'st-concluida'); e.classList.add('st-' + stOf(d, p)); } });
}
const cenaNome = c => { const i = G.m.dados.cenas.indexOf(c); const e = $g(`[data-no="${c.id}"] .nn`); if (e) e.textContent = c.n || 'Cena sem nome'; const l = $g(`[data-li="${c.id}"] .ln`); if (l) l.textContent = `${i + 1}. ${c.n || 'Cena sem nome'}`; };
function novaCena() {
  const d = G.m.dados, n = d.cenas.length, c = { id: uid('c'), n: 'Nova cena', desc: '', st: 'pendente', acoes: [], prox: [], mapa: null, fx: 30 + (n % 4) * 230, fy: 30 + Math.floor(n / 4) * 100 };
  d.cenas.push(c); G.cena = c.id; saveM(); drawStage(); drawListM(); drawEd();
}
function autoLayout() {
  const cs = G.m.dados.cenas, dep = Object.fromEntries(cs.map(c => [c.id, 0]));
  for (let k = 0; k < cs.length; k++) cs.forEach(c => c.prox.forEach(t => { if (t in dep && dep[t] < dep[c.id] + 1 && dep[c.id] < cs.length) dep[t] = dep[c.id] + 1; }));
  const col = {}; cs.forEach(c => { const k = dep[c.id]; col[k] = (col[k] || 0) + 1; c.fx = 30 + k * 250; c.fy = 30 + (col[k] - 1) * 90; });
  saveM(); drawStage();
}

/* --- tokens --- */
const tokSpot = () => { const n = G.m.dados.tokens.filter(onMap).length; return { x: 8 + (n % 12) * 7.5, y: 90 - Math.floor(n / 12) * 11 }; };
function novoTok(o) { const sp = tokSpot(), t = { id: uid('t'), mapa: G.map, n: o.n || '', src: o.src || null, w: o.w || 7, x: o.x ?? sp.x, y: o.y ?? sp.y, part: o.part || null }; G.m.dados.tokens.push(t); return t; }
function tokParaPart(p, idx) {
  let src = null, w = 7;
  if (p.tipo === 'pc') { const dd = chars.find(c => c.id === p.pers)?.data, t = bib(dd?.avatar); src = t?.src || (fotoOk(dd?.foto) ? dd.foto : null); w = t?.w || 7; } else { const t = libFor(p.n, idx); src = t?.src || null; w = t?.w || 6; }
  return novoTok({ n: p.n, src, w, part: p.id });
}
function redrawTokens() { if (G.vista === 'mapa') drawStage(); drawSel(); }

/* --- imagens de mapa --- */
async function comprime(file) {
  const bmp = await createImageBitmap(file); let max = 1800, q = .82, out; const ar = bmp.width / bmp.height;
  for (let k = 0; k < 5; k++) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    out = cv.toDataURL('image/jpeg', q); if (out.length < 1.3e6) break; max *= .8; q = Math.max(.55, q - .08);
  }
  return { src: out, ar: +ar.toFixed(4) };
}
async function subeMapa(inp) {
  const f = inp.files[0], modo = inp.dataset.modo; inp.value = ''; if (!f) return; if (!f.type.startsWith('image/')) return alert('Escolha um arquivo de imagem.');
  setSt('Enviando mapa…'); const img = await comprime(f), d = G.m.dados;
  if (modo === 'trocar' && mapObj()) { const mp = mapObj(); await api('PATCH', 'missao_mapas', 'id=eq.' + mp.id, { src: img.src, ar: img.ar }); mp.src = img.src; mp.ar = img.ar; }
  else {
    const [r] = await api('POST', 'missao_mapas', '', { missao_id: G.m.id, nome: 'Mapa ' + (G.maps.length + 1), src: img.src, ar: img.ar });
    if (!G.maps.length) [...d.pontos, ...d.tokens].forEach(o => { if (o.mapa == null) o.mapa = r.id; });
    G.maps.push(r); G.map = r.id; G.alvo = null; saveM();
  }
  setSt('Salvo'); drawStage(); drawSel(); drawEd();
}

/* ---------- Arrastar pontos, tokens e cenas ---------- */
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-pino],[data-no],[data-tk]'); if (!el || !gz()?.contains(el) || !G.m || (e.pointerType === 'mouse' && e.button > 0)) return;
  const kind = el.hasAttribute('data-pino') ? 'p' : el.hasAttribute('data-tk') ? 't' : 'c', id = el.dataset.pino || el.dataset.tk || el.dataset.no, d = G.m.dados;
  const o = (kind === 'p' ? d.pontos : kind === 't' ? d.tokens : d.cenas).find(z => z.id === id); if (!o) return;
  const box = kind !== 'c' ? $g('#g-mapa').getBoundingClientRect() : null, s = { x: e.clientX, y: e.clientY, ox: kind === 'c' ? o.fx : o.x, oy: kind === 'c' ? o.fy : o.y, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch (_) {}
  const mv = ev => {
    const dx = ev.clientX - s.x, dy = ev.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 5) return; s.moved = true;
    if (kind !== 'c') { o.x = +clamp(s.ox + dx / box.width * 100, 0, 100).toFixed(2); o.y = +clamp(s.oy + dy / box.height * 100, 0, 100).toFixed(2); el.style.left = o.x + '%'; el.style.top = o.y + '%'; }
    else { o.fx = Math.max(0, Math.round(s.ox + dx)); o.fy = Math.max(0, Math.round(s.oy + dy)); el.style.left = o.fx + 'px'; el.style.top = o.fy + 'px'; redraw(); }
  };
  const up = () => {
    el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    if (s.moved) { saveM(); if (kind === 'c') resizeFcv(); else if (G.alvo?.id !== id) selAlvo(kind, id); } else if (kind === 'c') selCena(id); else selAlvo(kind, id);
  };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => {
  const z = gz(); if (!z || !z.contains(e.target)) return;
  const no = e.target.closest?.('[data-no]'); if (no && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return selCena(no.dataset.no); }
  if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return;
  const t = e.target, f = t.closest('.addf');
  if (f && t.matches('input')) { e.preventDefault(); f.querySelector(t.matches('.f-pci') ? '[data-g="cpc"]' : '[data-g="cmon"]')?.click(); return; }
  const alvo = { 'g-na': 'aadd', 'cb-nome': 'cnovo', 'ms-nome': 'mnova' }[t.id] || (t.matches('.f-gn') ? 'tkadd:gen' : null);
  if (alvo) { e.preventDefault(); $g(`[data-g="${alvo}"]`)?.click(); }
});

/* ---------- Edição de campos ---------- */
function gEdit(e, ch) {
  const t = e.target, z = gz(); if (!z || !z.contains(t)) return;
  if (t.id === 'g-file') { if (ch) subeMapa(t).catch(err => alert(err.message)); return; }
  const g = t.dataset.g; if (!g) return;
  const [k, x, y, w] = g.split(':'), d = G.m?.dados;
  if (t.tagName === 'TEXTAREA') ggrow(t);
  if (k === 'cnome') { const c = curC(); if (c) { c.nome = t.value; saveC(c); } }
  else if (k === 'cp') partEdit(t, ch);
  else if (k === 'mnome') { G.m.nome = t.value; saveM(); }
  else if (k === 'mresumo') { d.resumo = t.value; saveM(); }
  else if (k === 'mapsel') { if (ch) selMapa(t.value); }
  else if (k === 'mapnome') { const mp = mapObj(); if (mp) { mp.nome = t.value; later('map' + mp.id, () => api('PATCH', 'missao_mapas', 'id=eq.' + mp.id, { nome: mp.nome })); const o = $g(`[data-g="mapsel"] option[value="${mp.id}"]`); if (o) o.textContent = mp.nome; } }
  else if (k === 'c') {
    const c = d.cenas.find(o => o.id === x); if (!c) return; c[y] = y === 'mapa' ? (t.value || null) : t.value; saveM();
    if (y === 'n') cenaNome(c); else if (y === 'st') refreshSt(); else if (y === 'mapa' && ch && c.mapa && c.mapa !== G.map) { G.map = c.mapa; G.alvo = null; if (G.vista === 'mapa') drawStage(); drawSel(); }
  } else if (k === 'a') {
    const c = d.cenas.find(o => o.id === x), a = c?.acoes.find(o => o.id === y); if (!a) return;
    if (w === 'ok') { a.ok = t.checked; t.closest('.ax').classList.toggle('ok', a.ok); } else a.t = t.value;
    saveM();
  } else if (k === 'pt') {
    const p = d.pontos.find(o => o.id === x); if (!p) return; p[y] = y === 'cena' ? (t.value || null) : t.value; saveM();
    const pe = $g(`[data-pino="${p.id}"]`); if (pe) { pe.title = p.n; if (y === 'l' || y === 'n') pe.textContent = p.l || d.pontos.indexOf(p) + 1; if (y === 'cena') refreshSt(); }
    const le = $g(`[data-lp="${p.id}"]`); if (le) { if (y === 'n') le.querySelector('.ln').textContent = p.n || 'Ponto sem nome'; if (y === 'l') le.querySelector('.pn2').textContent = p.l || d.pontos.indexOf(p) + 1; if (y === 'cena') le.querySelector('small').textContent = d.cenas.find(c => c.id === p.cena)?.n || ''; }
  } else if (k === 'tk') {
    const o = d.tokens.find(z2 => z2.id === x); if (!o) return; const el = $g(`[data-tk="${o.id}"]`);
    if (y === 'w') { o.w = +t.value; if (el) el.style.width = o.w + '%'; const b = $g('#tk-w'); if (b) b.textContent = o.w; }
    else if (y === 'src') { o.src = t.value || null; drawStage(); }
    else { o.n = t.value; if (el) { el.querySelector('.tkn').textContent = o.n; const g2 = el.querySelector('.tkg'); if (g2) g2.textContent = iniciais(o.n); el.title = o.n; } }
    saveM();
  }
}
document.addEventListener('input', e => gEdit(e, false));
document.addEventListener('change', e => gEdit(e, true));

/* ---------- Cliques ---------- */
document.addEventListener('click', async e => {
  const z = gz(); if (!z) return;
  const mp = e.target.closest('#g-mapa');
  if (mp && G.add && G.m && !e.target.closest('[data-pino],[data-tk]')) {
    const r = mp.getBoundingClientRect(), d = G.m.dados, p = { id: uid('p'), n: 'Ponto ' + (d.pontos.length + 1), l: '', nota: '', mapa: G.map, x: +clamp((e.clientX - r.left) / r.width * 100, 0, 100).toFixed(2), y: +clamp((e.clientY - r.top) / r.height * 100, 0, 100).toFixed(2), cena: G.add.cena || null };
    d.pontos.push(p); G.add = null; saveM(); drawStage(); drawListM(); selAlvo('p', p.id); return;
  }
  const b = e.target.closest('[data-g]'); if (!b || !z.contains(b) || b.matches('input,select,textarea')) return;
  const [a, x, y, w] = b.dataset.g.split(':'), d = G.m?.dados, cx = cxOf(b), form = b.closest('.addf'), fq = s => form?.querySelector(s);
  try {
    /* combate / ordem de jogada */
    if (a === 'cnovo') {
      const nome = $g('#cb-nome').value.trim() || 'Combate ' + (G.combs.length + 1);
      const [r] = await api('POST', 'combates', '', { mesa_id: M.id, nome, dados: { rodada: 0, atual: null, part: [], seq: 0 } }); G.combs.push(normC(r)); G.cid = r.id; drawComb();
    }
    else if (a === 'cabrir') { G.cid = x; drawComb(); }
    else if (a === 'cback') { await flush(); G.cid = null; await loadCombs(); drawComb(); }
    else if (a === 'cdel') { if (confirm('Excluir este combate?')) { await api('DELETE', 'combates', 'id=eq.' + x); await loadCombs(); drawComb(); } }
    else if (a === 'cstart') { const ps = ordem(cx.d.part).filter(p => !p.fora); if (!ps.length) return alert('Adicione ao menos um participante.'); cx.d.rodada = 1; cx.d.atual = ps[0].id; cx.save(); drawCtl(cx); drawPart(cx); }
    else if (a === 'cnext' || a === 'cprev') { turno(cx, a === 'cnext' ? 1 : -1); cx.save(); drawCtl(cx); drawPart(cx); $g('.pt.atual')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (a === 'cstop') { if (confirm('Encerrar o combate? A rodada volta a zero e os participantes continuam na lista.')) { cx.d.rodada = 0; cx.d.atual = null; cx.save(); drawCtl(cx); drawPart(cx); } }
    else if (a === 'cmon' || a === 'mq') {
      const mo = a === 'mq' ? cx.mon.find(o => o.id === x) : null, n = mo ? mo.n : fq('.f-n').value.trim(); if (!n) return alert('Informe o nome do monstro.');
      const pvv = fq('.f-pv').value, o = mo ? { n, pv: mo.pv, nota: mo.nota || '' } : { n, pv: pvv === '' ? null : +pvv };
      o.ini = +fq('.f-i').value || 0; o.q = mo?.q ?? (+fq('.f-q').value || 1); addMon(cx, o);
      ['.f-n', '.f-i', '.f-pv'].forEach(s => fq(s).value = ''); cx.save(); drawPart(cx); drawCtl(cx); if (cx.tok) redrawTokens(); fq('.f-n').focus?.();
    }
    else if (a === 'cpc') { const ch = chars.find(o => o.id === fq('.f-pc').value); if (!ch) return; addPc(cx, ch, +fq('.f-pci').value || 0); cx.save(); cx.again(); if (cx.tok) redrawTokens(); }
    else if (a === 'cpcall') { const ja = new Set(cx.d.part.map(p => p.pers)); chars.filter(c => !ja.has(c.id)).forEach(c => addPc(cx, c, 0)); cx.save(); cx.again(); if (cx.tok) redrawTokens(); }
    else if (a === 'pv') {
      const p = cx.d.part.find(o => o.id === x), row = b.closest('.pt'); p.pv = (p.pv ?? 0) + +y; if (p.max != null && p.pv > p.max) p.pv = p.max;
      row.querySelector('[data-g$=":pv"]').value = p.pv; if (p.pv <= 0 && !p.fora) { p.fora = true; row.querySelector('[data-g$=":fora"]').checked = true; row.classList.add('fora'); } cx.save();
    }
    else if (a === 'cpdel') {
      const d2 = cx.d; if (d2.atual === x) { turno(cx, 1); if (d2.atual === x) d2.atual = null; }
      d2.part = d2.part.filter(o => o.id !== x); if (cx.tok) G.m.dados.tokens = G.m.dados.tokens.filter(t => t.part !== x); cx.save(); cx.again(); if (cx.tok) redrawTokens();
    }
    else if (a === 'ptk') {
      const p = cx.d.part.find(o => o.id === x), t = G.m.dados.tokens.find(o => o.part === x);
      if (t) { selAlvo('t', t.id); $g(`[data-tk="${t.id}"]`)?.scrollIntoView({ block: 'nearest' }); } else { const n = tokParaPart(p, 0); saveM(); drawStage(); selAlvo('t', n.id); }
    }
    /* missões */
    else if (a === 'mnova') {
      const nome = $g('#ms-nome').value.trim() || 'Nova missão'; const [r] = await api('POST', 'missoes', '', { mesa_id: M.id, nome, dados: { resumo: '', cenas: [], pontos: [] } });
      G.mis.push(normM(r)); await abreMis(r.id);
    }
    else if (a === 'musar') {
      const p = (window.MISSOES_PRONTAS || []).find(o => o.id === x); if (!p) return;
      const [r] = await api('POST', 'missoes', '', { mesa_id: M.id, nome: p.nome, dados: {}, origem: p.id }), ids = {};
      if ((p.mapas || []).length) { const rows = await api('POST', 'missao_mapas', '', p.mapas.map(k => ({ missao_id: r.id, nome: k.nome, src: k.src, ar: k.ar || null }))); p.mapas.forEach((k, i) => ids[k.k] = rows[i].id); }
      const dados = JSON.parse(JSON.stringify({ resumo: p.resumo || '', cenas: p.cenas, pontos: p.pontos || [], tokens: p.tokens || [], monstros: p.monstros || [] }));
      const rm = o => { if (o.mapa) o.mapa = ids[o.mapa] || null; };
      dados.cenas.forEach(s => { s.st = 'pendente'; s.acoes = (s.acoes || []).map(o => ({ id: uid('a'), t: o.t, ok: false })); rm(s); }); dados.pontos.forEach(rm); dados.tokens.forEach(o => { o.id ??= uid('t'); rm(o); });
      await api('PATCH', 'missoes', 'id=eq.' + r.id, { dados }); r.dados = dados; G.mis.push(r); await abreMis(r.id);
    }
    else if (a === 'mabrir') await abreMis(x);
    else if (a === 'mback') { await flush(); G.m = null; G.maps = []; await loadMis(); misList(); }
    else if (a === 'mdelx' || a === 'mdel') {
      const id = a === 'mdel' ? G.m.id : x; if (confirm('Excluir esta missão? Não dá para desfazer.')) { pend.delete('m' + id); await api('DELETE', 'missoes', 'id=eq.' + id); G.m = null; G.maps = []; await loadMis(); misList(); }
    }
    else if (a === 'mreset') { if (confirm('Zerar o status de todas as cenas e desmarcar todas as ações?')) { d.cenas.forEach(s => { s.st = 'pendente'; s.acoes.forEach(o => o.ok = false); }); saveM(); drawStage(); drawListM(); drawEd(); } }
    else if (a === 'vista') { G.vista = x; G.add = null; drawStage(); }
    else if (a === 'mfile') { const i = $g('#g-file'); i.dataset.modo = x; i.click(); }
    else if (a === 'mrmmapa') {
      const mp2 = mapObj(); if (!mp2) return;
      if (confirm(`Remover o mapa “${mp2.nome}”? Os pontos e tokens dele também serão apagados.`)) {
        await api('DELETE', 'missao_mapas', 'id=eq.' + mp2.id); G.maps = G.maps.filter(o => o.id !== mp2.id);
        d.pontos = d.pontos.filter(o => o.mapa !== mp2.id); d.tokens = d.tokens.filter(o => o.mapa !== mp2.id); d.cenas.forEach(s => { if (s.mapa === mp2.id) s.mapa = null; });
        G.map = G.maps[0]?.id || null; G.alvo = null; saveM(); drawStage(); drawListM(); drawSel(); drawEd();
      }
    }
    else if (a === 'mpin') { if (G.add && !x) G.add = null; else { G.add = { cena: x || null }; G.vista = 'mapa'; } drawStage(); if (G.add) $g('#g-mapa')?.scrollIntoView({ block: 'center' }); }
    else if (a === 'mtok') { G.pal = !G.pal; drawStage(); }
    else if (a === 'mzoom') { G.mh = clamp(G.mh + 8 * +x, 30, 96); try { localStorage.mh = G.mh; } catch (_) {} gz().style.setProperty('--mh', G.mh + 'vh'); }
    else if (a === 'tkadd') {
      let t;
      if (x === 'bib') { const o = bib(y); t = novoTok({ n: o.n, src: o.src, w: o.w || 7 }); }
      else if (x === 'pc') { const ch = chars.find(c => c.id === y), o = bib(ch?.data?.avatar); t = novoTok({ n: ch?.nome || 'Personagem', src: o?.src || (fotoOk(ch?.data?.foto) ? ch.data.foto : null), w: o?.w || 7 }); }
      else { const inp = $g('.f-gn'), n = inp.value.trim() || 'Token'; t = novoTok({ n, w: 5 }); inp.value = ''; }
      G.pal = false; saveM(); drawStage(); selAlvo('t', t.id);
    }
    else if (a === 'tkdup') { const o = d.tokens.find(k => k.id === x), t = novoTok({ n: o.n, src: o.src, w: o.w, x: clamp(o.x + 4, 0, 100), y: clamp(o.y + 4, 0, 100) }); saveM(); drawStage(); selAlvo('t', t.id); }
    else if (a === 'tkdel') {
      const o = d.tokens.find(k => k.id === x); if (o?.part && !confirm('Este token pertence à ordem de jogada. Remover só o token do mapa?')) return;
      d.tokens = d.tokens.filter(k => k.id !== x); G.alvo = null; saveM(); drawStage(); drawSel();
    }
    else if (a === 'sel') { if (x === 'c') selCena(y); else selAlvo('p', y); }
    else if (a === 'liga') { const s = d.cenas.find(o => o.id === x), i = s.prox.indexOf(y); i < 0 ? s.prox.push(y) : s.prox.splice(i, 1); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); saveM(); redraw(); }
    else if (a === 'cmove') { const i = d.cenas.findIndex(o => o.id === x), j = i + +y; if (j < 0 || j >= d.cenas.length) return; [d.cenas[i], d.cenas[j]] = [d.cenas[j], d.cenas[i]]; saveM(); drawStage(); drawListM(); drawEd(); }
    else if (a === 'cdelc') {
      if (!confirm('Excluir esta cena?')) return; d.cenas = d.cenas.filter(o => o.id !== x); d.cenas.forEach(o => o.prox = o.prox.filter(i => i !== x)); d.pontos.forEach(p => { if (p.cena === x) p.cena = null; });
      G.cena = d.cenas[0]?.id || null; saveM(); drawStage(); drawListM(); drawEd();
    }
    else if (a === 'aadd') {
      const s = d.cenas.find(o => o.id === G.cena), inp = $g('#g-na'), t = inp.value.trim(); if (!s) return; if (!t) { inp.focus(); return; }
      s.acoes.push({ id: uid('a'), t, ok: false }); saveM(); drawEd(); drawStage(); $g('#g-na').focus();
    }
    else if (a === 'amove') {
      const s = d.cenas.find(o => o.id === x), i = s.acoes.findIndex(o => o.id === y), j = i + +w; if (j < 0 || j >= s.acoes.length) return;
      [s.acoes[i], s.acoes[j]] = [s.acoes[j], s.acoes[i]]; saveM(); drawEd();
    }
    else if (a === 'adel') { const s = d.cenas.find(o => o.id === x); s.acoes = s.acoes.filter(o => o.id !== y); saveM(); drawEd(); drawStage(); }
    else if (a === 'pdelp') { if (confirm('Excluir este ponto?')) { d.pontos = d.pontos.filter(o => o.id !== x); G.alvo = null; saveM(); drawStage(); drawListM(); drawSel(); } }
  } catch (err) { alert(err.message); }
});
