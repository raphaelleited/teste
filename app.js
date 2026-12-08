const $ = s => document.querySelector(s), app = $('#app'), root = document.documentElement;
const C = window.CONFIG || {};
const BASE = (C.url || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n >= 0 ? '+' + n : '' + n;
const gen = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');
const LOGO = $('.brand svg').outerHTML;

/* ---------- Ícones vetoriais ---------- */
const IC = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  out: '<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>', in: '<path d="M14 5h5v14h-5M10 8l4 4-4 4M14 12H5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  chev: '<path d="M6 9l6 6 6-6"/>'
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const btn = (a, i, t, c = '', l = '') => `<button class="${c}" data-a="${a}"${l ? ` aria-label="${l}"` : ''}>${ico(i)}${t ? `<span>${t}</span>` : ''}</button>`;

/* ---------- Conta e dados (Supabase Auth + REST) ---------- */
let SES = JSON.parse(localStorage.ses || 'null'), ME = null;
const saveSes = s => { SES = s; s ? localStorage.ses = JSON.stringify(s) : localStorage.removeItem('ses'); };
const ERR = [[/Invalid login/i, 'E-mail ou senha incorretos.'], [/already (been )?registered/i, 'Este e-mail já tem conta.'], [/at least 6|weak/i, 'A senha precisa ter ao menos 6 caracteres.'], [/not confirmed/i, 'Confirme o e-mail enviado antes de entrar.'], [/rate limit/i, 'Muitas tentativas. Aguarde um pouco.'], [/Mesa não encontrada/i, 'Campanha não encontrada. Confira o código.'], [/valid email|invalid format/i, 'E-mail inválido.']];
const pt = m => (ERR.find(([r]) => r.test(m)) || [0, m])[1];
async function auth(path, body) {
  const r = await fetch(`${BASE}/auth/v1/${path}`, { method: 'POST', headers: { apikey: C.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(pt(j.msg || j.error_description || j.message || 'Erro ' + r.status));
  return j;
}
const norm = j => ({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (j.expires_in || 3600), user: { id: j.user.id, email: j.user.email, nome: j.user.user_metadata?.nome } });
async function token() {
  if (!SES) throw new Error('Sessão expirada. Entre novamente.');
  if (SES.expires_at - 60 < Date.now() / 1000) saveSes(norm(await auth('token?grant_type=refresh_token', { refresh_token: SES.refresh_token })));
  return SES.access_token;
}
async function api(m, t, q, b, merge) {
  const r = await fetch(`${BASE}/rest/v1/${t}${q ? '?' + q : ''}`, {
    method: m, body: b ? JSON.stringify(b) : undefined,
    headers: { apikey: C.key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'application/json', Prefer: 'return=representation' + (merge ? ',resolution=merge-duplicates' : '') }
  });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(pt(e.message || 'Erro ' + r.status)); }
  return m === 'DELETE' ? [] : r.json();
}

/* ---------- Estado ---------- */
let M, S, MOD, PER, MESAS = [], NOMES = {}, CH = [], chars = [], LIVRES = [], cur, view = 'login', from = 'camp';
let mtab = 'principal', tab = 'itens', sub = 'passiva', timer, sv, lastEdit = 0, pickOpen = false, newOpen = false, np = {}, draft, cnome = '', editId = null;
let PEND = (new URLSearchParams(location.search).get('m') || '').toUpperCase();
const stop = () => clearInterval(timer);
const VIS = { oculta: 'Oculta', visivel: 'Visível', editavel: 'Editável' };
const LS = () => S.listas || [LI];
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];
const DI = [['aparencia', 'Aparência'], ['historico', 'Histórico'], ['notas', 'Anotações']];
const fotoOk = u => typeof u === 'string' && !!BASE && u.startsWith(BASE + '/storage/v1/object/public/avatares/');
const avSrc = d => fotoOk(d?.foto) ? d.foto : d?.avatar ? `img/tokens/${d.avatar}.png` : '';
const avImg = d => { const s = avSrc(d); return s ? `<img${fotoOk(d.foto) ? ' class="foto"' : ''} src="${esc(s)}" alt="">` : ''; };
const HB = '<svg class="hb" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-label="Penalidade de carga" role="img"><path d="M6.5 6v12M17.5 6v12M3 9v6M21 9v6M6.5 12h11"/></svg>';
const pickHTML = d => `<div class="picker">${S.pk === 'op2' ? AV.map(([k, n]) => `<button class="${d.avatar == k && !d.foto ? 'on' : ''}" data-a="av:${k}"><img src="img/tokens/${k}.png" alt=""><small>${n}</small></button>`).join('') : ''}<button data-a="fotoup">${ico('plus')}<span>Enviar minha foto</span></button>${d.avatar || d.foto ? `<button data-a="av:">${ico('x')}<span>Sem imagem</span></button>` : ''}<input type="file" id="ch-file" accept="image/jpeg,image/png,image/webp" hidden></div>`;
const AV = [['cavan', 'Cavan'], ['malik', 'Malik'], ['muirenn', 'Muirenn'], ['rhiona', 'Rhiona'], ['rowan', 'Rowan'], ['sira', 'Sira']];
const compile = () => { if (S.mod) { MOD = new Function('v', 'return ' + S.mod); PER = new Function('n', 't', 'm', 'return ' + S.pericia); } };
const useSys = s => { S = s; compile(); };
const sisKey = m => typeof m.sistema === 'string' ? m.sistema : 'custom';
const memo = new Map();
const sysOfMesa = m => { if (typeof m.sistema === 'string') return SYSTEMS[m.sistema]; const k = JSON.stringify(m.sistema); if (!memo.has(k)) memo.set(k, buildCustom(m.sistema)); return memo.get(k); };
const mesaDe = c => c.mesa_id ? MESAS.find(m => m.id === c.mesa_id) : null;
const sysOf = c => c.sistema === 'custom' ? (mesaDe(c) ? sysOfMesa(mesaDe(c)) : buildCustom({ atributos: [], recursos: [], pericias: [] })) : SYSTEMS[c.sistema];
const souGM = c => { const m = mesaDe(c); return !!m && m.owner === ME.id; };
const canCfg = c => c.owner === ME.id || souGM(c);
const canEdit = c => canCfg(c) || (!!c.mesa_id && c.data.vis === 'editavel');
const getp = p => p.split('.').reduce((o, k) => o?.[k], cur.data) ?? '';
const sel = (p, v, o, n) => `<select data-p="${p}"${n ? ' data-n="1"' : ''}>${o.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}"${a == v ? ' selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`;
const blank = () => ({
  nivel: 1, avatar: '', atributos: Object.fromEntries(S.atributos.map(a => [a.k, S.base ?? 10])),
  campos: { ...Object.fromEntries((S.campos || []).filter(c => c.v !== undefined).map(c => [c.k, c.v])), ...S.init },
  recursos: JSON.parse(JSON.stringify(S.recursos)), pericias: {}, habs: [], info: {},
  ...Object.fromEntries(LS().map(l => [l.k, []]))
});
function applyCls() {
  const c = S?.cores && cur ? String(cur.data.campos?.classe || '').toLowerCase() : '';
  root.dataset.cls = ['executor', 'vigilante', 'analista'].includes(c) ? c : '';
}
const reset = () => { stop(); root.dataset.cls = ''; app.classList.remove('ro'); };

/* ---------- Formas dos dados e cubinhos ---------- */
const SH = { d4: '50,6 96,90 4,90', d6: '10,10 90,10 90,90 10,90', d8: '50,2 98,50 50,98 2,50', d10: '50,10 98,30 98,70 50,90 2,70 2,30', d12: '50,4 96,38 78,92 22,92 4,38', d20: '26,6 74,6 98,50 74,94 26,94 2,50' };
const shape = (d, s = 64) => `<svg class="sh" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${SH[d] || SH.d6}"/><text x="50" y="${d == 'd4' ? 68 : 52}" text-anchor="middle" dominant-baseline="central" font-size="${d.length > 2 ? 34 : 42}">${d.slice(1)}</text></svg>`;
const pct = r => Math.max(0, Math.min(100, r && r.m ? r.v / r.m * 100 : 0));
const cubes = (r, i, ro) => {
  const n = Math.min(+r.m || 0, ro ? 120 : 400);
  return `<div class="cubes${ro ? ' xs' : n > 40 ? ' sm' : ''}">${Array.from({ length: n }, (_, k) => `<i class="${k < r.v ? 'on' : ''}"${ro ? '' : ` data-a="cube:${i}:${k}" title="${k + 1}"`}></i>`).join('')}</div>`;
};

/* ---------- Tema e cabeçalho ---------- */
const thSel = $('#th');
thSel.value = localStorage.theme || 'escuro';
root.dataset.theme = thSel.value;
thSel.onchange = () => { localStorage.theme = thSel.value; root.dataset.theme = thSel.value; };
function setNav(t) {
  document.querySelector('main')?.classList.remove('wide');
  $('#nav').hidden = !ME; $('#usr').hidden = !ME; $('.brand').classList.toggle('on', !!ME); closePop();
  document.querySelectorAll('#nav [data-a^=nav],#pop [data-a^=nav]').forEach(b => b.classList.toggle('on', b.dataset.a === 'nav:' + t));
  if (ME) $('#usr').innerHTML = `<button class="usrb" data-a="pf:open:me" aria-label="Meu perfil" title="Meu perfil">${avHTML(ME.id, 'avs')}<span>${esc(NOMES[ME.id] || '')}</span></button>${btn('sair', 'out', 'Sair', '', 'Sair da conta')}`;
}

/* ---------- Entrada ---------- */
function showLogin(modo = 'entrar', msg = '') {
  reset(); view = 'login'; ME = null; setNav('');
  const novo = modo === 'criar';
  app.innerHTML = `<div class="vazio"><div class="logo-g">${LOGO}</div><h2>O Limiar</h2><p class="mut">${novo ? 'Crie sua conta para guardar seus personagens.' : 'Entre para ver suas campanhas e personagens.'}</p>
  <div class="card" style="width:min(380px,100%);text-align:left">${novo ? '<input id="ln" placeholder="Seu nome" autocomplete="nickname">' : ''}
  <input id="le" type="email" placeholder="E-mail" autocomplete="email"><input id="ls" type="password" placeholder="Senha (mínimo 6 caracteres)" autocomplete="${novo ? 'new-password' : 'current-password'}">
  ${msg ? `<p class="mut">${esc(msg)}</p>` : ''}${btn(novo ? 'conta' : 'login', novo ? 'plus' : 'in', novo ? 'Criar conta' : 'Entrar', 'pri')}
  <p class="mut" style="margin:14px 0 0">${novo ? 'Já tem conta?' : 'Ainda não tem conta?'} <a href="#" data-a="modo:${novo ? 'entrar' : 'criar'}">${novo ? 'Entrar' : 'Criar conta'}</a></p></div></div>`;
}
async function perfil() {
  ME = SES.user; await loadPerfis();
  if (!NOMES[ME.id]) { const nome = ME.nome || ME.email.split('@')[0]; await api('POST', 'perfis', '', { id: ME.id, nome }, true); NOMES[ME.id] = nome; }
}
async function loadPerfis() {
  NOMES = Object.fromEntries((await api('GET', 'perfis', 'select=*')).map(p => [p.id, p.nome]));
  try { PX = Object.fromEntries((await api('GET', 'perfis_ext', 'select=id,avatar_url,cor')).map(p => [p.id, p])); } catch (e) { PX = {}; }
}
async function iniciar(j) { saveSes(norm(j)); await perfil(); await showCamp(); }

/* ---------- Campanhas ---------- */
async function loadMesas() { MESAS = await api('GET', 'mesas', 'order=created_at.desc'); }
const emb = k => { const m = META[k]; return `<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${m.icon}</svg>`; };
const logoHTML = m => m.modo === 'mask' ? `<span class="lg mask" style="--m:url(${m.logo})" role="img" aria-label="${esc(m.nome)}"></span>` : `<img class="lg ${m.modo}" src="${m.logo}" alt="${esc(m.nome)}">`;
const X_SVG = '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M14 14l36 36M50 14L14 50"/></svg>';
function aviso(titulo, texto) {
  document.querySelector('.md')?.remove();
  const d = document.createElement('div'); d.className = 'md';
  d.innerHTML = `<div class="mb" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt">${esc(titulo)}</h2><p class="mut">${esc(texto)}</p>${btn('mclose', 'x', 'Fechar', 'pri')}</div>`;
  document.body.appendChild(d); d.querySelector('button').focus();
}
const closePop = () => { const p = $('#pop'); if (p) p.hidden = true; $('.brand')?.setAttribute('aria-expanded', 'false'); };
const mcard = m => `<div class="card pc" data-a="mesa:${m.id}"><div class="emb">${emb(sisKey(m))}</div><div><b>${esc(m.nome)}</b><br><small>${esc(sysOfMesa(m).nome)}</small><br><small>Código ${m.code}</small></div></div>`;
async function showCamp() {
  reset(); view = 'camp'; M = cur = null; setNav('camp');
  await loadMesas();
  const meus = MESAS.filter(m => m.owner === ME.id), part = MESAS.filter(m => m.owner !== ME.id);
  const entrar = `<div class="join"><input id="mc" placeholder="Código da campanha" aria-label="Código da campanha" value="${esc(PEND)}">${btn('entrar', 'in', 'Entrar')}</div>`;
  if (!MESAS.length) app.innerHTML = `<div class="vazio"><h2>Nenhuma campanha ainda</h2><p class="mut">Crie a sua primeira ou entre numa com o código do mestre.</p>${btn('criar', 'plus', 'Criar campanha', 'pri big')}<p class="mut" style="margin:26px 0 6px">ou</p>${entrar}</div>`;
  else {
    const sec = (t, l, v) => `<h3 style="margin:26px 0 10px">${t}</h3>${l.length ? `<div class="cards">${l.map(mcard).join('')}</div>` : `<p class="mut">${v}</p>`}`;
    app.innerHTML = `<div class="bar"><h2>Campanhas</h2><span style="flex:1"></span>${entrar}${btn('criar', 'plus', 'Criar campanha', 'pri')}</div>${sec('Mestrando', meus, 'Você não mestra nenhuma campanha.')}${sec('Participando', part, 'Você não participa de nenhuma campanha.')}`;
  }
  if (PEND) { const c = PEND; PEND = ''; history.replaceState(null, '', location.pathname); await entrarCodigo(c); }
}
async function entrarCodigo(c) { await abrirMesa(await api('POST', 'rpc/entrar_mesa', '', { codigo: c.trim() })); }
function showCriar() {
  reset(); view = 'criar'; setNav('camp');
  app.innerHTML = `<div class="bar">${btn('camp', 'back', 'Voltar')}<h2>Nova campanha</h2></div>
  <input id="cn" placeholder="Nome da campanha" aria-label="Nome da campanha" value="${esc(cnome)}" style="max-width:420px">
  <h3 style="margin:18px 0 12px">Escolha o sistema</h3><div class="syscards">${Object.keys(META).map(k => { const m = META[k]; return `<button class="sc${m.bloq ? ' bloq' : ''}" data-a="${m.bloq ? 'dev' : 'sis'}:${k}" style="--ft:${m.font}"><div class="sc-i">${m.logo ? logoHTML(m) : emb(k)}${m.bloq ? `<span class="xx">${X_SVG}</span>` : ''}</div><div class="sc-t">${m.nome}</div><p>${m.desc}</p></button>`; }).join('')}</div>`;
}
async function criarMesa(sistema, nome) { await abrirMesa((await api('POST', 'mesas', '', { code: gen(), nome: nome || 'Nova campanha', sistema }))[0]); }

/* ---------- Editor do sistema personalizado ---------- */
const D0 = () => ({ nome: 'Meu sistema', tipo: 'num', mod: 'dnd', treino: 2, atributos: ['Força', 'Destreza', 'Mente'], recursos: [{ n: 'Vida', v: 10, max: true }], pericias: [{ n: 'Combate', a: 'Força' }, { n: 'Furtividade', a: 'Destreza' }] });
const skRows = () => draft.pericias.map((p, i) => `<div class="row"><input data-d="pericias.${i}.n" value="${esc(p.n)}" placeholder="Nome da perícia" aria-label="Perícia"><select data-d="pericias.${i}.a" aria-label="Atributo da perícia" style="width:auto">${draft.atributos.map(a => `<option${a === p.a ? ' selected' : ''}>${esc(a)}</option>`).join('')}</select>${btn('edel:pericias:' + i, 'x', '', 'ico', 'Remover perícia')}</div>`).join('');
function showCustom() {
  reset(); view = 'custom'; setNav('camp'); const d = draft, o = (v, t, s) => `<option value="${v}"${s === v ? ' selected' : ''}>${t}</option>`;
  app.innerHTML = `<div class="bar">${btn(editId ? 'mesaback' : 'criarback', 'back', 'Voltar')}<h2>Sistema personalizado</h2><span style="flex:1"></span>${btn('edsalvar', editId ? 'edit' : 'plus', editId ? 'Salvar sistema' : 'Criar campanha', 'pri')}</div>
  <div class="card"><h3>Geral</h3><div class="fg"><label class="fl"><small>Nome do sistema</small><input data-d="nome" value="${esc(d.nome)}"></label>
  <label class="fl"><small>Valor dos atributos</small><select data-d="tipo">${o('num', 'Número', d.tipo)}${o('dado', 'Dado (d4 a d20)', d.tipo)}</select></label>
  ${d.tipo == 'num' ? `<label class="fl"><small>Modificador</small><select data-d="mod">${o('v', 'Usar o valor direto', d.mod)}${o('dnd', 'Estilo D&amp;D: (valor − 10) ÷ 2', d.mod)}</select></label><label class="fl"><small>Bônus de perícia treinada</small><input type="number" data-d="treino" value="${d.treino}"></label>` : ''}</div></div>
  <div class="card"><h3>Atributos</h3>${d.atributos.map((a, i) => `<div class="row"><input data-d="atributos.${i}" value="${esc(a)}" placeholder="Nome do atributo" aria-label="Atributo">${btn('edel:atributos:' + i, 'x', '', 'ico', 'Remover atributo')}</div>`).join('')}${d.atributos.length < 12 ? btn('eadd:atributos', 'plus', 'Adicionar atributo') : ''}</div>
  <div class="card"><h3>Recursos</h3>${d.recursos.map((r, i) => `<div class="row"><input data-d="recursos.${i}.n" value="${esc(r.n)}" placeholder="Nome do recurso (vida, mana...)" aria-label="Recurso"><input type="number" class="sm" data-d="recursos.${i}.v" value="${r.v}" title="Valor inicial" aria-label="Valor inicial"><label class="chk"><input type="checkbox" data-d="recursos.${i}.max" ${r.max ? 'checked' : ''}>com máximo</label>${btn('edel:recursos:' + i, 'x', '', 'ico', 'Remover recurso')}</div>`).join('')}${btn('eadd:recursos', 'plus', 'Adicionar recurso')}</div>
  <div class="card"><h3>Perícias</h3><div id="sk-list">${skRows()}</div>${btn('eadd:pericias', 'plus', 'Adicionar perícia')}</div>`;
}
function setd(p, v) { const k = p.split('.'); let o = draft; for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = v; }
function validar(d) {
  d.atributos = d.atributos.map(a => a.trim()); d.pericias.forEach(p => p.a = (p.a || '').trim());
  if (!d.nome.trim()) return 'Dê um nome ao sistema.';
  if (!d.atributos.length || d.atributos.some(a => !a)) return 'Todos os atributos precisam de nome, e deve haver ao menos um.';
  if (new Set(d.atributos).size !== d.atributos.length) return 'Dois atributos têm o mesmo nome.';
  if ([...d.atributos, ...d.pericias.map(p => p.n), ...d.recursos.map(r => r.n)].some(x => x.includes('.'))) return 'Os nomes não podem conter ponto.';
  if (d.pericias.some(p => !p.n.trim() || !d.atributos.includes(p.a))) return 'Toda perícia precisa de nome e de um atributo válido.';
  if (d.recursos.some(r => !r.n.trim())) return 'Todo recurso precisa de nome.';
}

/* ---------- Campanha aberta ---------- */
async function loadChars() { chars = await api('GET', 'personagens', 'mesa_id=eq.' + M.id + '&order=created_at.asc'); }
async function abrirMesa(m) {
  if (typeof G !== 'undefined') { await G.flush(); if (!M || M.id !== m.id) { mtab = 'principal'; G.reset(); } }
  await loadMesas(); M = MESAS.find(x => x.id === m.id) || m; useSys(sysOfMesa(M)); newOpen = false; setNav('camp');
  history.replaceState(null, '', '?m=' + M.code);
  await loadPerfis(); await loadChars(); drawMesa();
  stop(); timer = setInterval(async () => { try { await loadChars(); if (view === 'mesa') { if (mtab === 'principal') drawMesa(); else if (mtab === 'jogadores') G.show('jogadores'); else G.tick(); } else if (view === 'sheet' && from === 'mesa') syncCur(); } catch (e) {} }, 4000);
}
function card(c, ctx) {
  const d = c.data, s = sysOf(c), m = mesaDe(c);
  const sb = [d.campos?.classe, s.centro ? `NEX ${d.campos?.nex ?? ''}%` : `Nível ${d.nivel}`].filter(Boolean).join(' · ');
  const tag = ctx === 'mesa' ? [c.owner !== ME.id ? NOMES[c.owner] : null, d.porMestre ? 'Mestre' : null, VIS[d.vis || 'oculta']] : [META[c.sistema]?.nome, c.mesa_id ? 'Em ' + (m?.nome || 'campanha') : 'Sem campanha'];
  return `<div class="card pc" data-a="ver:${c.id}">${avSrc(d) ? avImg(d) : '<div class="ph"></div>'}<div><b>${esc(c.nome)}</b><br><small>${esc(sb)}</small><br><small>${esc(tag.filter(Boolean).join(' · '))}</small>
  ${(d.recursos || []).filter(r => 'm' in r).slice(0, 3).map(r => `<div style="margin-top:6px"><small>${esc(r.n)} <b>${r.v} | ${r.m}</b></small>${cubes(r, 0, true)}</div>`).join('')}</div></div>`;
}
function drawMesa() {
  root.dataset.cls = ''; app.classList.remove('ro'); view = 'mesa'; useSys(sysOfMesa(M));
  const gm = M.owner === ME.id, own = chars.filter(c => c.owner === ME.id), oth = chars.filter(c => c.owner !== ME.id);
  const MT = [['principal', 'Principal'], ['jogadores', 'Jogadores'], ...(gm ? [['combate', 'Combate'], ['missoes', 'Missões']] : [])];
  if (!MT.some(t => t[0] === mtab)) mtab = 'principal';
  const sec = (t, l) => l.length ? `<h3 style="margin:22px 0 10px">${t}</h3><div class="cards">${l.map(c => card(c, 'mesa')).join('')}</div>` : '';
  const novo = `<div class="card"><h3>Novo personagem</h3><div class="picker" style="border:0;padding:0;margin:0"><button data-a="nova:">${ico('plus')}<span>Em branco</span></button>${(S.prontos || []).map(p => `<button data-a="nova:${p.id}"><img src="img/tokens/${p.avatar}.png" alt=""><span>${esc(p.nome)}</span><small>${esc(p.classe)}</small></button>`).join('')}</div>
  ${LIVRES.length ? `<h3 style="margin:18px 0 10px">Da minha conta</h3><div class="picker" style="border:0;padding:0;margin:0">${LIVRES.map(c => `<button data-a="vinc:${c.id}">${c.data.avatar ? `<img src="img/tokens/${esc(c.data.avatar)}.png" alt="">` : ico('user')}<span>${esc(c.nome)}</span></button>`).join('')}</div>` : ''}</div>`;
  app.innerHTML = `<div class="bar">${btn('camp', 'back', 'Campanhas')}<h2>${esc(M.nome)}</h2><small>${esc(S.nome)}</small>
  <button class="pill" data-a="copiar" title="Copiar link de convite">${ico('copy')}<span>Código ${M.code}</span></button>
  <span style="flex:1"></span>${gm && S.custom && !chars.length ? btn('editsys', 'edit', 'Editar sistema') : ''}${gm ? btn('delmesa', 'trash', 'Excluir campanha', 'danger') : ''}${mtab === 'principal' ? btn('novo', 'plus', 'Novo personagem', 'pri') : ''}</div>
  <div class="tabs mt">${MT.map(([k, n]) => `<button class="${k === mtab ? 'on' : ''}" data-a="mtab:${k}">${n}</button>`).join('')}</div>
  ${mtab === 'principal' ? `${newOpen ? novo : ''}
  ${sec(gm ? 'Fichas do mestre' : 'Minhas fichas', own)}${sec(gm ? 'Fichas dos jogadores' : 'Outras fichas da campanha', oth)}${chars.length ? '' : '<p class="mut">Nenhum personagem ainda. Crie o primeiro com o botão acima.</p>'}` : '<div id="gz" class="gz"></div>'}`;
  document.querySelector('main').classList.remove('wide');
  if (mtab !== 'principal') G.show(mtab);
}
async function novoPersonagem(pid, key, mesa) {
  useSys(mesa ? sysOfMesa(mesa) : SYSTEMS[key]);
  const pr = pid && S.prontos.find(p => p.id === pid), data = pr ? JSON.parse(JSON.stringify(pr.data)) : blank(), gm = !!mesa && mesa.owner === ME.id;
  data.vis = gm ? 'visivel' : 'oculta'; if (gm) data.porMestre = true; newOpen = false;
  const r = await api('POST', 'personagens', '', { mesa_id: mesa ? mesa.id : null, sistema: mesa ? sisKey(mesa) : key, nome: pr ? pr.nome : 'Novo personagem', data });
  if (mesa) { await loadChars(); abrir(chars.find(c => c.id === r[0].id), 'mesa'); } else { CH.unshift(r[0]); abrir(r[0], 'pers'); }
}

/* ---------- Personagens da conta ---------- */
async function showPers() {
  reset(); view = 'pers'; cur = null; setNav('pers');
  await loadMesas(); CH = await api('GET', 'personagens', 'owner=eq.' + ME.id + '&order=created_at.desc');
  const sis = ['op1', 't20', 'op2'];
  const painel = newOpen ? `<div class="card"><h3>Novo personagem</h3><div class="chips" style="margin-bottom:14px">${sis.map(k => `<button class="${np.s === k ? 'on' : ''}" data-a="npsis:${k}">${META[k].nome}</button>`).join('')}</div>
  ${np.s ? `<div class="picker" style="border:0;padding:0;margin:0"><button data-a="npnovo:">${ico('plus')}<span>Em branco</span></button>${(SYSTEMS[np.s].prontos || []).map(p => `<button data-a="npnovo:${p.id}"><img src="img/tokens/${p.avatar}.png" alt=""><span>${esc(p.nome)}</span><small>${esc(p.classe)}</small></button>`).join('')}</div>` : '<p class="mut" style="margin:0">Escolha o sistema. Personagens de campanhas personalizadas são criados dentro da própria campanha.</p>'}</div>` : '';
  app.innerHTML = `<div class="bar"><h2>Personagens</h2><span style="flex:1"></span>${btn('npabrir', 'plus', 'Novo personagem', 'pri')}</div>${painel}
  ${CH.length ? `<div class="cards">${CH.map(c => card(c, 'pers')).join('')}</div>` : `<div class="vazio" style="min-height:40vh"><p class="mut">Você ainda não tem personagens salvos na conta.</p></div>`}`;
}

/* ---------- Ficha ---------- */
function fields(g, h) {
  return (S.campos || []).filter(c => c.g == g && !!c.h == !!h).map(c => {
    const v = getp('campos.' + c.k);
    return `<label class="fl"><small>${esc(c.n)}</small>${c.o ? sel('campos.' + c.k, v, [['', '—'], ...c.o]) : `<input data-p="campos.${c.k}"${c.t ? ` type="${c.t}"` : ''}${c.l ? ` list="l_${c.k}"` : ''} value="${esc(v)}">${c.l ? `<datalist id="l_${c.k}">${c.l.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}`}</label>`;
  }).join('');
}
function head() {
  const d = cur.data, nv = S.centro ? '' : `<label class="fl"><small>Nível</small><input type="number" data-p="nivel" value="${d.nivel}"></label>`;
  const vis = cur.mesa_id ? `<label class="fl"><small>Visibilidade</small>${sel('vis', d.vis || 'oculta', [['oculta', 'Oculta'], ['visivel', 'Somente leitura'], ['editavel', 'Editável']])}</label>` : '';
  return `<div class="card"><div class="head"><button class="av${d.avatar ? '' : ' empty'}" data-a="pick" aria-label="Escolher imagem do personagem">${avSrc(d) ? avImg(d) : ico('user')}</button>
  <div class="hm"><textarea class="name" rows="1" data-nl="1" data-p="@nome" aria-label="Nome do personagem" placeholder="Nome do personagem">\n${esc(cur.nome)}</textarea><div class="meta">${fields(undefined, 1)}${nv}${vis}</div></div></div>
  ${pickOpen ? pickHTML(d) : ''}</div>`;
}
function dattrs() {
  const d = cur.data;
  return `<div class="card"><h3>Atributos</h3>${S.atributos.map(a => { const v = d.atributos[a.k]; return `<div class="da"><div class="dg" data-die="${a.k}"><img src="img/${v}.png" alt="">${shape(v)}<select data-p="atributos.${a.k}" aria-label="Dado de ${esc(a.k)}">${DICE.map(x => `<option${x == v ? ' selected' : ''}>${x}</option>`).join('')}</select></div><span class="an">${esc(a.k)}</span></div>`; }).join('')}</div>`;
}
/* posições (% da imagem 960x968) do campo de cada atributo dentro dos hexágonos da arte de OP */
const ARTE = { AGI: [49.6, 16.5], FOR: [18.5, 36.9], INT: [80.8, 36.9], PRE: [27.5, 74.9], VIG: [71.8, 74.9], centro: [49.7, 62] };
function wheelArte() {
  const d = cur.data, A = S.atributos, cp = S.centro?.p || 'nivel';
  return `<div class="card"><h3>Atributos</h3><div class="wheel arte"><div class="wa" aria-hidden="true"></div>${A.map(a => { const p = ARTE[a.k] || [50, 50]; return `<div class="ai" style="left:${p[0]}%;top:${p[1]}%"><input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}" aria-label="${esc(a.k)}"></div>`; }).join('')}<div class="ai ac" style="left:${ARTE.centro[0]}%;top:${ARTE.centro[1]}%"><small>${esc(S.centro?.n || 'Nível')}</small><input type="number" data-p="${cp}" value="${getp(cp)}" aria-label="${esc(S.centro?.n || 'Nível')}"></div></div></div>`;
}
function wheel() {
  if (S.arte) return wheelArte();
  const d = cur.data, A = S.atributos, n = A.length, cp = S.centro?.p || 'nivel';
  const P = A.map((a, i) => { const g = i / n * 2 * Math.PI - Math.PI / 2; return [50 + 37 * Math.cos(g), 50 + 37 * Math.sin(g)]; });
  return `<div class="card"><h3>Atributos</h3><div class="wheel"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${P.map(p => p.join(',')).join(' ')}"/></svg>${A.map((a, i) => `<div class="at" style="left:${P[i][0]}%;top:${P[i][1]}%"><small>${esc(a.k)}</small><input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}" aria-label="${esc(a.k)}">${S.mod && S.showMod !== false ? `<b data-mod="${a.k}"></b>` : ''}</div>`).join('')}<div class="mid"><small>${esc(S.centro?.n || 'Nível')}</small><input type="number" data-p="${cp}" value="${getp(cp)}"></div></div></div>`;
}
function resources() {
  return `<div class="card"><h3>Recursos</h3>${cur.data.recursos.map((r, i) => `<div class="res"><div class="rh"><textarea class="rn" rows="1" data-nl="1" data-p="recursos.${i}.n" aria-label="Nome do recurso">\n${esc(r.n)}</textarea><span class="rv"><input type="number" data-p="recursos.${i}.v" value="${r.v}" aria-label="Valor atual">${'m' in r ? `<i class="sep">|</i>${r.auto ? `<b data-rm="${i}"></b><small>+</small><input class="adj" type="number" title="Ajuste manual do máximo" data-p="recursos.${i}.a" value="${r.a || 0}">` : `<input type="number" data-p="recursos.${i}.m" value="${r.m}" aria-label="Valor máximo">`}` : ''}</span><button class="ico" data-a="delrec:${i}" aria-label="Remover recurso">${ico('x')}</button></div>${'m' in r ? `<div data-cubes="${i}"></div>` : ''}</div>`).join('')}${btn('addrec', 'plus', 'Adicionar recurso')}</div>`;
}
function ident() {
  const f = fields(), dv = (S.der || []).map((x, i) => `<span class="chip">${esc(x.n)} <b data-der="${i}"></b></span>`).join('');
  return f || dv ? `<div class="card"><div class="fg">${f}</div><div class="chips">${dv}</div></div>` : '';
}
function pericias() {
  const d = cur.data;
  if (!S.pericias.length) return '<p class="mut">Este sistema não tem perícias.</p>';
  const th = S.pk == 'op1' ? '<th>Perícia</th><th>Treino</th><th>Outros</th><th>Teste</th>' : S.pk == 'op2' ? '<th>Perícia</th><th>Dado</th><th>Teste</th>' : '<th>Treino</th><th>Perícia</th><th>Bônus</th><th>Total</th>';
  const rows = S.pericias.map((s, i) => {
    const p = d.pericias[i] || {}, f = s.f || '', P = `pericias.${i}.`;
    const nm = `<span class="pnm">${esc(s.n)}${f.includes('t') ? '<sup class="mk">*</sup>' : ''}${f.includes('c') ? `<span class="mk">${HB}</span>` : ''} <small>${esc(s.a)}</small></span>${f.includes('e') ? `<input class="esp" data-p="${P}e" placeholder="especialização" value="${esc(p.e)}">` : ''}`;
    if (S.pk == 'op1') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 0, [[0, 'Destreinado'], [5, 'Treinado +5'], [10, 'Veterano +10'], [15, 'Expert +15']], 1).replace('<select', `<select class="tr" data-t="${+p.t || 0}"`)}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
    if (S.pk == 'op2') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 'd4', DICE)}</td><td><span class="tst" data-sk="${i}"></span></td></tr>`;
    return `<tr><td><input type="checkbox" data-p="${P}t" ${p.t ? 'checked' : ''}></td><td>${nm}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
  }).join('');
  return `<div class="tw"><table><tr>${th}</tr>${rows}</table></div>${S.pk == 'op1' ? `<p class="mut"><small>* Somente treinada. <span class="mk">${HB}</span> Penalidade de carga.</small></p>` : ''}`;
}
function listTab(l) {
  const d = cur.data;
  const cell = (c, i, it) => {
    const p = `${l.k}.${i}.${c.k}`, v = it[c.k] ?? c.v ?? '', st = `style="flex:1 1 ${c.w || 140}px"`;
    if (c.cub) return `<div class="rel" ${st}>${Array.from({ length: c.cub }, (_, k) => `<i class="${k < (+it[c.k] || 0) ? 'on' : ''}" data-a="rel:${l.k}:${i}:${k}" title="Nível ${k + 1}"></i>`).join('')}</div>`;
    return c.o ? `<div ${st}>${sel(p, v, c.o)}</div>` : c.t ? `<input ${st} data-p="${p}" type="${c.t}" placeholder="${esc(c.p)}" title="${esc(c.p)}" value="${esc(v)}">` : `<textarea ${st} rows="${c.a ? 2 : 1}" data-p="${p}" placeholder="${esc(c.p)}" title="${esc(c.p)}">\n${esc(v)}</textarea>`;
  };
  return `<div class="fg">${fields(l.k)}</div>` + (d[l.k] ??= []).map((it, i) => `<div class="row w">${l.cols.map(c => cell(c, i, it)).join('')}${btn(`del:${l.k}:${i}`, 'x', '', 'ico', 'Remover')}</div>`).join('') + btn(`add:${l.k}`, 'plus', 'Adicionar');
}
function habs() {
  const d = cur.data;
  return `<div class="tabs">${[['passiva', 'Passivas'], ['ativa', 'Ativas']].map(([t, n]) => `<button class="${sub === t ? 'on' : ''}" data-a="sub:${t}">${n}</button>`).join('')}</div>${d.habs.map((h, i) => h.tipo === sub ? `<div class="row col"><div class="row" style="margin:0"><textarea rows="1" data-p="habs.${i}.n" placeholder="Nome da habilidade">\n${esc(h.n)}</textarea>${btn(`del:habs:${i}`, 'x', '', 'ico', 'Remover')}</div><textarea data-p="habs.${i}.d" rows="3" placeholder="Descrição, custo, alcance…">\n${esc(h.d)}</textarea></div>` : '').join('')}${btn('add:habs', 'plus', 'Adicionar habilidade')}`;
}
const TABS = () => [LS()[0], { k: 'pericias', n: 'Perícias' }, { k: 'habs', n: 'Habilidades' }, ...LS().slice(1), { k: 'info', n: 'Informações' }];
function tabHTML() {
  if (tab === 'pericias') return pericias();
  if (tab === 'habs') return habs();
  if (tab === 'info') return (S.info || DI).map(([k, n]) => `<h3>${n}</h3><textarea rows="${k === 'notas' ? 8 : 4}" data-p="info.${k}">\n${esc(cur.data.info[k])}</textarea>`).join('');
  return listTab(LS().find(l => l.k === tab) || LS()[0]);
}
function vinculo() {
  if (cur.mesa_id) return btn('desv', 'link', 'Remover da campanha');
  const el = MESAS.filter(m => sisKey(m) === cur.sistema);
  return el.length ? `<select id="cs" aria-label="Campanha" style="width:auto;margin:0">${el.map(m => `<option value="${m.id}">${esc(m.nome)}</option>`).join('')}</select>${btn('vinc2', 'link', 'Adicionar à campanha', 'pri')}` : '';
}
function abrir(c, f) { document.querySelector('main').classList.remove('wide'); cur = c; from = f; view = 'sheet'; tab = 'itens'; pickOpen = false; useSys(sysOf(c)); if (S.pk === 'op1') { opSec = 'roda'; opOpen.clear(); opEdt.clear(); } sheet(); }
function sheet() {
  applyCls();
  document.querySelector('main').classList.toggle('wide', S.pk === 'op1');
  app.innerHTML = `<div class="bar">${btn('voltar', 'back', 'Voltar')}${cur.mesa_id ? `<span class="pill chip">${esc(mesaDe(cur)?.nome || 'Campanha')}</span>` : ''}${!canEdit(cur) ? '<span class="pill chip">Somente leitura</span>' : ''}<span style="flex:1"></span>${cur.owner === ME.id && cur.sistema !== 'custom' ? vinculo() : ''}${canCfg(cur) ? btn('excluir', 'trash', 'Excluir', 'danger') : ''}</div>${S.pk === 'op1' ? opBody() : `${head()}
  <div class="sheet" id="sheet"><div>${S.dado ? dattrs() : wheel()}${resources()}${ident()}</div>
  <div class="card"><div class="tabs">${TABS().map(t => `<button class="${tab === t.k ? 'on' : ''}" data-a="tab:${t.k}">${t.n}</button>`).join('')}</div>${tabHTML()}</div></div>`}`;
  calc(); perms(); if (S.pk === 'op1') opShow(); else growAll();
}
function perms() {
  const ro = !canEdit(cur);
  app.classList.toggle('ro', ro);
  if (ro) app.querySelectorAll('.sheet input,.sheet select,.sheet textarea,.opsheet input,.opsheet select,.opsheet textarea,.head input,.head select,.av').forEach(e => e.disabled = true);
  const v = app.querySelector('[data-p="vis"]'); if (v) v.disabled = !canCfg(cur);
}
function calc() {
  const d = cur.data; let ch = 0;
  if (S.mod) document.querySelectorAll('[data-mod]').forEach(e => e.textContent = fmt(MOD(d.atributos[e.dataset.mod])));
  document.querySelectorAll('[data-die]').forEach(e => { const v = d.atributos[e.dataset.die]; e.querySelector('img').src = `img/${v}.png`; e.querySelector('.sh').outerHTML = shape(v); });
  document.querySelectorAll('[data-sk]').forEach(e => {
    const s = S.pericias[e.dataset.sk], p = d.pericias[e.dataset.sk] || {}, A = d.atributos[s.a];
    if (S.pk == 'num') e.textContent = fmt(PER(d.nivel, p.t ? 1 : 0, MOD(A)) + (p.b || 0));
    else if (S.pk == 'op1') { const ef = opEfPer(s.n), b = (+p.t || 0) + (+p.b || 0) + ef; e.title = ef ? `Inclui +${ef} de habilidades` : ''; e.textContent = (A > 0 ? A : 2) + 'd20' + (b ? fmt(b) : '') + (A > 0 ? '' : ' (menor)'); }
    else e.innerHTML = `${shape(p.t || 'd4')}<span>+</span>${shape(A)}`;
  });
  d.recursos.forEach((r, i) => {
    if (!r.auto) return;
    const m = (S.auto(r.auto, d) ?? 0) + (+r.a || 0);
    if (m !== r.m) {
      if (r.v === r.m) r.v = m;
      r.m = m; ch = 1;
      const iv = document.querySelector(`[data-p="recursos.${i}.v"]`); if (iv && iv !== document.activeElement) iv.value = r.v;
    }
  });
  document.querySelectorAll('[data-rm]').forEach(e => e.textContent = d.recursos[e.dataset.rm].m);
  document.querySelectorAll('[data-der]').forEach(e => e.textContent = S.der[e.dataset.der].f(d));
  document.querySelectorAll('[data-cubes]').forEach(e => e.innerHTML = cubes(d.recursos[e.dataset.cubes], e.dataset.cubes));
  if (S.pk === 'op1') opCalc();
  if (ch) dirty();
}

/* ---------- Caixas de texto que crescem e quebram a linha ---------- */
const grow = t => { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; };
const growAll = () => app.querySelectorAll('.sheet textarea,.opsheet textarea,.head textarea').forEach(grow);
addEventListener('resize', growAll);
document.fonts?.ready.then(growAll);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.nl) { e.preventDefault(); e.target.blur(); } });

/* ---------- Edição e salvamento ---------- */
function setp(p, v) {
  if (p === '@nome') { cur.nome = v; return; }
  const k = p.split('.'); let o = cur.data;
  for (let i = 0; i < k.length - 1; i++) o = o[k[i]] ??= {};
  o[k[k.length - 1]] = v;
}
const dirty = () => { if (!cur || !canEdit(cur)) return; lastEdit = Date.now(); clearTimeout(sv); const c = cur; sv = setTimeout(() => save(c), 500); };
const save = (c = cur) => c && canEdit(c) && api('PATCH', 'personagens', 'id=eq.' + c.id, { nome: c.nome, data: c.data }).catch(e => alert('Erro ao salvar: ' + e.message));
function syncCur() {
  const n = chars.find(c => c.id === cur.id); if (!n) return;
  const typing = app.contains(document.activeElement) && document.activeElement.matches('input,textarea,select');
  if (typing || Date.now() - lastEdit < 4000) return;
  if (n.nome !== cur.nome || JSON.stringify(n.data) !== JSON.stringify(cur.data)) { cur = n; sheet(); }
}

app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.d) {
    const p = t.dataset.d, v = t.type === 'checkbox' ? t.checked : t.type === 'number' ? (+t.value || 0) : t.value;
    if (/^atributos\.\d+$/.test(p)) { const old = draft.atributos[+p.split('.')[1]]; draft.pericias.forEach(s => { if (s.a === old) s.a = v; }); }
    setd(p, v);
    if (p.startsWith('atributos.')) $('#sk-list').innerHTML = skRows();
    if (p === 'tipo' || p === 'mod') showCustom();
    return;
  }
  const p = t.dataset.p; if (!p || !cur) return;
  if (t.tagName === 'TEXTAREA') grow(t);
  setp(p, t.type === 'checkbox' ? +t.checked : (t.type === 'number' || t.dataset.n) ? (+t.value || 0) : t.value);
  if (p === 'campos.classe') applyCls();
  if (S.pk === 'op1' && opInput(p, t)) return;
  calc(); dirty();
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'ch-file') return;
  const f = e.target.files[0]; e.target.value = ''; if (!f || !cur) return;
  try {
    if (!/^image\//.test(f.type)) throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
    const blob = await cropper(f, 1, 400); if (!blob) return;
    const url = await sobe(blob, 'pers'), old = cur.data.foto;
    cur.data.foto = url; cur.data.avatar = ''; if (old) apagaFoto(old);
    pickOpen = false; dirty(); sheet();
  } catch (err) { alert(err.message); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.vazio .card, .join')) (e.target.closest('.vazio .card, .join, .vazio').querySelector('button.pri, button'))?.click(); });

const openSheet = id => abrir((view === 'mesa' ? chars : CH).find(c => c.id === id), view === 'mesa' ? 'mesa' : 'pers');
const mobile = () => matchMedia('(max-width:820px)').matches;
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]');
  if (!b) { if (!e.target.closest('#pop')) closePop(); return; }
  if (b.classList.contains('brand') && ME && mobile()) { const p = $('#pop'), abre = p.hidden; p.hidden = !abre; b.setAttribute('aria-expanded', String(abre)); return; }
  if (b.tagName === 'A') e.preventDefault();
  const [a, x, y, z] = b.dataset.a.split(':');
  closePop();
  if (cur && view === 'sheet' && !canEdit(cur) && ['add', 'del', 'addrec', 'delrec', 'cube', 'rel', 'av', 'pick', 'fotoup'].includes(a)) return;
  try {
    /* conta */
    if (a === 'login') await iniciar(await auth('token?grant_type=password', { email: $('#le').value.trim(), password: $('#ls').value }));
    else if (a === 'conta') {
      const nome = $('#ln').value.trim(); if (!nome) return alert('Informe seu nome.');
      const j = await auth('signup', { email: $('#le').value.trim(), password: $('#ls').value, data: { nome } });
      if (j.access_token) await iniciar(j); else showLogin('entrar', 'Conta criada. Confirme o e-mail enviado e depois entre.');
    }
    else if (a === 'modo') showLogin(x);
    else if (a === 'sair') { fetch(`${BASE}/auth/v1/logout`, { method: 'POST', headers: { apikey: C.key, Authorization: 'Bearer ' + SES?.access_token } }).catch(() => {}); saveSes(null); showLogin(); }
    else if (!ME) return;
    else if (a === 'dev') aviso('Em desenvolvimento', META[x].nome + ' ainda está em desenvolvimento e ficará disponível em breve. Por enquanto, crie campanhas de Ordem Paranormal II ou do sistema personalizado.');
    else if (a === 'mclose') document.querySelector('.md')?.remove();
    /* navegação */
    else if (a === 'nav') { if (typeof G !== 'undefined') await G.flush(); if (cur && view === 'sheet') { clearTimeout(sv); await save(); } newOpen = false; x === 'camp' ? await showCamp() : await showPers(); }
    else if (a === 'mtab') { if (typeof G !== 'undefined') await G.flush(); mtab = x; newOpen = false; drawMesa(); }
    else if (a === 'camp') { if (typeof G !== 'undefined') await G.flush(); await showCamp(); }
    else if (a === 'criar') { cnome = ''; showCriar(); }
    else if (a === 'criarback') showCriar();
    else if (a === 'mesa') await abrirMesa(MESAS.find(m => m.id === x));
    else if (a === 'entrar') await entrarCodigo($('#mc').value);
    else if (a === 'copiar') { await navigator.clipboard.writeText(location.origin + location.pathname + '?m=' + M.code); b.querySelector('span').textContent = 'Link copiado'; }
    /* criar campanha */
    else if (a === 'sis') {
      cnome = $('#cn').value.trim();
      if (META[x].bloq) return aviso('Em desenvolvimento', META[x].nome + ' ainda está em desenvolvimento.');
      if (x === 'custom') { draft = D0(); editId = null; showCustom(); } else await criarMesa(x, cnome);
    }
    else if (a === 'edsalvar') {
      const erro = validar(draft); if (erro) return alert(erro);
      if (editId) { await api('PATCH', 'mesas', 'id=eq.' + editId, { sistema: draft }); await abrirMesa(M); } else await criarMesa(draft, cnome);
    }
    else if (a === 'eadd') { draft[x].push(x === 'atributos' ? 'Atributo ' + (draft.atributos.length + 1) : x === 'recursos' ? { n: 'Recurso', v: 10, max: true } : { n: 'Perícia', a: draft.atributos[0] || '' }); showCustom(); }
    else if (a === 'edel') { const r = draft[x].splice(+y, 1)[0]; if (x === 'atributos') draft.pericias.forEach(s => { if (s.a === r) s.a = draft.atributos[0] || ''; }); showCustom(); }
    else if (a === 'editsys') { draft = JSON.parse(JSON.stringify(M.sistema)); editId = M.id; showCustom(); }
    else if (a === 'mesaback') { view = 'mesa'; await abrirMesa(M); }
    else if (a === 'delmesa') { if (confirm('Excluir esta campanha? Fichas de sistema personalizado serão apagadas; as demais voltam para a conta de cada jogador.')) { await api('DELETE', 'mesas', 'id=eq.' + M.id); history.replaceState(null, '', location.pathname); await showCamp(); } }
    /* personagens */
    else if (a === 'novo') { newOpen = !newOpen; if (newOpen) LIVRES = S.custom ? [] : await api('GET', 'personagens', `owner=eq.${ME.id}&mesa_id=is.null&sistema=eq.${sisKey(M)}`); drawMesa(); }
    else if (a === 'nova') await novoPersonagem(x, null, M);
    else if (a === 'vinc') { await api('PATCH', 'personagens', 'id=eq.' + x, { mesa_id: M.id }); newOpen = false; await loadChars(); drawMesa(); }
    else if (a === 'npabrir') { newOpen = !newOpen; np = {}; await showPers(); }
    else if (a === 'npsis') { np.s = x; await showPers(); }
    else if (a === 'npnovo') await novoPersonagem(x, np.s, null);
    else if (a === 'ver') openSheet(x);
    else if (a === 'voltar') { clearTimeout(sv); await save(); cur = null; if (from === 'mesa') { await loadChars(); drawMesa(); } else await showPers(); }
    else if (a === 'excluir') { if (confirm('Excluir este personagem?')) { await api('DELETE', 'personagens', 'id=eq.' + cur.id); cur = null; if (from === 'mesa') { await loadChars(); drawMesa(); } else await showPers(); } }
    else if (a === 'desv') { await api('PATCH', 'personagens', 'id=eq.' + cur.id, { mesa_id: null }); cur.mesa_id = null; sheet(); }
    else if (a === 'vinc2') { const id = $('#cs').value; await api('PATCH', 'personagens', 'id=eq.' + cur.id, { mesa_id: id }); cur.mesa_id = id; sheet(); }
    /* ficha */
    else if (a.startsWith('op')) await opAct(a, x, y, z);
    else if (a === 'tab') { tab = x; sheet(); }
    else if (a === 'sub') { sub = x; sheet(); }
    else if (a === 'pick') { pickOpen = !pickOpen; sheet(); }
    else if (a === 'fotoup') document.getElementById('ch-file')?.click();
    else if (a === 'av') { const old = cur.data.foto; cur.data.avatar = x; cur.data.foto = ''; if (old) apagaFoto(old); pickOpen = false; dirty(); sheet(); }
    else if (a === 'cube') { const r = cur.data.recursos[x], k = +y + 1; r.v = r.v === k ? k - 1 : k; document.querySelector(`[data-p="recursos.${x}.v"]`).value = r.v; calc(); dirty(); }
    else if (a === 'rel') { const it = cur.data[x][y], k = +z + 1; it.g = (+it.g || 0) === k ? k - 1 : k; dirty(); sheet(); }
    else if (a === 'add') {
      const l = LS().find(l => l.k === x);
      (cur.data[x] ??= []).push(l ? Object.fromEntries(l.cols.map(c => [c.k, c.v ?? (c.o ? c.o[0] : c.cub ? 0 : '')])) : { n: '', d: '', tipo: sub });
      dirty(); sheet();
    }
    else if (a === 'del') { cur.data[x].splice(+y, 1); if (S.pk === 'op1') { opOpen.clear(); opEdt.clear(); } dirty(); sheet(); }
    else if (a === 'addrec') { cur.data.recursos.push({ n: 'Recurso', v: 0, m: 0 }); dirty(); sheet(); }
    else if (a === 'delrec') { cur.data.recursos.splice(+x, 1); dirty(); sheet(); }
  } catch (err) { alert(err.message); }
});

(async function boot() {
  if (!BASE || !C.key) { app.innerHTML = '<div class="vazio"><h2>Configuração pendente</h2><p class="mut">Preencha a URL e a chave do Supabase no arquivo config.js.</p></div>'; return; }
  if (SES) { try { await perfil(); await showCamp(); return; } catch (e) { saveSes(null); ME = null; } }
  showLogin();
})();
