const $ = s => document.querySelector(s), app = $('#app');
const C = window.CONFIG || {}, REMOTE = !!(C.url && C.key);
const uid = localStorage.uid || (localStorage.uid = crypto.randomUUID());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n >= 0 ? '+' + n : '' + n;
const pct = r => Math.max(0, Math.min(100, r && r.m ? r.v / r.m * 100 : 0));
const gen = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');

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
let M, S, MOD, PER, isGM, chars = [], cur, tab = 'itens', sub = 'passiva', timer, sv, lastEdit = 0;
const stop = () => clearInterval(timer);
const LS = () => S.listas || [LI];
const DICE = ['d4', 'd6', 'd8', 'd10', 'd12'];
const DI = [['aparencia', 'Aparência'], ['historico', 'Histórico'], ['notas', 'Anotações']];
const compile = () => { if (S.mod) { MOD = new Function('v', 'return ' + S.mod); PER = new Function('n', 't', 'm', 'return ' + S.pericia); } };
const getp = p => p.split('.').reduce((o, k) => o?.[k], cur.data) ?? '';
const sel = (p, v, o, n) => `<select data-p="${p}"${n ? ' data-n="1"' : ''}>${o.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(a)}"${a == v ? ' selected' : ''}>${esc(b)}</option>`; }).join('')}</select>`;
const blank = () => ({
  nivel: 1, atributos: Object.fromEntries(S.atributos.map(a => [a.k, S.base ?? 10])),
  campos: { ...Object.fromEntries((S.campos || []).filter(c => c.v !== undefined).map(c => [c.k, c.v])), ...S.init },
  recursos: JSON.parse(JSON.stringify(S.recursos)), pericias: {}, habs: [], info: {},
  ...Object.fromEntries(LS().map(l => [l.k, []]))
});

/* ---------- Tema ---------- */
const thSel = $('#th');
thSel.value = localStorage.theme || 'escuro';
document.documentElement.dataset.theme = thSel.value;
thSel.onchange = () => { localStorage.theme = thSel.value; document.documentElement.dataset.theme = thSel.value; };

/* ---------- Telas ---------- */
function home() {
  stop(); M = cur = null;
  const saved = JSON.parse(localStorage.mesas || '[]');
  app.innerHTML = `<div class="grid2">
  <section class="card"><h2>Criar mesa</h2>
    <input id="mn" placeholder="Nome da mesa">
    <select id="ms">${Object.entries(SYSTEMS).map(([k, s]) => `<option value="${k}">${esc(s.nome)}</option>`).join('')}</select>
    <button class="pri" data-a="criar">Criar mesa</button>
  </section>
  <section class="card"><h2>Entrar em uma mesa</h2>
    <input id="mc" placeholder="Código da mesa" value="${esc(new URLSearchParams(location.search).get('m') || '')}">
    <input id="mk" placeholder="Chave do mestre (só para o mestre)">
    <button class="pri" data-a="entrar">Entrar</button>
    ${saved.length ? '<h3 style="margin-top:18px">Mesas recentes</h3><div class="tabs">' + saved.map(m => `<button data-a="abrir:${m.c}">${esc(m.n)} (${m.c})</button>`).join('') + '</div>' : ''}
  </section></div>`;
}

async function enter(c, key) {
  c = c.trim().toUpperCase();
  const r = await api('GET', 'mesas', 'code=eq.' + c);
  if (!r[0]) return alert('Mesa não encontrada. Confira o código.');
  const sis = typeof r[0].sistema === 'string' ? SYSTEMS[r[0].sistema] : null;
  if (!sis) return alert('Esta mesa usa um sistema que não está mais disponível. Crie uma nova mesa.');
  M = r[0]; S = sis; compile();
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
  return `<div class="card pc" data-a="ver:${c.id}"><b>${esc(c.nome)}</b> <small>${esc(sb)}</small>
  <div class="rec" style="margin-top:8px">${(d.recursos || []).filter(r => 'm' in r).map(r => `<small style="flex-basis:100%">${esc(r.n)} ${r.v}/${r.m}</small><div class="bar2"><i style="width:${pct(r)}%"></i></div>`).join('')}</div></div>`;
};

function draw() {
  const mine = isGM ? chars : chars.filter(c => c.owner === uid);
  app.innerHTML = `<div class="bar"><button data-a="home">Sair</button><h2>${esc(M.nome)}</h2><small>${esc(S.nome)}</small>
  <span class="pill" data-a="copiar" title="Copiar link de convite">Código ${M.code} · copiar link</span>
  ${isGM ? `<span class="pill">Mestre · chave ${M.gm_key}</span>` : ''}
  <span style="flex:1"></span><button class="pri" data-a="novo">Novo personagem</button></div>
  <div class="cards">${mine.map(card).join('') || '<p class="mut">Nenhum personagem ainda. Crie o primeiro com o botão acima.</p>'}</div>`;
}

/* ---------- Ficha ---------- */
function wheel() {
  const d = cur.data, A = S.atributos, n = A.length, cp = S.centro?.p || 'nivel';
  return `<div class="wheel">${A.map((a, i) => {
    const g = i / n * 2 * Math.PI - Math.PI / 2;
    return `<div class="at" style="left:${50 + 37 * Math.cos(g)}%;top:${50 + 37 * Math.sin(g)}%"><small>${esc(a.k)}</small>${S.dado ? sel('atributos.' + a.k, d.atributos[a.k], DICE) : `<input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}">`}${S.mod ? `<b data-mod="${a.k}"></b>` : ''}</div>`;
  }).join('')}<div class="mid"><small>${esc(S.centro?.n || 'Nível')}</small><input type="number" data-p="${cp}" value="${getp(cp)}"></div></div>`;
}
function resources() {
  return `<div class="card"><h3>Recursos</h3>${cur.data.recursos.map((r, i) => `<div class="rec"><input class="rn" data-p="recursos.${i}.n" value="${esc(r.n)}"><input type="number" data-p="recursos.${i}.v" value="${r.v}">${r.auto ? `<small>/</small><b data-rm="${i}"></b><small>+</small><input type="number" title="Ajuste manual do máximo" data-p="recursos.${i}.a" value="${r.a || 0}">` : 'm' in r ? `<small>/</small><input type="number" data-p="recursos.${i}.m" value="${r.m}">` : ''}<button data-a="delrec:${i}" aria-label="Remover">×</button>${'m' in r ? `<div class="bar2"><i data-bar="${i}"></i></div>` : ''}</div>`).join('<div style="height:8px"></div>')}<p><button data-a="addrec">Adicionar recurso</button></p></div>`;
}
function fields(g) {
  return (S.campos || []).filter(c => c.g == g).map(c => `<label class="fl"><small>${esc(c.n)}</small><input data-p="campos.${c.k}"${c.t ? ` type="${c.t}"` : ''}${c.l ? ` list="l_${c.k}"` : ''} value="${esc(getp('campos.' + c.k))}">${c.l ? `<datalist id="l_${c.k}">${c.l.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}</label>`).join('');
}
function ident() {
  const f = fields(), dv = (S.der || []).map((x, i) => `<span class="pill">${esc(x.n)} <b data-der="${i}"></b></span>`).join(' ');
  return f || dv ? `<div class="card"><div class="fg">${f}</div><div class="tabs">${dv}</div></div>` : '';
}
function pericias() {
  const d = cur.data;
  const th = S.pk == 'op1' ? '<th>Perícia</th><th>Treino</th><th>Outros</th><th>Teste</th>' : S.pk == 'op2' ? '<th>Perícia</th><th>Dado</th><th>Teste</th>' : '<th>Treino</th><th>Perícia</th><th>Bônus</th><th>Total</th>';
  const rows = S.pericias.map((s, i) => {
    const p = d.pericias[i] || {}, f = s.f || '', P = `pericias.${i}.`;
    const nm = `${esc(s.n)}${f.includes('t') ? '*' : ''}${f.includes('c') ? ' ✚' : ''} ${f.includes('e') ? `<input class="esp" data-p="${P}e" placeholder="especialização" value="${esc(p.e)}">` : ''}<small>${esc(s.a)}</small>`;
    if (S.pk == 'op1') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 0, [[0, 'Destreinado'], [5, 'Treinado +5'], [10, 'Veterano +10'], [15, 'Expert +15']], 1)}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
    if (S.pk == 'op2') return `<tr><td>${nm}</td><td>${sel(P + 't', p.t || 'd4', DICE)}</td><td><b data-sk="${i}"></b></td></tr>`;
    return `<tr><td><input type="checkbox" data-p="${P}t" ${p.t ? 'checked' : ''}></td><td>${nm}</td><td><input type="number" class="sm" data-p="${P}b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`;
  }).join('');
  return `<table><tr>${th}</tr>${rows}</table>${S.pk == 'op1' ? '<small>* Somente treinada. ✚ Penalidade de carga.</small>' : ''}`;
}
function listTab(l) {
  const d = cur.data;
  const cell = (c, i, it) => {
    const p = `${l.k}.${i}.${c.k}`, v = it[c.k] ?? c.v ?? '', st = `style="flex:1 1 ${c.w || 140}px"`;
    return c.o ? `<div ${st}>${sel(p, v, c.o)}</div>` : c.a ? `<textarea ${st} rows="2" data-p="${p}" placeholder="${esc(c.p)}">${esc(v)}</textarea>` : `<input ${st} data-p="${p}"${c.t ? ` type="${c.t}"` : ''} placeholder="${esc(c.p)}" title="${esc(c.p)}" value="${esc(v)}">`;
  };
  return `<div class="fg">${fields(l.k)}</div>` + d[l.k].map((it, i) => `<div class="row w">${l.cols.map(c => cell(c, i, it)).join('')}<button data-a="del:${l.k}:${i}" aria-label="Remover">×</button></div>`).join('') + `<button data-a="add:${l.k}">Adicionar</button>`;
}
function habs() {
  const d = cur.data;
  return `<div class="tabs">${[['passiva', 'Passivas'], ['ativa', 'Ativas']].map(([t, n]) => `<button class="${sub === t ? 'on' : ''}" data-a="sub:${t}">${n}</button>`).join('')}</div>${d.habs.map((h, i) => h.tipo === sub ? `<div class="row col"><div class="row" style="margin:0"><input data-p="habs.${i}.n" placeholder="Nome da habilidade" value="${esc(h.n)}"><button data-a="del:habs:${i}" aria-label="Remover">×</button></div><textarea data-p="habs.${i}.d" rows="3" placeholder="Descrição, custo, alcance…">${esc(h.d)}</textarea></div>` : '').join('')}<button data-a="add:habs">Adicionar habilidade</button>`;
}
const TABS = () => [LS()[0], { k: 'pericias', n: 'Perícias' }, { k: 'habs', n: 'Habilidades' }, ...LS().slice(1), { k: 'info', n: 'Informações' }];
function tabHTML() {
  if (tab === 'pericias') return pericias();
  if (tab === 'habs') return habs();
  if (tab === 'info') return (S.info || DI).map(([k, n]) => `<h3>${n}</h3><textarea rows="${k === 'notas' ? 8 : 4}" data-p="info.${k}">${esc(cur.data.info[k])}</textarea>`).join('');
  return listTab(LS().find(l => l.k === tab) || LS()[0]);
}
function sheet() {
  app.innerHTML = `<div class="bar"><button data-a="voltar">Voltar</button><input class="title" data-p="@nome" value="${esc(cur.nome)}" aria-label="Nome do personagem"><button class="danger" data-a="excluir">Excluir</button></div>
  <div class="sheet" id="sheet"><div>${wheel()}${resources()}${ident()}</div>
  <div class="card"><div class="tabs">${TABS().map(t => `<button class="${tab === t.k ? 'on' : ''}" data-a="tab:${t.k}">${t.n}</button>`).join('')}</div>${tabHTML()}</div></div>`;
  calc();
}
function calc() {
  const d = cur.data; let ch = 0;
  if (S.mod) document.querySelectorAll('[data-mod]').forEach(e => e.textContent = fmt(MOD(d.atributos[e.dataset.mod])));
  document.querySelectorAll('[data-sk]').forEach(e => {
    const s = S.pericias[e.dataset.sk], p = d.pericias[e.dataset.sk] || {}, A = d.atributos[s.a];
    if (S.pk == 'num') e.textContent = fmt(PER(d.nivel, p.t ? 1 : 0, MOD(A)) + (p.b || 0));
    else if (S.pk == 'op1') { const b = (+p.t || 0) + (+p.b || 0); e.textContent = (A > 0 ? A : 2) + 'd20' + (b ? fmt(b) : '') + (A > 0 ? '' : ' (menor)'); }
    else e.textContent = `${p.t || 'd4'} + ${A}`;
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
  document.querySelectorAll('[data-bar]').forEach(e => e.style.width = pct(d.recursos[e.dataset.bar]) + '%');
  if (ch) dirty();
}

/* ---------- Edição e salvamento ---------- */
function setp(p, v) {
  if (p === '@nome') { cur.nome = v; return; }
  const k = p.split('.'); let o = cur.data;
  for (let i = 0; i < k.length - 1; i++) o = o[k[i]] ??= {};
  o[k[k.length - 1]] = v;
}
const dirty = () => { lastEdit = Date.now(); clearTimeout(sv); sv = setTimeout(save, 500); };
const save = () => api('PATCH', 'personagens', 'id=eq.' + cur.id, { nome: cur.nome, data: cur.data }).catch(e => alert('Erro ao salvar: ' + e.message));
function syncCur() {
  const n = chars.find(c => c.id === cur.id); if (!n) return;
  const typing = app.contains(document.activeElement) && document.activeElement.matches('input,textarea,select');
  if (typing || Date.now() - lastEdit < 4000) return;
  if (n.nome !== cur.nome || JSON.stringify(n.data) !== JSON.stringify(cur.data)) { cur = n; sheet(); }
}

app.addEventListener('input', e => {
  const t = e.target, p = t.dataset.p; if (!p || !cur) return;
  setp(p, t.type === 'checkbox' ? +t.checked : (t.type === 'number' || t.dataset.n) ? (+t.value || 0) : t.value);
  calc(); dirty();
});

app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const [a, x, y] = b.dataset.a.split(':');
  try {
    if (a === 'criar') {
      const n = $('#mn').value.trim() || 'Minha mesa', k = $('#ms').value, gm = crypto.randomUUID().slice(0, 8), c = gen();
      await api('POST', 'mesas', '', { code: c, nome: n, sistema: k, gm_key: gm });
      localStorage['gm_' + c] = gm; await enter(c);
    }
    else if (a === 'entrar') await enter($('#mc').value, $('#mk').value);
    else if (a === 'abrir') await enter(x);
    else if (a === 'copiar') { await navigator.clipboard.writeText(location.origin + location.pathname + '?m=' + M.code); b.textContent = 'Link copiado'; }
    else if (a === 'novo') { const r = await api('POST', 'personagens', '', { mesa_id: M.id, owner: uid, nome: 'Novo personagem', data: blank() }); await load(); cur = chars.find(c => c.id === r[0].id); tab = 'itens'; sheet(); }
    else if (a === 'ver') { cur = chars.find(c => c.id === x); tab = 'itens'; sheet(); }
    else if (a === 'voltar') { clearTimeout(sv); await save(); cur = null; await load(); draw(); }
    else if (a === 'excluir') { if (confirm('Excluir este personagem?')) { await api('DELETE', 'personagens', 'id=eq.' + cur.id); cur = null; await load(); draw(); } }
    else if (a === 'tab') { tab = x; sheet(); }
    else if (a === 'sub') { sub = x; sheet(); }
    else if (a === 'add') {
      const l = LS().find(l => l.k === x);
      (cur.data[x] ??= []).push(l ? Object.fromEntries(l.cols.map(c => [c.k, c.v ?? (c.o ? c.o[0] : '')])) : { n: '', d: '', tipo: sub });
      dirty(); sheet();
    }
    else if (a === 'del') { cur.data[x].splice(+y, 1); dirty(); sheet(); }
    else if (a === 'addrec') { cur.data.recursos.push({ n: 'Recurso', v: 0, m: 0 }); dirty(); sheet(); }
    else if (a === 'delrec') { cur.data.recursos.splice(+x, 1); dirty(); sheet(); }
    else if (a === 'home') { history.replaceState(null, '', location.pathname); home(); }
  } catch (err) { alert('Algo deu errado: ' + err.message); }
});

home();
