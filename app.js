const $ = s => document.querySelector(s), app = $('#app'), root = document.documentElement;
const C = window.CONFIG || {}, REMOTE = !!(C.url && C.key);
const uid = localStorage.uid || (localStorage.uid = crypto.randomUUID());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n >= 0 ? '+' + n : '' + n;
const gen = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');

/* ---------- Ícones vetoriais ---------- */
const IC = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', back: '<path d="M15 5l-7 7 7 7"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>', out: '<path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9"/>',
  in: '<path d="M14 5h5v14h-5M10 8l4 4-4 4M14 12H5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>'
};
const ico = n => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const btn = (a, i, t, c = '', l = '') => `<button class="${c}" data-a="${a}"${l ? ` aria-label="${l}"` : ''}>${ico(i)}${t ? `<span>${t}</span>` : ''}</button>`;

/* ---------- Dados: Supabase (REST) ou localStorage ---------- */
async function REM(m, t, q, b) {
  const r = await fetch(`${C.url.trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')}/rest/v1/${t}${q ? '?' + q : ''}`, {
    method: m, body: b ? JSON.stringify(b) : undefined,
    headers: { apikey: C.key, ...(C.key.startsWith('sb_') ? {} : { Authorization: 'Bearer ' + C.key }), 'Content-Type': 'application/json', Prefer: 'return=representation' }
  });
  if (!r.ok) throw new Error(await r.text());
  return m === 'DELETE' ? [] : r.json();
}
async function LOC(m, t, q, b) {
  const d = JSON.parse(localStorage.rpg_db || '{"mesas":[],"personagens":[]}');
  const f = [...new URLSearchParams(q)].filter(([k]) => k !== 'order');
  const hit = r => f.every(([k, v]) => String(r[k]) === v.slice(3));
  let out = [];
  if (m === 'GET') out = d[t].filter(hit);
  else if (m === 'POST') { b.id = crypto.randomUUID(); b.created_at = new Date().toISOString(); d[t].push(b); out = [b]; }
  else if (m === 'PATCH') { d[t].filter(hit).forEach(r => Object.assign(r, b)); out = d[t].filter(hit); }
  else d[t] = d[t].filter(r => !hit(r));
  localStorage.rpg_db = JSON.stringify(d);
  return out;
}
const api = REMOTE ? REM : LOC;

/* ---------- Estado ---------- */
let M, S, MOD, PER, isGM, chars = [], cur, tab = 'itens', sub = 'passiva', timer, sv, lastEdit = 0, pickOpen = false, newOpen = false;
const stop = () => clearInterval(timer);
const VIS = { oculta: 'Oculta', visivel: 'Visível', editavel: 'Editável' };
const canEdit = c => isGM || c.owner === uid || c.data.vis === 'editavel';
const canCfg = c => isGM || c.owner === uid;
const canSee = c => canCfg(c) || (c.data.vis || 'oculta') !== 'oculta';
const LS = () => S.listas || [LI];
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'];
const DI = [['aparencia', 'Aparência'], ['historico', 'Histórico'], ['notas', 'Anotações']];
const AV = [['cavan', 'Cavan'], ['malik', 'Malik'], ['muirenn', 'Muirenn'], ['rhiona', 'Rhiona'], ['rowan', 'Rowan'], ['sira', 'Sira']];
const compile = () => { if (S.mod) { MOD = new Function('v', 'return ' + S.mod); PER = new Function('n', 't', 'm', 'return ' + S.pericia); } };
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

/* ---------- Formas dos dados ---------- */
const SH = { d4: '50,6 96,90 4,90', d6: '10,10 90,10 90,90 10,90', d8: '50,2 98,50 50,98 2,50', d10: '50,10 98,30 98,70 50,90 2,70 2,30', d12: '50,4 96,38 78,92 22,92 4,38', d20: '26,6 74,6 98,50 74,94 26,94 2,50' };
const shape = (d, s = 64) => `<svg class="sh" width="${s}" height="${s}" viewBox="0 0 100 100" aria-hidden="true"><polygon points="${SH[d] || SH.d6}"/><text x="50" y="${d == 'd4' ? 68 : 52}" text-anchor="middle" dominant-baseline="central" font-size="${d.length > 2 ? 34 : 42}">${d.slice(1)}</text></svg>`;

/* ---------- Cubinhos ---------- */
const cubes = (r, i, ro) => {
  const n = Math.min(+r.m || 0, ro ? 120 : 400);
  return `<div class="cubes${ro ? ' xs' : n > 40 ? ' sm' : ''}">${Array.from({ length: n }, (_, k) => `<i class="${k < r.v ? 'on' : ''}"${ro ? '' : ` data-a="cube:${i}:${k}" title="${k + 1}"`}></i>`).join('')}</div>`;
};

/* ---------- Tema ---------- */
const thSel = $('#th');
thSel.value = localStorage.theme || 'escuro';
root.dataset.theme = thSel.value;
thSel.onchange = () => { localStorage.theme = thSel.value; root.dataset.theme = thSel.value; };

/* ---------- Telas ---------- */
function home() {
  stop(); M = cur = null; root.dataset.cls = ''; app.classList.remove('ro');
  const saved = JSON.parse(localStorage.mesas || '[]');
  app.innerHTML = `<div class="grid2">
  <section class="card"><h2>Criar mesa</h2>
    <input id="mn" placeholder="Nome da mesa" aria-label="Nome da mesa">
    <select id="ms" aria-label="Sistema">${Object.entries(SYSTEMS).map(([k, s]) => `<option value="${k}">${esc(s.nome)}</option>`).join('')}</select>
    ${btn('criar', 'plus', 'Criar mesa', 'pri')}
  </section>
  <section class="card"><h2>Entrar em uma mesa</h2>
    <input id="mc" placeholder="Código da mesa" aria-label="Código da mesa" value="${esc(new URLSearchParams(location.search).get('m') || '')}">
    <input id="mk" placeholder="Chave do mestre (só para o mestre)" aria-label="Chave do mestre">
    ${btn('entrar', 'in', 'Entrar', 'pri')}
    ${saved.length ? '<h3 style="margin:20px 0 10px">Mesas recentes</h3><div class="chips">' + saved.map(m => `<button data-a="abrir:${m.c}">${esc(m.n)} <small>${m.c}</small></button>`).join('') + '</div>' : ''}
  </section></div>`;
}

async function enter(c, key) {
  c = c.trim().toUpperCase();
  const r = await api('GET', 'mesas', 'code=eq.' + c);
  if (!r[0]) return alert('Mesa não encontrada. Confira o código.');
  const sis = typeof r[0].sistema === 'string' ? SYSTEMS[r[0].sistema] : null;
  if (!sis) return alert('Esta mesa usa um sistema que não está mais disponível. Crie uma nova mesa.');
  M = r[0]; S = sis; compile(); newOpen = false;
  if (key && key.trim() === M.gm_key) localStorage['gm_' + c] = M.gm_key;
  isGM = localStorage['gm_' + c] === M.gm_key;
  const l = JSON.parse(localStorage.mesas || '[]').filter(m => m.c !== c);
  l.unshift({ c, n: M.nome }); localStorage.mesas = JSON.stringify(l.slice(0, 8));
  history.replaceState(null, '', '?m=' + c);
  mesa();
}

async function load() { chars = await api('GET', 'personagens', 'mesa_id=eq.' + M.id + '&order=created_at.asc'); }
async function mesa() {
  cur = null; stop(); await load(); draw();
  timer = setInterval(async () => { try { await load(); cur ? syncCur() : draw(); } catch (e) {} }, 4000);
}

const card = c => {
  const d = c.data, sb = [d.campos?.classe, S.centro ? `NEX ${d.campos?.nex ?? ''}%` : `Nível ${d.nivel}`].filter(Boolean).join(' · ');
  return `<div class="card pc" data-a="ver:${c.id}">${d.avatar ? `<img src="img/tokens/${esc(d.avatar)}.png" alt="">` : '<div class="ph"></div>'}<div><b>${esc(c.nome)}</b><br><small>${esc(sb)}</small><br><small>${c.data.porMestre ? 'Mestre · ' : ''}${VIS[c.data.vis || 'oculta']}</small>
  ${(d.recursos || []).filter(r => 'm' in r).slice(0, 3).map(r => `<div style="margin-top:6px"><small>${esc(r.n)} <b>${r.v} | ${r.m}</b></small>${cubes(r, 0, true)}</div>`).join('')}</div></div>`;
};

function draw() {
  root.dataset.cls = ''; app.classList.remove('ro');
  const own = chars.filter(c => c.owner === uid), oth = chars.filter(c => c.owner !== uid && canSee(c));
  const sec = (t, l) => l.length ? `<h3 style="margin:20px 0 10px">${t}</h3><div class="cards">${l.map(card).join('')}</div>` : '';
  const novo = S.prontos ? `<div class="card"><h3>Novo personagem</h3><p class="mut">Comece em branco ou escolha um personagem pronto, já preenchido.</p><div class="picker" style="border:0;padding:0;margin:0"><button data-a="nova:">${ico('plus')}<span>Em branco</span></button>${S.prontos.map(p => `<button data-a="nova:${p.id}"><img src="img/tokens/${p.avatar}.png" alt=""><span>${esc(p.nome)}</span><small>${esc(p.classe)}</small></button>`).join('')}</div></div>` : '';
  app.innerHTML = `<div class="bar">${btn('home', 'out', 'Sair')}<h2>${esc(M.nome)}</h2><small>${esc(S.nome)}</small>
  <button class="pill" data-a="copiar" title="Copiar link de convite">${ico('copy')}<span>Código ${M.code}</span></button>
  ${isGM ? `<span class="pill chip">${ico('key')} Chave do mestre <b>${M.gm_key}</b></span>` : ''}
  <span style="flex:1"></span>${btn('novo', 'plus', 'Novo personagem', 'pri')}</div>${newOpen ? novo : ''}
  ${sec(isGM ? 'Fichas do mestre' : 'Minhas fichas', own)}${sec(isGM ? 'Fichas dos jogadores' : 'Outras fichas da mesa', oth)}
  ${own.length || oth.length ? '' : '<p class="mut">Nenhum personagem ainda. Crie o primeiro com o botão acima.</p>'}`;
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
  return `<div class="card"><div class="head"><button class="av${d.avatar ? '' : ' empty'}" data-a="pick" aria-label="Escolher imagem do personagem">${d.avatar ? `<img src="img/tokens/${esc(d.avatar)}.png" alt="">` : ico('user')}</button>
  <div class="hm"><input class="name" data-p="@nome" value="${esc(cur.nome)}" aria-label="Nome do personagem" placeholder="Nome do personagem"><div class="meta">${fields(undefined, 1)}${nv}<label class="fl"><small>Visibilidade</small>${sel('vis', d.vis || 'oculta', [['oculta', 'Oculta para outros jogadores'], ['visivel', 'Visível (somente leitura)'], ['editavel', 'Editável por outros jogadores']])}</label></div></div></div>
  ${pickOpen ? `<div class="picker">${AV.map(([k, n]) => `<button class="${d.avatar == k ? 'on' : ''}" data-a="av:${k}"><img src="img/tokens/${k}.png" alt=""><small>${n}</small></button>`).join('')}<button data-a="av:">${ico('x')}<span>Sem imagem</span></button></div>` : ''}</div>`;
}
function dattrs() {
  const d = cur.data;
  return `<div class="card"><h3>Atributos</h3>${S.atributos.map(a => { const v = d.atributos[a.k]; return `<div class="da"><div class="dg" data-die="${a.k}"><img src="img/${v}.png" alt="">${shape(v)}<select data-p="atributos.${a.k}" aria-label="Dado de ${esc(a.k)}">${DICE.map(x => `<option${x == v ? ' selected' : ''}>${x}</option>`).join('')}</select></div><span class="an">${esc(a.k)}</span></div>`; }).join('')}</div>`;
}
function wheel() {
  const d = cur.data, A = S.atributos, n = A.length, cp = S.centro?.p || 'nivel';
  const P = A.map((a, i) => { const g = i / n * 2 * Math.PI - Math.PI / 2; return [50 + 37 * Math.cos(g), 50 + 37 * Math.sin(g)]; });
  return `<div class="card"><h3>Atributos</h3><div class="wheel"><svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="${P.map(p => p.join(',')).join(' ')}"/></svg>${A.map((a, i) => `<div class="at" style="left:${P[i][0]}%;top:${P[i][1]}%"><small>${esc(a.k)}</small><input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}" aria-label="${esc(a.k)}">${S.mod ? `<b data-mod="${a.k}"></b>` : ''}</div>`).join('')}<div class="mid"><small>${esc(S.centro?.n || 'Nível')}</small><input type="number" data-p="${cp}" value="${getp(cp)}"></div></div></div>`;
}
function resources() {
  return `<div class="card"><h3>Recursos</h3>${cur.data.recursos.map((r, i) => `<div class="res"><div class="rh"><input class="rn" data-p="recursos.${i}.n" value="${esc(r.n)}" aria-label="Nome do recurso"><span class="rv"><input type="number" data-p="recursos.${i}.v" value="${r.v}" aria-label="Valor atual">${'m' in r ? `<i class="sep">|</i>${r.auto ? `<b data-rm="${i}"></b><small>+</small><input class="adj" type="number" title="Ajuste manual do máximo" data-p="recursos.${i}.a" value="${r.a || 0}">` : `<input type="number" data-p="recursos.${i}.m" value="${r.m}" aria-label="Valor máximo">`}` : ''}</span><button class="ico" data-a="delrec:${i}" aria-label="Remover recurso">${ico('x')}</button></div>${'m' in r ? `<div data-cubes="${i}"></div>` : ''}</div>`).join('')}${btn('addrec', 'plus', 'Adicionar recurso')}</div>`;
}
function ident() {
  const f = fields(), dv = (S.der || []).map((x, i) => `<span class="chip">${esc(x.n)} <b data-der="${i}"></b></span>`).join('');
  return f || dv ? `<div class="card"><div class="fg">${f}</div><div class="chips">${dv}</div></div>` : '';
}
function pericias() {
  const d = cur.data;
  const th = S.pk == 'op1' ? '<th>Perícia</th><th>Treino</th><th>Outros</th><th>Teste</th>' : S.pk == 'op2' ? '<th>Perícia</th><th>Dado</th><th>Teste</th>' : '<th>Treino</th><th>Perícia</th><th>Bônus</th><th>Total</th>';
  const rows = S.pericias.map((s, i) => {
    const p = d.pericias[i] || {}, f = s.f || '', P = `pericias.${i}.`;
    const nm = `${esc(s.n)}${f.includes('t') ? '*' : ''}${f.includes('c') ? ' ✚' : ''} ${f.includes('e') ? `<input class="esp" data-p="${P}e" placeholder="especialização" value="${esc(p.e)}">` : ''}<small>${esc(s.a)}</small>`;
    if (S.pk == 'op1') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 0, [[0, 'Destreinado'], [5, 'Treinado +5'], [10, 'Veterano +10'], [15, 'Expert +15']], 1)}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
    if (S.pk == 'op2') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 'd4', DICE)}</td><td><span class="tst" data-sk="${i}"></span></td></tr>`;
    return `<tr><td><input type="checkbox" data-p="${P}t" ${p.t ? 'checked' : ''}></td><td>${nm}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
  }).join('');
  return `<table><tr>${th}</tr>${rows}</table>${S.pk == 'op1' ? '<p><small>* Somente treinada. ✚ Penalidade de carga.</small></p>' : ''}`;
}
function listTab(l) {
  const d = cur.data;
  const cell = (c, i, it) => {
    const p = `${l.k}.${i}.${c.k}`, v = it[c.k] ?? c.v ?? '', st = `style="flex:1 1 ${c.w || 140}px"`;
    if (c.cub) return `<div class="rel" ${st}>${Array.from({ length: c.cub }, (_, k) => `<i class="${k < (+it[c.k] || 0) ? 'on' : ''}" data-a="rel:${l.k}:${i}:${k}" title="Nível ${k + 1}"></i>`).join('')}</div>`;
    return c.o ? `<div ${st}>${sel(p, v, c.o)}</div>` : c.a ? `<textarea ${st} rows="2" data-p="${p}" placeholder="${esc(c.p)}">${esc(v)}</textarea>` : `<input ${st} data-p="${p}"${c.t ? ` type="${c.t}"` : ''} placeholder="${esc(c.p)}" title="${esc(c.p)}" value="${esc(v)}">`;
  };
  return `<div class="fg">${fields(l.k)}</div>` + d[l.k].map((it, i) => `<div class="row w">${l.cols.map(c => cell(c, i, it)).join('')}${btn(`del:${l.k}:${i}`, 'x', '', 'ico', 'Remover')}</div>`).join('') + btn(`add:${l.k}`, 'plus', 'Adicionar');
}
function habs() {
  const d = cur.data;
  return `<div class="tabs">${[['passiva', 'Passivas'], ['ativa', 'Ativas']].map(([t, n]) => `<button class="${sub === t ? 'on' : ''}" data-a="sub:${t}">${n}</button>`).join('')}</div>${d.habs.map((h, i) => h.tipo === sub ? `<div class="row col"><div class="row" style="margin:0"><input data-p="habs.${i}.n" placeholder="Nome da habilidade" value="${esc(h.n)}">${btn(`del:habs:${i}`, 'x', '', 'ico', 'Remover')}</div><textarea data-p="habs.${i}.d" rows="3" placeholder="Descrição, custo, alcance…">${esc(h.d)}</textarea></div>` : '').join('')}${btn('add:habs', 'plus', 'Adicionar habilidade')}`;
}
const TABS = () => [LS()[0], { k: 'pericias', n: 'Perícias' }, { k: 'habs', n: 'Habilidades' }, ...LS().slice(1), { k: 'info', n: 'Informações' }];
function tabHTML() {
  if (tab === 'pericias') return pericias();
  if (tab === 'habs') return habs();
  if (tab === 'info') return (S.info || DI).map(([k, n]) => `<h3>${n}</h3><textarea rows="${k === 'notas' ? 8 : 4}" data-p="info.${k}">${esc(cur.data.info[k])}</textarea>`).join('');
  return listTab(LS().find(l => l.k === tab) || LS()[0]);
}
function sheet() {
  applyCls();
  app.innerHTML = `<div class="bar">${btn('voltar', 'back', 'Voltar')}<span style="flex:1"></span>${!canEdit(cur) ? '<span class="pill chip">Somente leitura</span>' : ''}${canCfg(cur) ? btn('excluir', 'trash', 'Excluir', 'danger') : ''}</div>${head()}
  <div class="sheet" id="sheet"><div>${S.dado ? dattrs() : wheel()}${resources()}${ident()}</div>
  <div class="card"><div class="tabs">${TABS().map(t => `<button class="${tab === t.k ? 'on' : ''}" data-a="tab:${t.k}">${t.n}</button>`).join('')}</div>${tabHTML()}</div></div>`;
  calc();
  perms();
}
function perms() {
  const ro = !canEdit(cur);
  app.classList.toggle('ro', ro);
  if (ro) app.querySelectorAll('.sheet input,.sheet select,.sheet textarea,.head input,.head select,.av').forEach(e => e.disabled = true);
  const v = app.querySelector('[data-p="vis"]'); if (v) v.disabled = !canCfg(cur);
}
function calc() {
  const d = cur.data; let ch = 0;
  if (S.mod) document.querySelectorAll('[data-mod]').forEach(e => e.textContent = fmt(MOD(d.atributos[e.dataset.mod])));
  document.querySelectorAll('[data-die]').forEach(e => { const v = d.atributos[e.dataset.die]; e.querySelector('img').src = `img/${v}.png`; e.querySelector('.sh').outerHTML = shape(v); });
  document.querySelectorAll('[data-sk]').forEach(e => {
    const s = S.pericias[e.dataset.sk], p = d.pericias[e.dataset.sk] || {}, A = d.atributos[s.a];
    if (S.pk == 'num') e.textContent = fmt(PER(d.nivel, p.t ? 1 : 0, MOD(A)) + (p.b || 0));
    else if (S.pk == 'op1') { const b = (+p.t || 0) + (+p.b || 0); e.textContent = (A > 0 ? A : 2) + 'd20' + (b ? fmt(b) : '') + (A > 0 ? '' : ' (menor)'); }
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
  if (ch) dirty();
}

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
  const t = e.target, p = t.dataset.p; if (!p || !cur) return;
  setp(p, t.type === 'checkbox' ? +t.checked : (t.type === 'number' || t.dataset.n) ? (+t.value || 0) : t.value);
  if (p === 'campos.classe') applyCls();
  calc(); dirty();
});

async function novoPersonagem(pid) {
  const pr = pid && S.prontos.find(p => p.id === pid), data = pr ? JSON.parse(JSON.stringify(pr.data)) : blank();
  data.vis = isGM ? 'visivel' : 'oculta'; data.porMestre = isGM; newOpen = false;
  const r = await api('POST', 'personagens', '', { mesa_id: M.id, owner: uid, nome: pr ? pr.nome : 'Novo personagem', data });
  await load(); openSheet(r[0].id);
}
const openSheet = id => { cur = chars.find(c => c.id === id); tab = 'itens'; pickOpen = false; sheet(); };
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const [a, x, y, z] = b.dataset.a.split(':');
  if (cur && !canEdit(cur) && ['add', 'del', 'addrec', 'delrec', 'cube', 'rel', 'av', 'pick'].includes(a)) return;
  try {
    if (a === 'criar') {
      const n = $('#mn').value.trim() || 'Minha mesa', k = $('#ms').value, gm = crypto.randomUUID().slice(0, 8), c = gen();
      await api('POST', 'mesas', '', { code: c, nome: n, sistema: k, gm_key: gm });
      localStorage['gm_' + c] = gm; await enter(c);
    }
    else if (a === 'entrar') await enter($('#mc').value, $('#mk').value);
    else if (a === 'abrir') await enter(x);
    else if (a === 'copiar') { await navigator.clipboard.writeText(location.origin + location.pathname + '?m=' + M.code); b.querySelector('span').textContent = 'Link copiado'; }
    else if (a === 'novo') { if (S.prontos) { newOpen = !newOpen; draw(); } else await novoPersonagem(''); }
    else if (a === 'nova') await novoPersonagem(x);
    else if (a === 'rel') { const it = cur.data[x][y], k = +z + 1; it.g = (+it.g || 0) === k ? k - 1 : k; dirty(); sheet(); }
    else if (a === 'ver') openSheet(x);
    else if (a === 'voltar') { clearTimeout(sv); await save(); cur = null; await load(); draw(); }
    else if (a === 'excluir') { if (confirm('Excluir este personagem?')) { await api('DELETE', 'personagens', 'id=eq.' + cur.id); cur = null; await load(); draw(); } }
    else if (a === 'tab') { tab = x; sheet(); }
    else if (a === 'sub') { sub = x; sheet(); }
    else if (a === 'pick') { pickOpen = !pickOpen; sheet(); }
    else if (a === 'av') { cur.data.avatar = x; pickOpen = false; dirty(); sheet(); }
    else if (a === 'cube') { const r = cur.data.recursos[x], k = +y + 1; r.v = r.v === k ? k - 1 : k; document.querySelector(`[data-p="recursos.${x}.v"]`).value = r.v; calc(); dirty(); }
    else if (a === 'add') {
      const l = LS().find(l => l.k === x);
      (cur.data[x] ??= []).push(l ? Object.fromEntries(l.cols.map(c => [c.k, c.v ?? (c.o ? c.o[0] : c.cub ? 0 : '')])) : { n: '', d: '', tipo: sub });
      dirty(); sheet();
    }
    else if (a === 'del') { cur.data[x].splice(+y, 1); dirty(); sheet(); }
    else if (a === 'addrec') { cur.data.recursos.push({ n: 'Recurso', v: 0, m: 0 }); dirty(); sheet(); }
    else if (a === 'delrec') { cur.data.recursos.splice(+x, 1); dirty(); sheet(); }
    else if (a === 'home') { history.replaceState(null, '', location.pathname); home(); }
  } catch (err) { alert('Algo deu errado: ' + err.message); }
});

home();
