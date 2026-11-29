const $ = s => document.querySelector(s), app = $('#app');
const C = window.CONFIG || {}, REMOTE = !!(C.url && C.key);
const uid = localStorage.uid || (localStorage.uid = crypto.randomUUID());
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => n >= 0 ? '+' + n : '' + n;
const pct = r => Math.max(0, Math.min(100, r && r.m ? r.v / r.m * 100 : 0));
const gen = () => Array.from({ length: 5 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random() * 32 | 0]).join('');

/* ---------- Dados: Supabase (REST) ou localStorage ---------- */
async function REM(m, t, q, b) {
  const r = await fetch(`${C.url}/rest/v1/${t}${q ? '?' + q : ''}`, {
    method: m, body: b ? JSON.stringify(b) : undefined,
    headers: { apikey: C.key, Authorization: 'Bearer ' + C.key, 'Content-Type': 'application/json', Prefer: 'return=representation' }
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
function compile() { MOD = new Function('v', 'return ' + S.mod); PER = new Function('n', 't', 'm', 'return ' + S.pericia); MOD(10); PER(1, 0, 0); }
const blank = () => ({
  nivel: 1, atributos: Object.fromEntries(S.atributos.map(a => [a.k, S.base ?? 10])),
  recursos: JSON.parse(JSON.stringify(S.recursos)), pericias: {}, itens: [], habs: [],
  info: { aparencia: '', historico: '', notas: '' }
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
    <textarea id="mj" class="hide" rows="14" spellcheck="false">${esc(JSON.stringify(SYSTEMS.livre, null, 1))}</textarea>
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
  M = r[0]; S = M.sistema; compile();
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

const card = c => `<div class="card pc" data-a="ver:${c.id}"><b>${esc(c.nome)}</b> <small>Nível ${c.data.nivel}</small>
  <div class="rec" style="margin-top:8px">${(c.data.recursos || []).filter(r => 'm' in r).map(r => `<small style="flex-basis:100%">${esc(r.n)} ${r.v}/${r.m}</small><div class="bar2"><i style="width:${pct(r)}%"></i></div>`).join('')}</div></div>`;

function draw() {
  const mine = isGM ? chars : chars.filter(c => c.owner === uid);
  app.innerHTML = `<div class="bar"><button data-a="home">Sair</button><h2>${esc(M.nome)}</h2>
  <span class="pill" data-a="copiar" title="Copiar link de convite">Código ${M.code} · copiar link</span>
  ${isGM ? `<span class="pill">Mestre · chave ${M.gm_key}</span>` : ''}
  <span style="flex:1"></span><button class="pri" data-a="novo">Novo personagem</button></div>
  <div class="cards">${mine.map(card).join('') || '<p class="mut">Nenhum personagem ainda. Crie o primeiro com o botão acima.</p>'}</div>`;
}

function wheel() {
  const d = cur.data, A = S.atributos, n = A.length;
  return `<div class="wheel">${A.map((a, i) => {
    const g = i / n * 2 * Math.PI - Math.PI / 2;
    return `<div class="at" style="left:${50 + 37 * Math.cos(g)}%;top:${50 + 37 * Math.sin(g)}%"><small>${esc(a.k)}</small><input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}"><b data-mod="${a.k}"></b></div>`;
  }).join('')}<div class="mid"><small>Nível</small><input type="number" data-p="nivel" value="${d.nivel}"></div></div>`;
}
function resources() {
  return `<div class="card"><h3>Recursos</h3>${cur.data.recursos.map((r, i) => `<div class="rec"><input class="rn" data-p="recursos.${i}.n" value="${esc(r.n)}"><input type="number" data-p="recursos.${i}.v" value="${r.v}">${'m' in r ? `<small>/</small><input type="number" data-p="recursos.${i}.m" value="${r.m}">` : ''}<button data-a="delrec:${i}" aria-label="Remover">×</button>${'m' in r ? `<div class="bar2"><i data-bar="${i}"></i></div>` : ''}</div>`).join('<div style="height:8px"></div>')}<p><button data-a="addrec">Adicionar recurso</button></p></div>`;
}
function tabHTML() {
  const d = cur.data;
  if (tab === 'itens') return `${d.itens.map((it, i) => `<div class="row"><input data-p="itens.${i}.n" placeholder="Item" value="${esc(it.n)}"><input type="number" class="sm" data-p="itens.${i}.q" value="${it.q}" title="Quantidade"><input data-p="itens.${i}.d" placeholder="Descrição" value="${esc(it.d)}"><button data-a="del:itens:${i}" aria-label="Remover">×</button></div>`).join('')}<button data-a="add:itens">Adicionar item</button>`;
  if (tab === 'pericias') return `<table><tr><th>Treino</th><th>Perícia</th><th>Bônus</th><th>Total</th></tr>${S.pericias.map((s, i) => { const p = d.pericias[s.n] || {}; return `<tr><td><input type="checkbox" data-p="pericias.${s.n}.t" ${p.t ? 'checked' : ''}></td><td>${esc(s.n)} <small>${esc(s.a)}</small></td><td><input type="number" class="sm" data-p="pericias.${s.n}.b" value="${p.b || 0}"></td><td><b data-sk="${i}"></b></td></tr>`; }).join('')}</table>`;
  if (tab === 'habs') return `<div class="tabs">${[['passiva', 'Passivas'], ['ativa', 'Ativas']].map(([t, n]) => `<button class="${sub === t ? 'on' : ''}" data-a="sub:${t}">${n}</button>`).join('')}</div>${d.habs.map((h, i) => h.tipo === sub ? `<div class="row col"><div class="row" style="margin:0"><input data-p="habs.${i}.n" placeholder="Nome da habilidade" value="${esc(h.n)}"><button data-a="del:habs:${i}" aria-label="Remover">×</button></div><textarea data-p="habs.${i}.d" rows="3" placeholder="Descrição, custo, alcance…">${esc(h.d)}</textarea></div>` : '').join('')}<button data-a="add:habs">Adicionar habilidade</button>`;
  return [['aparencia', 'Aparência'], ['historico', 'Histórico'], ['notas', 'Anotações']].map(([k, n]) => `<h3>${n}</h3><textarea rows="${k === 'notas' ? 8 : 5}" data-p="info.${k}">${esc(d.info[k])}</textarea>`).join('');
}
function sheet() {
  app.innerHTML = `<div class="bar"><button data-a="voltar">Voltar</button><input class="title" data-p="@nome" value="${esc(cur.nome)}" aria-label="Nome do personagem"><button class="danger" data-a="excluir">Excluir</button></div>
  <div class="sheet" id="sheet"><div>${wheel()}${resources()}</div>
  <div class="card"><div class="tabs">${[['itens', 'Itens'], ['pericias', 'Perícias'], ['habs', 'Habilidades'], ['info', 'Informações']].map(([t, n]) => `<button class="${tab === t ? 'on' : ''}" data-a="tab:${t}">${n}</button>`).join('')}</div>${tabHTML()}</div></div>`;
  calc();
}
function calc() {
  const d = cur.data;
  document.querySelectorAll('[data-mod]').forEach(e => e.textContent = fmt(MOD(d.atributos[e.dataset.mod])));
  document.querySelectorAll('[data-sk]').forEach(e => { const s = S.pericias[e.dataset.sk], p = d.pericias[s.n] || {}; e.textContent = fmt(PER(d.nivel, p.t ? 1 : 0, MOD(d.atributos[s.a])) + (p.b || 0)); });
  document.querySelectorAll('[data-bar]').forEach(e => e.style.width = pct(d.recursos[e.dataset.bar]) + '%');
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
  const typing = app.contains(document.activeElement) && document.activeElement.matches('input,textarea');
  if (typing || Date.now() - lastEdit < 4000) return;
  if (n.nome !== cur.nome || JSON.stringify(n.data) !== JSON.stringify(cur.data)) { cur = n; sheet(); }
}

app.addEventListener('input', e => {
  const t = e.target, p = t.dataset.p; if (!p || !cur) return;
  setp(p, t.type === 'checkbox' ? +t.checked : t.type === 'number' ? (+t.value || 0) : t.value);
  calc(); dirty();
});
app.addEventListener('change', e => { if (e.target.id === 'ms') $('#mj').classList.toggle('hide', e.target.value !== 'livre'); });

app.addEventListener('click', async e => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const [a, x, y] = b.dataset.a.split(':');
  try {
    if (a === 'criar') {
      const n = $('#mn').value.trim() || 'Minha mesa', k = $('#ms').value;
      try { S = k === 'livre' ? JSON.parse($('#mj').value) : SYSTEMS[k]; compile(); } catch (err) { return alert('O sistema tem um erro: ' + err.message); }
      const gm = crypto.randomUUID().slice(0, 8), c = gen();
      await api('POST', 'mesas', '', { code: c, nome: n, sistema: S, gm_key: gm });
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
    else if (a === 'add') { cur.data[x].push(x === 'itens' ? { n: '', q: 1, d: '' } : { n: '', d: '', tipo: sub }); dirty(); sheet(); }
    else if (a === 'del') { cur.data[x].splice(+y, 1); dirty(); sheet(); }
    else if (a === 'addrec') { cur.data.recursos.push({ n: 'Recurso', v: 0, m: 0 }); dirty(); sheet(); }
    else if (a === 'delrec') { cur.data.recursos.splice(+x, 1); dirty(); sheet(); }
    else if (a === 'home') { history.replaceState(null, '', location.pathname); home(); }
  } catch (err) { alert('Algo deu errado: ' + err.message); }
});

home();
