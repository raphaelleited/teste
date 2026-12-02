/* O LIMIAR - abas da campanha: Jogadores, Combate e Missões.
   Usa as variáveis globais do app.js (M, ME, chars, NOMES, api, esc, alert...) somente dentro de funções. */

const GI = {
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', open: '<path d="M9 5l7 7-7 7"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  up: '<path d="M6 15l6-6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  pin: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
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
const ST = { pendente: 'Pendente', andamento: 'Em andamento', concluida: 'Concluída' };
const NW = 190, NH = 60;

/* ---------- Salvamento com espera ---------- */
const pend = new Map();
const setSt = t => { const e = document.getElementById('gst'); if (e) e.textContent = t; };
function later(key, fn, ms = 600) { clearTimeout(pend.get(key)?.t); setSt('Salvando…'); pend.set(key, { fn, t: setTimeout(() => run(key), ms) }); }
async function run(key) {
  const p = pend.get(key); if (!p) return; clearTimeout(p.t); pend.delete(key);
  try { await p.fn(); if (!pend.size) setSt('Salvo'); } catch (e) { setSt('Erro ao salvar: ' + e.message); }
}
const flush = async () => { for (const k of [...pend.keys()]) await run(k); };
addEventListener('pagehide', () => { for (const k of [...pend.keys()]) run(k); });

const G = { tab: null, tk: 0, combs: [], cid: null, mis: [], m: null, vista: 'mapa', sel: null, add: null, sig: '', flush };
G.reset = () => { G.combs = []; G.cid = null; G.mis = []; G.m = null; G.sel = null; G.add = null; G.vista = 'mapa'; };

G.show = async function (tab) {
  const tk = ++G.tk; if (!gz()) return; G.tab = tab;
  try {
    if (tab === 'jogadores') { const h = await jogadoresHTML(); if (tk === G.tk && gz()) gz().innerHTML = h; }
    else if (tab === 'combate') { await loadCombs(); if (tk === G.tk && gz()) drawComb(); }
    else if (tab === 'missoes') { await loadMis(); if (tk === G.tk && gz()) drawMisTop(); }
  } catch (e) {
    if (tk === G.tk && gz()) gz().innerHTML = `<div class="card"><p>${esc(e.message)}</p><p class="mut">Se esta é a primeira vez usando esta aba, rode o arquivo <b>supabase-gestao.sql</b> no SQL Editor do Supabase.</p></div>`;
  }
};

const ggrow = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; };
const growG = () => gz()?.querySelectorAll('textarea').forEach(ggrow);
addEventListener('resize', growG); document.fonts?.ready.then(growG);

/* ---------- Jogadores ---------- */
async function jogadoresHTML() {
  const ms = await api('GET', 'membros', 'mesa_id=eq.' + M.id + '&select=user_id'); await loadPerfis();
  const ids = [...new Set([M.owner, ...ms.map(m => m.user_id)])];
  return `<div class="cards">${ids.map(id => {
    const nome = NOMES[id] || 'Jogador', fs = chars.filter(c => c.owner === id);
    const tag = [id === M.owner ? 'Mestre' : 'Jogador', id === ME.id ? 'você' : null].filter(Boolean).join(' · ');
    return `<div class="card jg" style="margin:0"><div class="jav" aria-hidden="true">${esc(nome.trim().charAt(0).toUpperCase())}</div><div style="min-width:0;flex:1"><b>${esc(nome)}</b><br><small>${tag} · ${fs.length} ${fs.length === 1 ? 'ficha' : 'fichas'}</small>
    ${fs.length ? `<div class="chips" style="margin-top:8px">${fs.map(c => `<button class="chip" data-a="ver:${c.id}">${esc(c.nome)}</button>`).join('')}</div>` : ''}</div></div>`;
  }).join('')}</div><p class="mut" style="margin-top:14px">${ids.length} ${ids.length === 1 ? 'pessoa' : 'pessoas'} nesta campanha. Para convidar mais gente, use o código no topo da página.</p>`;
}

/* ================= COMBATE ================= */
const normC = c => { const d = c.dados ??= {}; d.rodada ??= 0; d.atual ??= null; d.part ??= []; d.seq ??= d.part.length; return c; };
const curC = () => G.combs.find(c => c.id === G.cid);
const saveC = c => later('c' + c.id, () => api('PATCH', 'combates', 'id=eq.' + c.id, { nome: c.nome, dados: c.dados }));
const ordem = ps => [...ps].sort((a, b) => ((+b.ini || 0) - (+a.ini || 0)) || ((a.ord || 0) - (b.ord || 0)));
async function loadCombs() { G.combs = (await api('GET', 'combates', 'mesa_id=eq.' + M.id + '&order=created_at.asc')).map(normC); }

function drawComb() { const c = curC(); if (!c) { G.cid = null; combList(); } else combDetail(c); }
function combList() {
  gz().innerHTML = `<div class="card"><h3>Novo combate</h3><div class="row"><input id="cb-nome" placeholder="Nome do combate (ex.: Emboscada na estrada)" aria-label="Nome do combate">${gb('cnovo', 'plus', 'Criar combate', 'pri')}</div></div>
  ${G.combs.length ? `<div class="cards">${G.combs.map(c => { const d = c.dados; return `<div class="card" style="margin:0"><b>${esc(c.nome)}</b><br><small>${d.rodada > 0 ? 'Em andamento · rodada ' + d.rodada : 'Preparação'} · ${d.part.length} ${d.part.length === 1 ? 'participante' : 'participantes'}</small>
  <div class="row" style="margin:12px 0 0">${gb('cabrir:' + c.id, 'open', 'Abrir', 'pri')}${gb('cdel:' + c.id, 'trash', '', 'ico danger', 'Excluir combate')}</div></div>`; }).join('')}</div>` : '<p class="mut">Nenhum combate criado ainda. Crie o primeiro acima.</p>'}`;
}
function combDetail(c) {
  const ja = new Set(c.dados.part.map(p => p.pers).filter(Boolean)), livres = chars.filter(x => !ja.has(x.id));
  gz().innerHTML = `<div class="bar">${gb('cback', 'back', 'Combates')}<input class="nm" data-g="cnome" value="${esc(c.nome)}" aria-label="Nome do combate"><span class="gst" id="gst"></span></div>
  <div class="card" id="cb-ctl"></div>
  <div class="card"><h3>Adicionar ao combate</h3>
    <div class="row w" style="border:0;padding:0;margin-bottom:10px"><input id="cb-n" placeholder="Nome do monstro ou inimigo" aria-label="Nome do monstro" style="flex:1 1 180px"><input id="cb-i" type="number" class="sm" placeholder="Inic." aria-label="Iniciativa"><input id="cb-pv" type="number" class="sm" placeholder="PV" aria-label="PV"><input id="cb-q" type="number" min="1" max="30" value="1" class="sm" aria-label="Quantidade">${gb('cmon', 'plus', 'Monstro', 'pri')}</div>
    <div class="row w" style="border:0;padding:0;margin:0"><select id="cb-pc" aria-label="Personagem da campanha" style="flex:1 1 180px"${livres.length ? '' : ' disabled'}>${livres.length ? livres.map(x => `<option value="${x.id}">${esc(x.nome)}</option>`).join('') : '<option>Todos os personagens já estão no combate</option>'}</select><input id="cb-pci" type="number" class="sm" placeholder="Inic." aria-label="Iniciativa do personagem">${gb('cpc', 'plus', 'Personagem', '', '')}</div></div>
  <div id="cb-list"></div>`;
  drawCtl(c); drawPart(c); growG();
}
function drawCtl(c) {
  const d = c.dados, on = d.rodada > 0, at = d.part.find(p => p.id === d.atual);
  $g('#cb-ctl').innerHTML = `<div class="cbc"><div><small>Rodada</small><div class="big">${on ? d.rodada : '—'}</div></div><div style="flex:1;min-width:140px"><small>Vez de</small><div class="big">${at ? esc(at.n || 'Sem nome') : '—'}</div></div>
  <div class="row" style="margin:0;flex-wrap:wrap">${on ? gb('cprev', 'prev', 'Anterior') + gb('cnext', 'next', 'Próximo turno', 'pri') + gb('cstop', 'stop', 'Encerrar', 'danger') : gb('cstart', 'play', 'Iniciar combate', 'pri')}</div></div>`;
}
function drawPart(c) {
  const d = c.dados, ps = ordem(d.part); G.sig = ps.map(p => p.id).join();
  $g('#cb-list').innerHTML = ps.length ? ps.map((p, i) => `<div class="pt${d.rodada > 0 && d.atual === p.id ? ' atual' : ''}${p.fora ? ' fora' : ''}" data-pt="${p.id}">
    <div class="pn" title="Posição na ordem de iniciativa">${i + 1}</div>
    <div class="pnm"><input data-g="cp:${p.id}:n" value="${esc(p.n)}" aria-label="Nome"><small>${p.tipo === 'pc' ? 'Personagem' : 'Monstro'}</small></div>
    <div class="pi"><small>Iniciativa</small><input type="number" data-g="cp:${p.id}:ini" value="${p.ini ?? ''}" aria-label="Iniciativa"></div>
    <div class="ppv"><small>PV</small><div class="pv">${gb('pv:' + p.id + ':-1', 'minus', '', 'ico', 'Tirar 1 PV')}<input type="number" data-g="cp:${p.id}:pv" value="${p.pv ?? ''}" aria-label="PV atual"><span>/</span><input type="number" data-g="cp:${p.id}:max" value="${p.max ?? ''}" aria-label="PV máximo">${gb('pv:' + p.id + ':1', 'plus', '', 'ico', 'Somar 1 PV')}</div></div>
    <div class="pnt"><small>Notas</small><textarea rows="1" data-g="cp:${p.id}:nota" placeholder="Condições, ataques, lembretes" aria-label="Notas">\n${esc(p.nota || '')}</textarea></div>
    <div class="pb"><label class="chk"><input type="checkbox" data-g="cp:${p.id}:fora"${p.fora ? ' checked' : ''}> Fora de combate</label>${gb('cpdel:' + p.id, 'trash', '', 'ico danger', 'Remover do combate')}</div></div>`).join('') : '<p class="mut">Ninguém no combate ainda. Adicione monstros e personagens acima.</p>';
  growG();
}
function turno(c, dir) {
  const d = c.dados, ps = ordem(d.part); if (!ps.some(p => !p.fora)) return alert('Todos estão fora de combate.');
  let i = ps.findIndex(p => p.id === d.atual); if (i < 0) i = dir > 0 ? -1 : ps.length;
  for (let k = 0; k < ps.length; k++) {
    i += dir; if (i >= ps.length) { i = 0; d.rodada++; } else if (i < 0) { if (d.rodada <= 1) return; i = ps.length - 1; d.rodada--; }
    if (!ps[i].fora) { d.atual = ps[i].id; break; }
  }
}
function partEdit(t, ch) {
  const [, id, f] = t.dataset.g.split(':'), c = curC(), p = c?.dados.part.find(x => x.id === id); if (!p) return;
  if (f === 'n' || f === 'nota') p[f] = t.value; else if (f === 'fora') p.fora = t.checked; else p[f] = t.value === '' ? null : +t.value;
  const row = t.closest('.pt');
  if (ch && f === 'pv' && p.pv != null && p.pv <= 0 && !p.fora) { p.fora = true; row.querySelector('[data-g$=":fora"]').checked = true; }
  if (f === 'fora' || (ch && f === 'pv')) row.classList.toggle('fora', !!p.fora);
  if (ch && f === 'ini' && ordem(c.dados.part).map(x => x.id).join() !== G.sig) drawPart(c);
  if (f === 'n' && c.dados.atual === id) drawCtl(c);
  saveC(c);
}

/* ================= MISSÕES ================= */
const stOf = (d, p) => d.cenas.find(c => c.id === p.cena)?.st || 'pendente';
const saveM = () => { const m = G.m; later('m' + m.id, () => api('PATCH', 'missoes', 'id=eq.' + m.id, { nome: m.nome, dados: m.dados })); };
function normM(m) {
  const d = m.dados ??= {}; d.resumo ??= ''; d.cenas ??= []; d.pontos ??= [];
  d.cenas.forEach((c, i) => { c.acoes ??= []; c.prox ??= []; c.st ??= 'pendente'; c.desc ??= ''; c.n ??= ''; if (typeof c.fx !== 'number') c.fx = 30 + (i % 4) * 230; if (typeof c.fy !== 'number') c.fy = 30 + Math.floor(i / 4) * 100; c.acoes.forEach(a => { a.id ??= uid('a'); a.ok ??= false; }); });
  d.pontos.forEach(p => { p.nota ??= ''; p.cena ??= null; });
  return m;
}
async function loadMis() { G.mis = (await api('GET', 'missoes', 'mesa_id=eq.' + M.id + '&select=id,nome,dados,origem,created_at&order=created_at.asc')).map(normM); if (G.m && !G.mis.some(x => x.id === G.m.id)) G.m = null; }
async function abreMis(id) { const [m] = await api('GET', 'missoes', 'id=eq.' + id + '&select=*'); G.m = normM(m); G.sel = null; G.add = null; G.vista = 'mapa'; const c = G.m.dados.cenas[0]; if (c) G.sel = { t: 'c', id: c.id }; drawMis(); }
const drawMisTop = () => G.m ? drawMis() : misList();

function misList() {
  const pr = window.MISSOES_PRONTAS || [], nCl = m => `${m.dados.cenas.filter(c => c.st === 'concluida').length}/${m.dados.cenas.length} cenas concluídas · ${m.dados.pontos.length} ${m.dados.pontos.length === 1 ? 'ponto' : 'pontos'}`;
  gz().innerHTML = `<div class="card"><h3>Nova missão</h3><div class="row"><input id="ms-nome" placeholder="Nome da missão" aria-label="Nome da missão">${gb('mnova', 'plus', 'Criar missão', 'pri')}</div></div>
  <h3 style="margin:20px 0 10px">Missões da campanha</h3>
  ${G.mis.length ? `<div class="cards">${G.mis.map(m => `<div class="card" style="margin:0"><b>${esc(m.nome)}</b>${m.dados.resumo ? `<p class="mut clamp">${esc(m.dados.resumo)}</p>` : '<br>'}<small>${nCl(m)}${m.origem ? ' · baseada em missão pronta' : ''}</small>
    <div class="row" style="margin:12px 0 0">${gb('mabrir:' + m.id, 'open', 'Abrir', 'pri')}${gb('mdelx:' + m.id, 'trash', '', 'ico danger', 'Excluir missão')}</div></div>`).join('')}</div>` : '<p class="mut">Nenhuma missão nesta campanha. Crie uma acima ou use uma missão pronta abaixo.</p>'}
  <h3 style="margin:24px 0 10px">Missões prontas</h3>
  ${pr.length ? `<div class="cards">${pr.map(p => `<div class="card" style="margin:0"><b>${esc(p.nome)}</b><p class="mut clamp">${esc(p.resumo || '')}</p>
    <small>${p.sistema ? esc(META[p.sistema]?.nome || p.sistema) : 'Qualquer sistema'} · ${p.cenas.length} cenas · ${(p.pontos || []).length} pontos${G.mis.some(m => m.origem === p.id) ? ' · já usada aqui' : ''}</small>
    <div class="row" style="margin:12px 0 0">${gb('musar:' + p.id, 'plus', 'Usar nesta campanha', 'pri')}</div></div>`).join('')}</div>` : '<p class="mut">Nenhuma missão pronta cadastrada ainda.</p>'}`;
}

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
const pinHTML = (p, i) => `<button class="pino st-${stOf(G.m.dados, p)}${G.sel?.id === p.id ? ' sel' : ''}" data-pino="${p.id}" style="left:${p.x}%;top:${p.y}%" title="${esc(p.n)}" aria-label="Ponto ${i + 1}: ${esc(p.n)}">${i + 1}</button>`;
const noHTML = (c, i) => `<div class="no st-${c.st}${G.sel?.id === c.id ? ' sel' : ''}" data-no="${c.id}" style="left:${c.fx}px;top:${c.fy}px" tabindex="0" role="button" aria-label="Cena ${i + 1}"><span class="sd"></span><div class="nbody"><div class="nn">${esc(c.n || 'Cena sem nome')}</div><small>${i + 1} · ${c.acoes.length} ${c.acoes.length === 1 ? 'ação' : 'ações'}</small></div></div>`;

function drawStage() {
  const m = G.m, d = m.dados, st = $g('#g-stage');
  document.querySelectorAll('[data-g^="vista:"]').forEach(b => b.classList.toggle('on', b.dataset.g === 'vista:' + G.vista));
  if (G.vista === 'mapa') st.innerHTML = `<div class="row w" style="border:0;padding:0">${gb('mfile', 'img', m.mapa ? 'Trocar mapa' : 'Enviar mapa')}${m.mapa ? gb('mrmmapa', 'x', 'Remover mapa') : ''}${gb('mpin', G.add ? 'x' : 'pin', G.add ? 'Cancelar' : 'Adicionar ponto', G.add ? 'on' : '')}</div>
    ${G.add ? '<small style="display:block;margin-bottom:8px">Clique ou toque no mapa para posicionar o ponto.</small>' : ''}
    <div class="mapa${m.mapa ? '' : ' vazio'}${G.add ? ' add' : ''}" id="g-mapa">${m.mapa ? `<img src="${esc(m.mapa)}" alt="Mapa da missão" draggable="false">` : '<span class="mut">Sem imagem de mapa. Envie uma imagem ou posicione os pontos neste quadro.</span>'}${d.pontos.map(pinHTML).join('')}</div><input type="file" id="g-file" accept="image/*" hidden>`;
  else { const { W, H } = fcvSize(); st.innerHTML = `<div class="row w" style="border:0;padding:0">${gb('mcena', 'plus', 'Cena', 'pri')}${gb('mauto', 'flow', 'Organizar')}</div>
    <div class="fluxo"><div class="fcv" id="g-fcv" style="width:${W}px;height:${H}px"><svg width="${W}" height="${H}" aria-hidden="true">${linhas()}</svg>${d.cenas.map(noHTML).join('')}</div></div>
    <small style="display:block;margin-top:6px">Arraste as cenas para organizar. Defina as ligações no painel da cena, em “Leva para”.</small>`; }
}
function drawListM() {
  const d = G.m.dados, cs = d.cenas, ps = d.pontos;
  $g('#g-list').innerHTML = `<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0">Cenas</h3>${gb('mcena', 'plus', 'Cena')}</div>
  ${cs.length ? cs.map((c, i) => `<button class="li st-${c.st}${G.sel?.id === c.id ? ' sel' : ''}" data-g="sel:c:${c.id}" data-li="${c.id}"><span class="sd"></span><span class="ln">${i + 1}. ${esc(c.n || 'Cena sem nome')}</span><small>${ST[c.st]}</small></button>`).join('') : '<p class="mut">Nenhuma cena ainda.</p>'}
  <h3 style="margin:16px 0 10px">Pontos de interesse</h3>
  ${ps.length ? ps.map((p, i) => `<button class="li${G.sel?.id === p.id ? ' sel' : ''}" data-g="sel:p:${p.id}" data-lp="${p.id}"><span class="pn2">${i + 1}</span><span class="ln">${esc(p.n || 'Ponto sem nome')}</span><small>${esc(cs.find(c => c.id === p.cena)?.n || '')}</small></button>`).join('') : '<p class="mut">Nenhum ponto. Use “Adicionar ponto” na aba Mapa.</p>'}`;
}
function drawEd() {
  const d = G.m.dados, ed = $g('#g-ed'), s = G.sel;
  const c = s?.t === 'c' && d.cenas.find(x => x.id === s.id), p = s?.t === 'p' && d.pontos.find(x => x.id === s.id);
  if (c) {
    const outros = d.cenas.filter(o => o.id !== c.id), pins = d.pontos.filter(x => x.cena === c.id);
    ed.innerHTML = `<div class="card"><h3>Cena</h3><input data-g="c:${c.id}:n" value="${esc(c.n)}" placeholder="Nome da cena" aria-label="Nome da cena">
    <label class="fl"><small>Status</small><select data-g="c:${c.id}:st">${Object.keys(ST).map(k => `<option value="${k}"${c.st === k ? ' selected' : ''}>${ST[k]}</option>`).join('')}</select></label>
    <label class="fl"><small>Descrição</small><textarea rows="3" data-g="c:${c.id}:desc" placeholder="Texto de abertura, o que acontece, segredos…">\n${esc(c.desc)}</textarea></label>
    <h3 style="margin-top:6px">Ações em ordem</h3><div id="g-acoes">${c.acoes.map((a, i) => acaoHTML(c, a, i)).join('')}</div>
    <div class="row"><input id="g-na" placeholder="Nova ação (Enter para adicionar)" aria-label="Nova ação">${gb('aadd', 'plus', '', 'ico', 'Adicionar ação')}</div>
    <h3 style="margin-top:14px">Leva para</h3>${outros.length ? `<div class="chips">${outros.map(o => `<button class="chip${c.prox.includes(o.id) ? ' on' : ''}" data-g="liga:${c.id}:${o.id}" aria-pressed="${c.prox.includes(o.id)}">${esc(o.n || 'Cena sem nome')}</button>`).join('')}</div>` : '<small>Crie outras cenas para ligá-las.</small>'}
    <h3 style="margin-top:14px">Pontos no mapa</h3><div class="chips">${pins.map(x => `<button class="chip" data-g="sel:p:${x.id}">${d.pontos.indexOf(x) + 1}. ${esc(x.n)}</button>`).join('')}${gb('mpin:' + c.id, 'pin', 'Novo ponto para esta cena')}</div>
    <div class="row" style="margin:16px 0 0">${gb('cmove:' + c.id + ':-1', 'up', '', 'ico', 'Mover cena para cima na lista')}${gb('cmove:' + c.id + ':1', 'down', '', 'ico', 'Mover cena para baixo na lista')}<span style="flex:1"></span>${gb('cdelc:' + c.id, 'trash', 'Excluir cena', 'danger')}</div></div>`;
  } else if (p) {
    ed.innerHTML = `<div class="card"><h3>Ponto de interesse</h3><input data-g="pt:${p.id}:n" value="${esc(p.n)}" placeholder="Nome do ponto" aria-label="Nome do ponto">
    <label class="fl"><small>Cena ligada</small><select data-g="pt:${p.id}:cena"><option value="">Nenhuma</option>${d.cenas.map(o => `<option value="${o.id}"${p.cena === o.id ? ' selected' : ''}>${esc(o.n || 'Cena sem nome')}</option>`).join('')}</select></label>
    <label class="fl"><small>Notas</small><textarea rows="3" data-g="pt:${p.id}:nota" placeholder="O que há neste lugar?">\n${esc(p.nota)}</textarea></label>
    <div class="row" style="margin:12px 0 0">${p.cena ? gb('sel:c:' + p.cena, 'open', 'Abrir cena') : ''}<span style="flex:1"></span>${gb('pdelp:' + p.id, 'trash', 'Excluir ponto', 'danger')}</div></div>`;
  } else ed.innerHTML = '<div class="card"><p class="mut" style="margin:0">Selecione uma cena ou um ponto de interesse para editar.</p></div>';
  growG();
}
const acaoHTML = (c, a, i) => `<div class="ax${a.ok ? ' ok' : ''}" data-ax="${a.id}"><input type="checkbox" data-g="a:${c.id}:${a.id}:ok"${a.ok ? ' checked' : ''} aria-label="Ação feita"><span class="an2">${i + 1}</span><textarea rows="1" data-g="a:${c.id}:${a.id}:t" aria-label="Ação ${i + 1}">\n${esc(a.t || '')}</textarea>${gb('amove:' + c.id + ':' + a.id + ':-1', 'up', '', 'ico', 'Subir ação')}${gb('amove:' + c.id + ':' + a.id + ':1', 'down', '', 'ico', 'Descer ação')}${gb('adel:' + c.id + ':' + a.id, 'x', '', 'ico', 'Remover ação')}</div>`;

function drawMis() {
  const m = G.m, d = m.dados;
  gz().innerHTML = `<div class="bar">${gb('mback', 'back', 'Missões')}<input class="nm" data-g="mnome" value="${esc(m.nome)}" aria-label="Nome da missão"><span class="gst" id="gst"></span><span style="flex:1"></span>${gb('mreset', 'reset', 'Reiniciar progresso', '', 'Zera o status das cenas e as ações marcadas')}${gb('mdel', 'trash', 'Excluir', 'danger')}</div>
  <div class="card"><h3>Resumo</h3><textarea rows="2" data-g="mresumo" placeholder="Sinopse, objetivo, ganchos…" aria-label="Resumo da missão">\n${esc(d.resumo)}</textarea></div>
  <div class="gm"><div><div class="tabs"><button class="on" data-g="vista:mapa">Mapa</button><button data-g="vista:fluxo">Fluxo de cenas</button></div><div id="g-stage"></div></div><div><div class="card" id="g-list"></div><div id="g-ed"></div></div></div>`;
  drawStage(); drawListM(); drawEd();
}
function selecionar(t, id) {
  G.sel = { t, id };
  document.querySelectorAll('[data-no],[data-pino],[data-li],[data-lp]').forEach(e => e.classList.toggle('sel', (e.dataset.no || e.dataset.pino || e.dataset.li || e.dataset.lp) === id));
  drawEd();
}
function refreshSt() {
  const d = G.m.dados;
  d.cenas.forEach(c => document.querySelectorAll(`[data-no="${c.id}"],[data-li="${c.id}"]`).forEach(e => { e.classList.remove('st-pendente', 'st-andamento', 'st-concluida'); e.classList.add('st-' + c.st); const s = e.querySelector('small'); if (e.hasAttribute('data-li') && s) s.textContent = ST[c.st]; }));
  d.pontos.forEach(p => { const e = $g(`[data-pino="${p.id}"]`); if (e) { e.classList.remove('st-pendente', 'st-andamento', 'st-concluida'); e.classList.add('st-' + stOf(d, p)); } });
}
const cenaNome = c => { const i = G.m.dados.cenas.indexOf(c); const e = $g(`[data-no="${c.id}"] .nn`); if (e) e.textContent = c.n || 'Cena sem nome'; const l = $g(`[data-li="${c.id}"] .ln`); if (l) l.textContent = `${i + 1}. ${c.n || 'Cena sem nome'}`; };
function novaCena() {
  const d = G.m.dados, n = d.cenas.length, c = { id: uid('c'), n: 'Nova cena', desc: '', st: 'pendente', acoes: [], prox: [], fx: 30 + (n % 4) * 230, fy: 30 + Math.floor(n / 4) * 100 };
  d.cenas.push(c); G.sel = { t: 'c', id: c.id }; saveM(); drawStage(); drawListM(); drawEd();
}
function autoLayout() {
  const cs = G.m.dados.cenas, dep = Object.fromEntries(cs.map(c => [c.id, 0]));
  for (let k = 0; k < cs.length; k++) cs.forEach(c => c.prox.forEach(t => { if (t in dep && dep[t] < dep[c.id] + 1 && dep[c.id] < cs.length) dep[t] = dep[c.id] + 1; }));
  const col = {}; cs.forEach(c => { const k = dep[c.id]; col[k] = (col[k] || 0) + 1; c.fx = 30 + k * 250; c.fy = 30 + (col[k] - 1) * 90; });
  saveM(); drawStage();
}
async function comprime(file) {
  const bmp = await createImageBitmap(file); let max = 1600, q = .82, out;
  for (let k = 0; k < 5; k++) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height)), cv = document.createElement('canvas'); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    out = cv.toDataURL('image/jpeg', q); if (out.length < 1.2e6) break; max *= .8; q = Math.max(.55, q - .08);
  }
  return out;
}
async function subeMapa(inp) {
  const f = inp.files[0]; if (!f) return; if (!f.type.startsWith('image/')) return alert('Escolha um arquivo de imagem.');
  setSt('Enviando mapa…'); const m = G.m;
  m.mapa = await comprime(f); await api('PATCH', 'missoes', 'id=eq.' + m.id, { mapa: m.mapa }); setSt('Salvo'); drawStage();
}

/* ---------- Arrastar pontos e cenas ---------- */
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('[data-pino],[data-no]'); if (!el || !gz()?.contains(el) || !G.m || (e.pointerType === 'mouse' && e.button > 0)) return;
  const pino = el.hasAttribute('data-pino'), id = el.dataset.pino || el.dataset.no, d = G.m.dados, o = pino ? d.pontos.find(p => p.id === id) : d.cenas.find(c => c.id === id); if (!o) return;
  const box = pino ? $g('#g-mapa').getBoundingClientRect() : null, s = { x: e.clientX, y: e.clientY, ox: pino ? o.x : o.fx, oy: pino ? o.y : o.fy, moved: false };
  try { el.setPointerCapture(e.pointerId); } catch (_) {}
  const mv = ev => {
    const dx = ev.clientX - s.x, dy = ev.clientY - s.y; if (!s.moved && Math.hypot(dx, dy) < 5) return; s.moved = true;
    if (pino) { o.x = +clamp(s.ox + dx / box.width * 100, 0, 100).toFixed(2); o.y = +clamp(s.oy + dy / box.height * 100, 0, 100).toFixed(2); el.style.left = o.x + '%'; el.style.top = o.y + '%'; }
    else { o.fx = Math.max(0, Math.round(s.ox + dx)); o.fy = Math.max(0, Math.round(s.oy + dy)); el.style.left = o.fx + 'px'; el.style.top = o.fy + 'px'; redraw(); }
  };
  const up = () => {
    el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
    if (s.moved) { saveM(); if (!pino) resizeFcv(); } else selecionar(pino ? 'p' : 'c', id);
  };
  el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
});
document.addEventListener('keydown', e => {
  const z = gz(); if (!z || !z.contains(e.target)) return;
  const no = e.target.closest?.('[data-no]'); if (no && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return selecionar('c', no.dataset.no); }
  if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return;
  const id = e.target.id, alvo = { 'g-na': 'aadd', 'cb-n': 'cmon', 'cb-i': 'cmon', 'cb-pv': 'cmon', 'cb-q': 'cmon', 'cb-pci': 'cpc', 'cb-nome': 'cnovo', 'ms-nome': 'mnova' }[id];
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
  else if (k === 'c') {
    const c = d.cenas.find(o => o.id === x); if (!c) return; c[y] = t.value; saveM();
    if (y === 'n') cenaNome(c); else if (y === 'st') refreshSt();
  } else if (k === 'a') {
    const c = d.cenas.find(o => o.id === x), a = c?.acoes.find(o => o.id === y); if (!a) return;
    if (w === 'ok') { a.ok = t.checked; t.closest('.ax').classList.toggle('ok', a.ok); } else a.t = t.value;
    saveM();
  } else if (k === 'pt') {
    const p = d.pontos.find(o => o.id === x); if (!p) return; p[y] = y === 'cena' ? (t.value || null) : t.value; saveM();
    const pe = $g(`[data-pino="${p.id}"]`); if (pe) { pe.title = p.n; if (y === 'cena') refreshSt(); }
    if (y === 'n') { const l = $g(`[data-lp="${p.id}"] .ln`); if (l) l.textContent = p.n || 'Ponto sem nome'; }
    if (y === 'cena') { const s = $g(`[data-lp="${p.id}"] small`); if (s) s.textContent = d.cenas.find(c => c.id === p.cena)?.n || ''; }
  }
}
document.addEventListener('input', e => gEdit(e, false));
document.addEventListener('change', e => gEdit(e, true));

/* ---------- Cliques ---------- */
document.addEventListener('click', async e => {
  const z = gz(); if (!z) return;
  const mp = e.target.closest('#g-mapa');
  if (mp && G.add && G.m && !e.target.closest('[data-pino]')) {
    const r = mp.getBoundingClientRect(), d = G.m.dados, p = { id: uid('p'), n: 'Ponto ' + (d.pontos.length + 1), nota: '', x: +clamp((e.clientX - r.left) / r.width * 100, 0, 100).toFixed(2), y: +clamp((e.clientY - r.top) / r.height * 100, 0, 100).toFixed(2), cena: G.add.cena || null };
    d.pontos.push(p); G.add = null; G.sel = { t: 'p', id: p.id }; saveM(); drawStage(); drawListM(); drawEd(); return;
  }
  const b = e.target.closest('[data-g]'); if (!b || !z.contains(b) || b.matches('input,select,textarea')) return;
  const [a, x, y, w] = b.dataset.g.split(':'), c = curC(), d = G.m?.dados;
  try {
    /* combate */
    if (a === 'cnovo') {
      const nome = $g('#cb-nome').value.trim() || 'Combate ' + (G.combs.length + 1);
      const [r] = await api('POST', 'combates', '', { mesa_id: M.id, nome, dados: { rodada: 0, atual: null, part: [], seq: 0 } }); G.combs.push(normC(r)); G.cid = r.id; drawComb();
    }
    else if (a === 'cabrir') { G.cid = x; drawComb(); }
    else if (a === 'cback') { await flush(); G.cid = null; await loadCombs(); drawComb(); }
    else if (a === 'cdel') { if (confirm('Excluir este combate?')) { await api('DELETE', 'combates', 'id=eq.' + x); await loadCombs(); drawComb(); } }
    else if (a === 'cstart') { const ps = ordem(c.dados.part).filter(p => !p.fora); if (!ps.length) return alert('Adicione ao menos um participante.'); c.dados.rodada = 1; c.dados.atual = ps[0].id; saveC(c); drawCtl(c); drawPart(c); }
    else if (a === 'cnext' || a === 'cprev') { turno(c, a === 'cnext' ? 1 : -1); saveC(c); drawCtl(c); drawPart(c); $g('.pt.atual')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    else if (a === 'cstop') { if (confirm('Encerrar o combate? A rodada volta a zero e os participantes continuam na lista.')) { c.dados.rodada = 0; c.dados.atual = null; saveC(c); drawCtl(c); drawPart(c); } }
    else if (a === 'cmon') {
      const n = $g('#cb-n').value.trim(); if (!n) return alert('Informe o nome do monstro.');
      const q = clamp(Math.round(+$g('#cb-q').value || 1), 1, 30), ini = +$g('#cb-i').value || 0, pv = $g('#cb-pv').value === '' ? null : +$g('#cb-pv').value;
      for (let i = 0; i < q; i++) c.dados.part.push({ id: uid('m'), tipo: 'mon', n: q > 1 ? `${n} ${i + 1}` : n, ini, pv, max: pv, nota: '', fora: false, ord: c.dados.seq++ });
      ['#cb-n', '#cb-i', '#cb-pv'].forEach(s => $g(s).value = ''); $g('#cb-q').value = 1; saveC(c); drawPart(c); drawCtl(c); $g('#cb-n').focus();
    }
    else if (a === 'cpc') {
      const ch = chars.find(o => o.id === $g('#cb-pc').value); if (!ch) return;
      const r = (ch.data.recursos || []).find(o => /^(pv|vida|hp|pontos de vida)/i.test(o.n || ''));
      c.dados.part.push({ id: uid('m'), tipo: 'pc', pers: ch.id, n: ch.nome, ini: +$g('#cb-pci').value || 0, pv: r ? +r.v : null, max: r ? (r.m ?? r.max ?? null) : null, nota: '', fora: false, ord: c.dados.seq++ });
      saveC(c); combDetail(c);
    }
    else if (a === 'pv') {
      const p = c.dados.part.find(o => o.id === x), row = b.closest('.pt'); p.pv = (p.pv ?? 0) + +y; if (p.max != null && p.pv > p.max) p.pv = p.max;
      row.querySelector('[data-g$=":pv"]').value = p.pv; if (p.pv <= 0 && !p.fora) { p.fora = true; row.querySelector('[data-g$=":fora"]').checked = true; row.classList.add('fora'); } saveC(c);
    }
    else if (a === 'cpdel') {
      const d2 = c.dados; if (d2.atual === x) { turno(c, 1); if (d2.atual === x) d2.atual = null; }
      d2.part = d2.part.filter(o => o.id !== x); saveC(c); combDetail(c);
    }
    /* missões */
    else if (a === 'mnova') {
      const nome = $g('#ms-nome').value.trim() || 'Nova missão'; const [r] = await api('POST', 'missoes', '', { mesa_id: M.id, nome, dados: { resumo: '', cenas: [], pontos: [] } });
      G.mis.push(normM(r)); G.m = r; G.sel = null; G.add = null; G.vista = 'mapa'; drawMis();
    }
    else if (a === 'musar') {
      const p = (window.MISSOES_PRONTAS || []).find(o => o.id === x); if (!p) return;
      const dados = JSON.parse(JSON.stringify({ resumo: p.resumo || '', cenas: p.cenas, pontos: p.pontos || [] }));
      dados.cenas.forEach(s => { s.st = 'pendente'; s.acoes = (s.acoes || []).map(o => ({ id: uid('a'), t: o.t, ok: false })); });
      const [r] = await api('POST', 'missoes', '', { mesa_id: M.id, nome: p.nome, dados, mapa: p.mapa || null, origem: p.id });
      G.mis.push(normM(r)); G.m = r; const s0 = G.m.dados.cenas[0]; G.sel = s0 ? { t: 'c', id: s0.id } : null; G.add = null; G.vista = 'mapa'; drawMis();
    }
    else if (a === 'mabrir') await abreMis(x);
    else if (a === 'mback') { await flush(); G.m = null; G.sel = null; await loadMis(); misList(); }
    else if (a === 'mdelx' || a === 'mdel') {
      const id = a === 'mdel' ? G.m.id : x; if (confirm('Excluir esta missão? Não dá para desfazer.')) { pend.delete('m' + id); await api('DELETE', 'missoes', 'id=eq.' + id); G.m = null; G.sel = null; await loadMis(); misList(); }
    }
    else if (a === 'mreset') { if (confirm('Zerar o status de todas as cenas e desmarcar todas as ações?')) { d.cenas.forEach(s => { s.st = 'pendente'; s.acoes.forEach(o => o.ok = false); }); saveM(); drawStage(); drawListM(); drawEd(); } }
    else if (a === 'vista') { G.vista = x; G.add = null; drawStage(); }
    else if (a === 'mfile') $g('#g-file').click();
    else if (a === 'mrmmapa') { if (confirm('Remover a imagem do mapa? Os pontos continuam.')) { G.m.mapa = null; await api('PATCH', 'missoes', 'id=eq.' + G.m.id, { mapa: null }); drawStage(); } }
    else if (a === 'mpin') { if (G.add && !x) G.add = null; else { G.add = { cena: x || null }; G.vista = 'mapa'; } drawStage(); if (G.add) $g('#g-mapa')?.scrollIntoView({ block: 'center' }); }
    else if (a === 'mcena') novaCena();
    else if (a === 'mauto') autoLayout();
    else if (a === 'sel') { selecionar(x, y); }
    else if (a === 'liga') { const s = d.cenas.find(o => o.id === x), i = s.prox.indexOf(y); i < 0 ? s.prox.push(y) : s.prox.splice(i, 1); b.classList.toggle('on', i < 0); b.setAttribute('aria-pressed', String(i < 0)); saveM(); redraw(); }
    else if (a === 'cmove') { const i = d.cenas.findIndex(o => o.id === x), j = i + +y; if (j < 0 || j >= d.cenas.length) return; [d.cenas[i], d.cenas[j]] = [d.cenas[j], d.cenas[i]]; saveM(); drawStage(); drawListM(); drawEd(); }
    else if (a === 'cdelc') {
      if (!confirm('Excluir esta cena?')) return; d.cenas = d.cenas.filter(o => o.id !== x); d.cenas.forEach(o => o.prox = o.prox.filter(i => i !== x)); d.pontos.forEach(p => { if (p.cena === x) p.cena = null; });
      G.sel = d.cenas[0] ? { t: 'c', id: d.cenas[0].id } : null; saveM(); drawStage(); drawListM(); drawEd();
    }
    else if (a === 'aadd') {
      const s = d.cenas.find(o => o.id === G.sel?.id), inp = $g('#g-na'), t = inp.value.trim(); if (!s) return; if (!t) { inp.focus(); return; }
      s.acoes.push({ id: uid('a'), t, ok: false }); saveM(); drawEd(); drawStage(); $g('#g-na').focus();
    }
    else if (a === 'amove') {
      const s = d.cenas.find(o => o.id === x), i = s.acoes.findIndex(o => o.id === y), j = i + +w; if (j < 0 || j >= s.acoes.length) return;
      [s.acoes[i], s.acoes[j]] = [s.acoes[j], s.acoes[i]]; saveM(); drawEd();
    }
    else if (a === 'adel') { const s = d.cenas.find(o => o.id === x); s.acoes = s.acoes.filter(o => o.id !== y); saveM(); drawEd(); drawStage(); }
    else if (a === 'pdelp') { if (confirm('Excluir este ponto?')) { d.pontos = d.pontos.filter(o => o.id !== x); G.sel = null; saveM(); drawStage(); drawListM(); drawEd(); } }
  } catch (err) { alert(err.message); }
});
