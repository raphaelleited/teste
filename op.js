/* ===== Ficha de Ordem Paranormal (op1) =====
   Modos de progressão (NEX / Nível + NEX / Sobrevivente), classe → trilha, patente, itens e rituais
   com catálogo (op-data.js) e o layout em colunas (celular: uma seção por vez).
   Usa as funções globais de app.js (cur, S, esc, sel, ico, btn, getp, calc, dirty, sheet, canEdit…). */
const OPK = ['0', 'I', 'II', 'III', 'IV'];
const OPEL = { Conhecimento: ['#e3b505', '#1b1600'], Energia: ['#8a4bd4', '#ffffff'], Morte: ['#0d0d10', '#f3f3f3'], Sangue: ['#c4262e', '#ffffff'], Medo: ['#8b9099', '#101114'] };
const OPELN = Object.keys(OPEL);
const OPTP = ['Arma', 'Munição', 'Proteção', 'Acessório', 'Explosivo', 'Item operacional', 'Medicamento', 'Item paranormal', 'Item amaldiçoado'];
const OPNEX = [...Array.from({ length: 19 }, (_, i) => (i + 1) * 5), 99];
const OPMODOS = [['nex', 'NEX'], ['nivel', 'Nível + NEX'], ['sobrev', 'Sobrevivente']];
const OPSEC = [['roda', 'Roda de Atributos'], ['recursos', 'Recursos'], ['pericias', 'Perícias'], ['itens', 'Itens'], ['habs', 'Habilidades'], ['ataques', 'Ataques'], ['rituais', 'Rituais'], ['info', 'Informações']];
const OPTAB = ['itens', 'habs', 'ataques', 'rituais', 'info'];
const OPDMG = { C: 'Corte', P: 'Perfuração', I: 'Impacto', B: 'Balístico', Fogo: 'Fogo' };
const OPCLASSES = ['Combatente', 'Especialista', 'Ocultista', 'Sobrevivente'];
let opSec = 'roda', opOpen = new Set(), opEdt = new Set(), opF = {};

const opM = d => d.campos?.modo || 'nex';
const opCls = d => OPCLASSES.find(c => c.toLowerCase() === String(d.campos?.classe || '').trim().toLowerCase()) || '';
const opPP = d => { const c = d.campos || {}; if (c.pp !== undefined && c.pp !== '' && c.pp !== null) return Math.max(0, Math.floor(opNum(c.pp))); const p = OPD.patentes.find(x => x.n.toLowerCase() === String(c.patente || '').trim().toLowerCase()); return p ? p.pp : 0; };
const opPat = d => opM(d) === 'sobrev' ? null : [...OPD.patentes].reverse().find(p => opPP(d) >= p.pp) || OPD.patentes[0];
const opNorm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const opNum = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const opFmt = n => String(Math.round(n * 10) / 10).replace('.', ',');
const opSyncNow = () => opSync(cur.data);
const opLim = d => opM(d) === 'sobrev' ? [1, 0, 0, 0] : (opPat(d)?.lim || null);
const opCargaMax = d => { const f = +d.atributos?.FOR || 0; return f > 0 ? f * 5 : 2; };
const opRow = (kind, i) => cur.data[kind === 'item' ? 'itens' : 'rituais'][i];

/* ---------- Cabeçalho (nome, origem, classe, trilha, visibilidade) ---------- */
function opTrilha(d) {
  const cl = opCls(d), v = d.campos?.trilha || '', T = cl ? OPD.trilhas[cl] : [];
  if (!cl) return `<select data-p="campos.trilha" disabled aria-label="Trilha"><option value="">Escolha a classe</option></select>`;
  const grp = f => { const l = T.filter(t => t.f === f); return l.length ? `<optgroup label="${f}">${l.map(t => `<option${t.n === v ? ' selected' : ''}>${esc(t.n)}</option>`).join('')}</optgroup>` : ''; };
  const extra = v && !T.some(t => t.n === v) ? `<option selected>${esc(v)}</option>` : '';
  return `<select data-p="campos.trilha" aria-label="Trilha"><option value="">—</option>${grp('Livro Base')}${grp('Sobrevivendo ao Horror')}${extra}</select>`;
}
function opHead() {
  const d = cur.data, cl = opCls(d), raw = d.campos?.classe || '';
  const origem = OPH.o.map(o => o.n).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const vis = cur.mesa_id ? `<label class="fl"><small>Visibilidade</small>${sel('vis', d.vis || 'oculta', [['oculta', 'Oculta'], ['visivel', 'Somente leitura'], ['editavel', 'Editável']])}</label>` : '';
  return `<div class="card" data-s="roda"><div class="head"><button class="av${d.avatar ? '' : ' empty'}" data-a="pick" aria-label="Escolher imagem do personagem">${avSrc(d) ? avImg(d) : ico('user')}</button>
  <div class="hm"><textarea class="name" rows="1" data-nl="1" data-p="@nome" aria-label="Nome do personagem" placeholder="Nome do personagem">\n${esc(cur.nome)}</textarea><div class="meta">
  <label class="fl"><small>Origem</small><input data-p="campos.origem" list="l_origem" value="${esc(d.campos?.origem || '')}"><datalist id="l_origem">${origem.map(o => `<option value="${esc(o)}">`).join('')}</datalist></label>
  <label class="fl"><small>Classe</small><select data-p="campos.classe" aria-label="Classe"><option value="">—</option>${OPCLASSES.map(c => `<option${c === cl ? ' selected' : ''}>${c}</option>`).join('')}${raw && !cl ? `<option selected>${esc(raw)}</option>` : ''}</select></label>
  <label class="fl"><small>Trilha</small>${opTrilha(d)}</label>${vis}</div></div></div>
  ${pickOpen ? pickHTML(d) : ''}</div>`;
}

/* ---------- Roda de atributos com o seletor de modo ---------- */
function opWheel() {
  const d = cur.data, c = d.campos || {}, m = opM(d), A = S.atributos;
  const opts = (list, v, fn = x => x) => { const l = list.includes(+v) || v === '' ? list : [...list, +v].sort((a, b) => a - b); return l.map(n => `<option value="${n}"${n == v ? ' selected' : ''}>${fn(n)}</option>`).join(''); };
  const fld = (lab, inner) => `<label class="ac1"><small>${lab}</small>${inner}</label>`;
  const nex = fld('NEX', `<select data-p="campos.nex" data-n="1" aria-label="NEX">${opts(OPNEX, +c.nex || 5, n => n + '%')}</select>`);
  const niv = fld('Nível', `<select data-p="campos.nvl" data-n="1" aria-label="Nível">${opts(Array.from({ length: 20 }, (_, i) => i + 1), Math.min(20, Math.max(1, +c.nvl || 1)))}</select>`);
  const nxl = fld('NEX', `<span class="pcn"><input type="number" min="0" max="99" data-p="campos.nexl" value="${c.nexl ?? 5}" aria-label="NEX (percentual)"><i>%</i></span>`);
  const est = fld('Estágio', `<select data-p="campos.est" data-n="1" aria-label="Estágio">${opts([1, 2, 3, 4, 5], Math.min(5, Math.max(1, +c.est || 1)))}</select>`);
  const ctr = m === 'nivel' ? niv + nxl : m === 'sobrev' ? est : nex;
  return `<div class="card" data-s="roda"><div class="wh"><h3>Atributos</h3><select class="modo" data-p="campos.modo" aria-label="Modo de progressão">${OPMODOS.map(([k, n]) => `<option value="${k}"${k === m ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
  <div class="wheel arte"><div class="wa" aria-hidden="true"></div><div class="lpe" title="Limite de PE por rodada"><small>LPE</small><b data-der="1"></b></div>${A.map(a => { const p = ARTE[a.k] || [50, 50]; return `<div class="ai" style="left:${p[0]}%;top:${p[1]}%"><input type="number" data-p="atributos.${a.k}" value="${d.atributos[a.k]}" aria-label="${esc(a.k)}"></div>`; }).join('')}
  <div class="ai ac2 m-${m}">${ctr}</div></div></div>`;
}
const OPCHV = { l1: '<path d="M14 6l-6 6 6 6"/>', l2: '<path d="M12 6l-6 6 6 6M19 6l-6 6 6 6"/>', r1: '<path d="M10 6l6 6-6 6"/>', r2: '<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>' };
const opAr = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${OPCHV[k]}</svg>`;
const opRC = n => /^pv/i.test(n) ? '#c9443d' : /^pe/i.test(n) ? '#3b7fd9' : /^san/i.test(n) ? '#8a5bd0' : '#2f9e8a';
function opRecursos() {
  const rows = cur.data.recursos.map((r, i) => `<div class="res rbx"><div class="rh"><textarea class="rn" rows="1" data-nl="1" data-p="recursos.${i}.n" aria-label="Nome do recurso">\n${esc(r.n)}</textarea><span class="rv"><input type="number" data-p="recursos.${i}.v" value="${r.v}" aria-label="Valor atual">${'m' in r ? `<i class="sep">|</i>${r.auto ? `<b data-rm="${i}"></b><small>+</small><input class="adj" type="number" title="Bônus ao máximo" data-p="recursos.${i}.a" value="${r.a || 0}" aria-label="Bônus">` : `<input type="number" data-p="recursos.${i}.m" value="${r.m}" aria-label="Valor máximo">`}` : ''}</span><button class="ico" data-a="delrec:${i}" aria-label="Remover recurso">${ico('x')}</button></div>
  ${'m' in r ? `<div class="bar2" data-bar="${i}" style="--bc:${opRC(r.n)}"><i class="bf"></i><i class="bo"></i><button data-a="oprv:${i}:-5" aria-label="Diminuir 5">${opAr('l2')}</button><button data-a="oprv:${i}:-1" aria-label="Diminuir 1">${opAr('l1')}</button><span class="bt"></span><button data-a="oprv:${i}:1" aria-label="Aumentar 1">${opAr('r1')}</button><button data-a="oprv:${i}:5" aria-label="Aumentar 5">${opAr('r2')}</button></div>` : ''}</div>`).join('');
  return `<div class="card" data-s="recursos"><h3>Recursos</h3>${rows}${btn('addrec', 'plus', 'Adicionar recurso')}</div>`;
}
function opDefesa() {
  const c = cur.data.campos || {}, num = (k, l) => `<label class="dm"><small>${l}</small><input type="number" data-p="campos.${k}" value="${esc(c[k] ?? '')}" aria-label="${l}"></label>`;
  const txt = (k, l, ph = '') => `<label class="fl"><small>${l}</small><input data-p="campos.${k}" value="${esc(c[k] ?? '')}" placeholder="${ph}"></label>`;
  const bx = (id, l, k) => `<div class="bxd"><small>${l}</small><b data-op="${id}"></b><label class="bn"><small>+</small><input type="number" data-p="campos.${k}" value="${esc(c[k] ?? '')}" aria-label="Bônus de ${l}" title="Bônus de habilidades"></label></div>`;
  return `<div class="card" data-s="recursos"><h3>Defesa e deslocamento</h3>
  <div class="odef"><div class="shield" title="10 + Agilidade + equipamento + outros"><svg viewBox="0 0 100 114" aria-hidden="true"><path d="M8 8L50 2l42 6v50L50 112 8 58z"/></svg><b data-op="defesa"></b><small>DEFESA</small></div>
  <div class="dms">${num('deq', 'Equip.')}${num('dou', 'Outros')}</div>
  <div class="bxs">${bx('bloq', 'Bloqueio', 'bloqb')}${bx('esq', 'Esquiva', 'esqb')}</div></div>
  <div class="fg1">${txt('desl', 'Deslocamento', '9m / 6q')}${txt('prot', 'Proteção', 'Leve, pesada, escudo…')}${txt('resi', 'Resistências')}${txt('prof', 'Proficiências')}</div></div>`;
}

/* ---------- Itens ---------- */
function opItem(it, i) {
  const k = 'itens:' + i, open = opOpen.has(k), esp = opNum(it.e), q = Math.max(1, Math.floor(opNum(it.q)) || 1);
  const arma = !!(it.dano || it.t === 'Arma');
  const P = `itens.${i}.`, kc = String(it.c ?? ''), cats = OPK.includes(kc) || kc === '' ? OPK : [...OPK, kc];
  return `<div class="oi${open ? ' open' : ''}" data-k="${k}"><div class="oih" role="button" tabindex="0" aria-expanded="${open}" data-a="opx:itens:${i}">${opHeadItem(it)}</div>
  <div class="oib"><div class="opg2"><label class="fl wf"><small>Nome</small><textarea rows="1" data-p="${P}n" placeholder="Nome do item">\n${esc(it.n)}</textarea></label>
  <label class="fl"><small>Categoria</small><select data-p="${P}c"><option value="">—</option>${cats.map(c => `<option${c === kc ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
  <label class="fl"><small>Espaços</small><input type="number" step="0.5" min="0" data-p="${P}e" value="${esc(it.e ?? '')}"></label>
  <label class="fl"><small>Quantidade</small><input type="number" min="1" data-p="${P}q" value="${q}"></label>
  <label class="fl"><small>Tipo</small><select data-p="${P}t"><option value="">—</option>${OPTP.map(t => `<option${t === it.t ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  ${it.t === 'Proteção' || it.defesa != null ? `<label class="fl"><small>Defesa</small><input type="number" data-p="${P}defesa" value="${esc(it.defesa ?? '')}"></label>` : ''}
  ${arma ? `<label class="fl"><small>Dano</small><input data-p="${P}dano" value="${esc(it.dano ?? '')}"></label><label class="fl"><small>Crítico</small><input data-p="${P}crit" value="${esc(it.crit ?? '')}"></label><label class="fl"><small>Alcance</small><input data-p="${P}alc" value="${esc(it.alc ?? '')}"></label><label class="fl"><small>Tipo de dano</small><input data-p="${P}tp" value="${esc(OPDMG[it.tp] || it.tp || '')}"></label>` : ''}</div>
  <label class="fl"><small>Descrição</small><textarea rows="2" data-p="${P}d" placeholder="Efeitos, anotações…">\n${esc(it.d ?? '')}</textarea></label>
  <div class="omods"><small class="mut">Modificações${it.mods?.length ? ` (cada uma sobe a categoria: ${it.base?.c ?? it.c ?? '–'} → ${esc(it.c ?? '–')})` : ''}</small>
  ${(it.mods || []).map((n, j) => { const m = OPMK[n]; return `<details class="omod"><summary><b>${esc(n)}</b> <small>${m ? esc(opMEfTxt(m)) : ''}</small><button class="ico" data-a="opmd:rm:${i}:${j}" aria-label="Remover modificação ${esc(n)}">${ico('x')}</button></summary>${m ? `<p>${esc(m.t)}</p>` : ''}</details>`; }).join('')}</div>
  <div class="oif">${it.f ? `<small class="mut">${esc(it.f)}</small>` : '<span></span>'}<span>${btn('oppick:mod:' + i, 'plus', 'Modificar')}${it.t === 'Proteção' && it.defesa != null ? btn('opdeq:' + i, 'plus', 'Usar na Defesa') : ''}${arma ? btn('opatk:' + i, 'plus', 'Adicionar aos ataques') : ''}${btn('del:itens:' + i, 'trash', 'Remover', 'danger')}</span></div></div></div>`;
}
function opHeadItem(it) {
  const q = Math.max(1, Math.floor(opNum(it.q)) || 1), c = String(it.c ?? '');
  return `<span class="kb">${esc(c || '–')}</span><b class="oin">${esc(it.n) || 'Sem nome'}</b><small class="oie">${opFmt(opNum(it.e))} esp.${q > 1 ? ` · ×${q}` : ''}${it.mods?.length ? ` · ${it.mods.length} mod.` : ''}${it.t === 'Proteção' && it.defesa != null ? ` · Def. +${esc(it.defesa)}` : ''}</small><span class="chev">${ico('chev')}</span>`;
}
function opItens() {
  const d = cur.data, sob = opM(d) === 'sobrev';
  const stats = sob
    ? `<div class="ost"><div><small>Prestígio</small><b>—</b></div><div><small>Patente</small><b>—</b></div><div><small>Limite de crédito</small><b>—</b></div><div><small>Carga</small><b data-op="carga"></b></div></div>
       <p class="mut ons">Sobrevivente não usa patentes: escolha 1 item de categoria I e quantos itens de categoria 0 quiser, desde que fizessem sentido para a sua origem.</p>`
    : `<div class="ost"><label class="ppf"><small>Prestígio (PP)</small><input type="number" min="0" step="1" data-p="campos.pp" value="${opPP(d)}" aria-label="Pontos de prestígio"></label><div><small>Patente</small><b data-op="pat"></b></div><div><small>Limite de crédito</small><b data-op="cred"></b></div><div><small>Carga</small><b data-op="carga"></b></div></div><p class="mut ons" data-op="nextpat"></p>`;
  return `${stats}<div class="chips olc" data-op="chips" aria-label="Limite de itens por categoria"></div>
  <div class="olist">${(d.itens ??= []).map(opItem).join('') || '<p class="mut">Nenhum item ainda.</p>'}</div>
  <div class="oact">${btn('oppick:item', 'plus', 'Adicionar item', 'pri')}${btn('opblank:item', 'edit', 'Item em branco')}</div>`;
}

/* ---------- Rituais ---------- */
const opElStyle = el => { const [c, f] = OPEL[el] || ['#8b9099', '#101114']; return `--c:${c};--cf:${f}`; };
function opHeadRit(r) {
  return `<b class="oin">${esc(r.n) || 'Sem nome'}</b>${r.dd ? `<span class="odd">${esc(r.dd)}</span>` : ''}<span class="elc">${esc(r.el || '—')}</span><small class="oie">${esc(r.ci || '')}</small><span class="chev">${ico('chev')}</span>`;
}
function opRit(r, i) {
  const k = 'rituais:' + i, open = opOpen.has(k), ed = opEdt.has(k), P = `rituais.${i}.`;
  const info = [['Execução', r.ex], ['Alcance', r.al], ['Alvo / área', r.alvo], ['Duração', r.du], ['Resistência', r.rs]].filter(x => x[1]);
  const ver = (t, n) => { if (!t) return ''; const m = t.match(/^(Discente|Verdadeiro)\s*\(([^)]*)\)\s*:?\s*(.*)$/); return m ? `<p class="orv"><b class="ov ${m[1][0] === 'D' ? 'dis' : 'ver'}">${m[1]}</b> <span class="orc2">${esc(m[2])}</span> ${esc(m[3])}</p>` : `<p class="orv">${esc(t)}</p>`; };
  const fl = (lab, f, extra = '', cls = '') => `<label class="fl ${cls}"><small>${lab}</small>${extra || `<input data-p="${P}${f}" value="${esc(r[f] ?? '')}">`}</label>`;
  return `<div class="oi orit${open ? ' open' : ''}${ed ? ' edit' : ''}" data-k="${k}" style="${opElStyle(r.el)}"><div class="oih" role="button" tabindex="0" aria-expanded="${open}" data-a="opx:rituais:${i}">${opHeadRit(r)}</div>
  <div class="oib"><div class="ovw">
    ${info.length ? `<dl class="oinf">${info.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
    ${r.dc ? `<p class="odc">${esc(r.dc)}</p>` : ''}${ver(r.dis)}${ver(r.ver)}${r.f ? `<small class="mut">${esc(r.f)}</small>` : ''}
    <div class="oif"><span></span><span>${btn('oped:' + i, 'edit', 'Editar ritual')}</span></div></div>
  <div class="oed"><div class="opg2"><label class="fl wf"><small>Nome</small><textarea rows="1" data-p="${P}n">\n${esc(r.n)}</textarea></label>
    <label class="fl"><small>Elemento</small><select data-p="${P}el">${OPELN.map(e => `<option${e === r.el ? ' selected' : ''}>${e}</option>`).join('')}</select></label>
    <label class="fl"><small>Círculo</small><select data-p="${P}ci">${['1º', '2º', '3º', '4º'].map(c => `<option${c === r.ci ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
    ${fl('Dados', 'dd')}${fl('Execução', 'ex')}${fl('Alcance', 'al')}${fl('Alvo / área', 'alvo')}${fl('Duração', 'du')}${fl('Resistência', 'rs')}</div>
    <label class="fl"><small>Descrição</small><textarea rows="3" data-p="${P}dc">\n${esc(r.dc ?? '')}</textarea></label>
    <label class="fl"><small>Discente</small><textarea rows="2" data-p="${P}dis">\n${esc(r.dis ?? '')}</textarea></label>
    <label class="fl"><small>Verdadeiro</small><textarea rows="2" data-p="${P}ver">\n${esc(r.ver ?? '')}</textarea></label>
    <div class="oif">${btn('del:rituais:' + i, 'trash', 'Remover', 'danger')}${btn('oped:' + i, 'plus', 'Concluir', 'pri')}</div></div></div></div>`;
}
function opRituais() {
  const d = cur.data;
  const dtb = esc(d.campos?.dtb ?? '');
  return `<div class="odt"><div class="bxd"><small>DT dos rituais</small><b data-der="2" title="10 + LPE + Presença + bônus"></b></div><label class="bxd"><small>Bônus</small><input type="number" data-p="campos.dtb" value="${dtb}" aria-label="Bônus na DT dos rituais"></label></div>
  <div class="olist">${(d.rituais ??= []).map(opRit).join('') || '<p class="mut">Nenhum ritual ainda.</p>'}</div>
  <div class="oact">${btn('oppick:ritual', 'plus', 'Adicionar ritual', 'pri')}${btn('opblank:ritual', 'edit', 'Ritual em branco')}</div>`;
}

/* ---------- Corpo da ficha ---------- */
function opBody() {
  const d = cur.data, T = { itens: opItens, habs: opHabsTab, ataques: () => listTab(LS().find(l => l.k === 'ataques')), rituais: opRituais, info: () => (S.info || DI).map(([k, n]) => `<h3>${n}</h3><textarea rows="${k === 'notas' ? 8 : 4}" data-p="info.${k}">\n${esc(d.info[k])}</textarea>`).join('') };
  if (!OPTAB.includes(tab)) tab = 'itens';
  return `<div class="opsheet" id="sheet" data-sec="${opSec}" data-tab="${tab}">
  <button class="opsb" data-a="opmenu" aria-haspopup="dialog"><span id="opsl">${esc(OPSEC.find(s => s[0] === opSec)[1])}</span>${ico('chev')}</button>
  ${opHead()}
  <div class="opgrid"><div class="opl"><div data-op="notices" class="opnt" data-s="roda"></div>${opWheel()}${opRecursos()}${opDefesa()}</div>
  <div class="opmid"><div class="card" data-s="pericias"><h3>Perícias</h3><div class="opsk">${pericias()}</div></div></div>
  <div class="card opr" data-s="itens habs ataques rituais info"><div class="tabs optabs">${OPTAB.map(k => `<button class="${tab === k ? 'on' : ''}" data-a="opgo:${k}">${OPSEC.find(s => s[0] === k)[1]}</button>`).join('')}</div>
  ${OPTAB.map(k => `<div class="tp" data-k="${k}">${T[k]()}</div>`).join('')}</div></div></div>`;
}
const opMobile = () => matchMedia('(max-width:820px)').matches;
function opShow() {
  const r = document.querySelector('.opsheet'); if (!r) return;
  const mob = opMobile();
  r.querySelectorAll('[data-s]').forEach(e => e.hidden = mob && !e.dataset.s.split(' ').includes(opSec));
  r.querySelectorAll('.tp').forEach(e => e.hidden = mob ? e.dataset.k !== opSec : e.dataset.k !== tab);
  r.querySelectorAll('.optabs button').forEach(b => b.classList.toggle('on', b.dataset.a === 'opgo:' + tab));
  const l = r.querySelector('#opsl'); if (l) l.textContent = OPSEC.find(s => s[0] === opSec)[1];
  growAll();
}
matchMedia('(max-width:820px)').addEventListener?.('change', () => { if (typeof S !== 'undefined' && S?.pk === 'op1') opShow(); });

/* ---------- Números derivados (carga, limites por categoria) ---------- */
function opPer(d, nome) { const i = S.pericias.findIndex(p => p.n === nome), p = d.pericias?.[i] || {}; return { t: +p.t || 0, v: (+p.t || 0) + (+p.b || 0) }; }
function opCalc() {
  const d = cur.data, its = d.itens || [], lim = opLim(d), c = d.campos || {}, E = opEf(d), sob = opM(d) === 'sobrev', pat = opPat(d);
  const def = 10 + (+d.atributos.AGI || 0) + (+c.deq || 0) + (+c.dou || 0) + E.df, fo = opPer(d, 'Fortitude'), re = opPer(d, 'Reflexos');
  const set = (id, v, tip) => document.querySelectorAll(`[data-op=${id}]`).forEach(e => { e.textContent = v; if (tip !== undefined) e.title = tip; });
  set('defesa', def, E.df ? `Inclui +${E.df} de habilidades` : '');
  set('bloq', fo.t ? fo.v + (+c.bloqb || 0) : (+c.bloqb ? +c.bloqb : '—'), fo.t ? 'RD contra um ataque corpo a corpo (bônus de Fortitude + habilidades)' : 'Exige treinamento em Fortitude');
  set('esq', re.t ? def + re.v + (+c.esqb || 0) : (+c.esqb ? def + (+c.esqb) : '—'), re.t ? 'Defesa contra um ataque (Defesa + bônus de Reflexos + habilidades)' : 'Exige treinamento em Reflexos');
  document.querySelectorAll('.opsk select.tr').forEach(e => { e.dataset.t = e.value; });
  document.querySelectorAll('[data-bar]').forEach(e => {
    const r = d.recursos[e.dataset.bar]; if (!r) return;
    const m = +r.m || 0, p = m ? Math.max(0, Math.min(100, r.v / m * 100)) : 0, a = r.auto ? Math.max(0, (+r.a || 0) + (E[r.auto] || 0)) : 0;
    e.querySelector('.bf').style.width = p + '%'; e.querySelector('.bo').style.width = (m && a ? Math.min(100, a / m * 100) : 0) + '%';
    e.querySelector('.bt').textContent = `${r.v} / ${m}`; e.title = a ? `Inclui +${a} de bônus` : '';
  });
  const usado = its.reduce((s, it) => s + opNum(it.e) * Math.max(1, Math.floor(opNum(it.q)) || 1), 0), max = opCargaMax(d);
  document.querySelectorAll('[data-op=carga]').forEach(e => { e.textContent = `${opFmt(usado)} / ${max}`; e.classList.toggle('over', usado > max); });
  set('pat', pat ? pat.n : '—'); set('cred', pat ? pat.cr : '—');
  const nx = pat && OPD.patentes[OPD.patentes.indexOf(pat) + 1];
  set('nextpat', nx ? `Faltam ${nx.pp - opPP(d)} PP para ${nx.n}.` : pat ? 'Patente máxima.' : '');
  document.querySelectorAll('[data-op=chips]').forEach(box => {
    box.innerHTML = lim ? [1, 2, 3, 4].filter(n => lim[n - 1] || n === 1).map(n => {
      const cat = OPK[n], u = its.filter(it => opKn(it.c) === cat).reduce((s, it) => s + Math.max(1, Math.floor(opNum(it.q)) || 1), 0), mx = lim[n - 1];
      return `<span class="chip${u > mx ? ' over' : ''}">Cat. ${cat} <b>${u}/${mx}</b></span>`;
    }).join('') : '';
  });
  opNotesRender();
}
const opKn = c => String(c ?? '').trim().toUpperCase().replace(/^O$/, '0');

/* ---------- Reações a mudanças de campos ---------- */
function opInput(p, t) {
  const d = cur.data, c = d.campos;
  const re = p.match(/^(itens|rituais)\.(\d+)\.(\w+)$/);
  if (re) {
    const row = document.querySelector(`.oi[data-k="${re[1]}:${re[2]}"]`), it = d[re[1]][re[2]];
    if (it && re[1] === 'itens') opItemMan(it, re[3]);
    if (row && it) {
      row.querySelector('.oih').innerHTML = re[1] === 'itens' ? opHeadItem(it) : opHeadRit(it);
      if (re[1] === 'rituais') row.setAttribute('style', opElStyle(it.el));
    }
    return false;
  }
  if (p === 'campos.classe') {
    const cl = opCls(d);
    if (cl === 'Sobrevivente') c.modo = 'sobrev'; else if (c.modo === 'sobrev') c.modo = 'nex';
    const T = cl ? OPD.trilhas[cl].map(x => x.n) : [];
    if (c.trilha && !T.includes(c.trilha)) c.trilha = '';
    opSyncNow(); calc(); dirty(); sheet(); return true;
  }
  if (p === 'campos.modo') { opSyncNow(); calc(); dirty(); sheet(); return true; }
  if (p === 'campos.origem') { opSyncEvt(p, true); return false; }
  if (/^campos\.(nex|nvl|nexl|est|trilha)$/.test(p)) { opSyncEvt(p); return true; }
  if (/^atributos\.INT$/.test(p) || /^pericias\.\d+\.t$/.test(p)) { opNotesRender(); return false; }
  return false;
}

/* ---------- Ações ---------- */
const opClose = () => { document.getElementById('opm')?.remove(); document.body.style.overflow = ''; opCtx = null; opSk = null; };
function opGo(k) { if (OPTAB.includes(k)) tab = k; opSec = k; const r = document.querySelector('.opsheet'); if (r) { r.dataset.sec = opSec; r.dataset.tab = tab; } opClose(); opShow(); }
async function opAct(a, x, y, z) {
  if (!cur) return;
  const wr = () => canEdit(cur);
  if (a === 'opgo') return opGo(x);
  if (a === 'opmenu') return opMenu();
  if (a === 'opclose') return opClose();
  if (a === 'opx') {
    const k = x + ':' + y, row = document.querySelector(`.oi[data-k="${k}"]`);
    opOpen.has(k) ? opOpen.delete(k) : opOpen.add(k);
    row?.classList.toggle('open', opOpen.has(k)); row?.querySelector('.oih')?.setAttribute('aria-expanded', opOpen.has(k)); growAll(); return;
  }
  if (!wr()) return;
  if (a === 'oprv') {
    const r = cur.data.recursos[x]; if (!r) return;
    r.v = Math.max(0, Math.min(+r.m || 0 ? +r.m : 1e9, (+r.v || 0) + +y));
    const iv = document.querySelector(`[data-p="recursos.${x}.v"]`); if (iv) iv.value = r.v;
    calc(); dirty(); return;
  }
  if (opFxAct(a, x, y, z)) return;
  if (a === 'oppick') return opPicker(x, y);
  if (a === 'oped') { const k = 'rituais:' + x; opEdt.has(k) ? opEdt.delete(k) : (opEdt.add(k), opOpen.add(k)); const row = document.querySelector(`.oi[data-k="${k}"]`); row?.classList.toggle('edit', opEdt.has(k)); growAll(); return; }
  if (a === 'opblank') {
    const L = cur.data[x === 'item' ? 'itens' : 'rituais'] ??= [];
    L.push(x === 'item' ? { n: '', c: '', e: 1, q: 1, d: '' } : { n: '', el: 'Conhecimento', ci: '1º', ex: 'Padrão', al: '', alvo: '', du: '', rs: '', dc: '' });
    const k = (x === 'item' ? 'itens:' : 'rituais:') + (L.length - 1); opOpen.add(k); if (x !== 'item') opEdt.add(k);
    opClose(); dirty(); sheet(); document.querySelector(`.oi[data-k="${k}"]`)?.scrollIntoView({ block: 'center' }); return;
  }
  if (a === 'opadd') {
    if (x === 'hab' || x === 'mod') return opFxAdd(x, y);
    const src = x === 'item' ? OPD.itens[+y] : OPD.rituais[+y]; if (!src) return;
    const o = JSON.parse(JSON.stringify(src));
    if (x === 'item') { delete o.grp; o.q = 1; (cur.data.itens ??= []).push(o); }
    else { if (z && OPEL[z]) o.el = z; delete o.els; (cur.data.rituais ??= []).push(o); if (opCtx?.id) opAckNote(opCtx.id, 1); }
    dirty(); sheet();
    const t = document.getElementById('opt'); if (t) { t.textContent = `✓ ${src.n} adicionado`; t.classList.add('on'); }
    return;
  }
  if (a === 'opatk') {
    const it = cur.data.itens[x]; if (!it) return;
    (cur.data.ataques ??= []).push({ n: it.n, t: '', d: it.dano || '', x: [it.atq && 'Atq +' + it.atq, it.crit && 'Crít. ' + it.crit, it.alc && 'Alc. ' + it.alc, OPDMG[it.tp] || it.tp].filter(Boolean).join(' · ') });
    dirty(); sheet(); opGo('ataques'); return;
  }
}

/* ---------- Menu de seções (celular) e janelas de escolha ---------- */
function opModal(html, cls = '') {
  opClose();
  document.body.insertAdjacentHTML('beforeend', `<div class="md opmd ${cls}" id="opm">${html}</div>`);
  document.body.style.overflow = 'hidden';
}
function opMenu() {
  opModal(`<div class="mb opmb sm" role="dialog" aria-modal="true" aria-label="Seções da ficha"><div class="opmh"><h2>Seções</h2><button class="ico" data-a="opclose" aria-label="Fechar">${ico('x')}</button></div>
  <div class="opsecs">${OPSEC.map(([k, n]) => `<button class="${opSec === k ? 'on' : ''}" data-a="opgo:${k}">${n}</button>`).join('')}</div></div>`);
}
function opPicker(kind, y) {
  opF = { q: '', a: '', b: '', f: '' };
  if (kind === 'hab' || kind === 'mod') {
    if (kind === 'mod') opMi = +y;
    opModal(`<div class="mb opmb" role="dialog" aria-modal="true" aria-label="${kind === 'hab' ? 'Adicionar habilidade' : 'Modificar item'}" data-kind="${kind}"><div class="opmh"><h2>${kind === 'hab' ? 'Adicionar habilidade' : 'Modificações: ' + esc(cur.data.itens[opMi]?.n || 'item')}</h2><button class="ico" data-a="opclose" aria-label="Fechar">${ico('x')}</button></div>
    <div class="opmf"><input id="opq" type="search" placeholder="Buscar pelo nome ou texto…" autocomplete="off" aria-label="Buscar">${kind === 'hab' ? opHabFilters() : opModFilters()}</div>
    <div class="opml" id="opml">${kind === 'hab' ? opHabList() : opModList()}</div>
    <div class="opmfoot"><span id="opt" class="opt" role="status" aria-live="polite"></span>${btn('opclose', 'x', 'Fechar')}</div></div>`);
    document.getElementById('opq')?.focus(); return;
  }
  const it = kind === 'item';
  const sels = it
    ? `<select data-f="a" aria-label="Tipo"><option value="">Todos os tipos</option>${OPTP.map(t => `<option>${t}</option>`).join('')}</select><select data-f="f" aria-label="Livro"><option value="">Todos os livros</option><option>Livro Base</option><option>Sobrevivendo ao Horror</option></select>`
    : `<select data-f="a" aria-label="Elemento"><option value="">Todos os elementos</option>${OPELN.map(t => `<option>${t}</option>`).join('')}</select><select data-f="b" aria-label="Círculo"><option value="">Todos os círculos</option>${['1º', '2º', '3º', '4º'].map(t => `<option>${t}</option>`).join('')}</select><select data-f="f" aria-label="Livro"><option value="">Todos os livros</option><option>Livro Base</option><option>Sobrevivendo ao Horror</option></select>`;
  opModal(`<div class="mb opmb" role="dialog" aria-modal="true" aria-label="${it ? 'Adicionar item' : 'Adicionar ritual'}" data-kind="${kind}"><div class="opmh"><h2>${it ? 'Adicionar item' : 'Adicionar ritual'}</h2><button class="ico" data-a="opclose" aria-label="Fechar">${ico('x')}</button></div>
  <div class="opmf"><input id="opq" type="search" placeholder="Buscar pelo nome…" autocomplete="off" aria-label="Buscar">${sels}</div>
  <div class="opml" id="opml">${opList(kind)}</div>
  <div class="opmfoot"><span id="opt" class="opt" role="status" aria-live="polite"></span>${btn('opclose', 'x', 'Fechar')}</div></div>`);
  document.getElementById('opq')?.focus();
}
function opList(kind) {
  if (kind === 'hab') return opHabList();
  if (kind === 'mod') return opModList();
  const f = opF, q = opNorm(f.q);
  if (kind === 'item') {
    const rows = OPD.itens.map((o, i) => ({ o, i })).filter(({ o }) => (!f.a || o.t === f.a) && (!f.f || o.f === f.f) && (!q || opNorm(o.n + ' ' + (o.d || '')).includes(q)));
    if (!rows.length) return '<p class="mut">Nada encontrado.</p>';
    return OPTP.map(t => {
      const g = rows.filter(r => r.o.t === t).sort((a, b) => OPK.indexOf(a.o.c) - OPK.indexOf(b.o.c) || a.o.n.localeCompare(b.o.n, 'pt-BR'));
      if (!g.length) return '';
      return `<h3 class="opgh">${t} <small>(${g.length})</small></h3>` + g.map(({ o, i }) => {
        const ex = [o.grp, o.dano && `Dano ${o.dano}`, o.crit && `Crít. ${o.crit}`, o.alc && `Alc. ${o.alc}`, (OPDMG[o.tp] || o.tp), o.defesa && `Defesa +${o.defesa}`, o.el && o.el].filter(Boolean).join(' · ');
        return `<div class="opr1"><span class="kb">${o.c}</span><div class="opri"><b>${esc(o.n)}</b><small>${opFmt(o.e)} esp.${ex ? ' · ' + esc(ex) : ''}${o.f !== 'Livro Base' ? ' · SaH' : ''}</small>${o.d ? `<small class="opd">${esc(o.d)}</small>` : ''}</div><button class="pri" data-a="opadd:item:${i}" aria-label="Adicionar ${esc(o.n)}">${ico('plus')}</button></div>`;
      }).join('');
    }).join('');
  }
  const rows = OPD.rituais.map((o, i) => ({ o, i })).filter(({ o }) => (!f.a || (o.els || [o.el]).includes(f.a)) && (!f.b || o.ci === f.b) && (!f.f || o.f === f.f) && (!q || opNorm(o.n + ' ' + o.dc).includes(q)));
  if (!rows.length) return '<p class="mut">Nada encontrado.</p>';
  return OPELN.map(el => {
    const ge = rows.filter(r => (r.o.els || [r.o.el]).includes(el) && (!f.a || f.a === el));
    if (!ge.length) return '';
    return `<h3 class="opgh orit" style="${opElStyle(el)}"><span class="elc">${el}</span> <small>(${ge.length})</small></h3>` + ['1º', '2º', '3º', '4º'].map(c => {
      const g = ge.filter(r => r.o.ci === c).sort((a, b) => a.o.n.localeCompare(b.o.n, 'pt-BR'));
      if (!g.length) return '';
      return `<h4 class="opgc">${c} círculo</h4>` + g.map(({ o, i }) => `<div class="opr1 orit" style="${opElStyle(el)}"><div class="opri"><b>${esc(o.n)}</b><small>${[o.ex, o.al, o.dd].filter(Boolean).map(esc).join(' · ')}${o.els ? ' · à escolha do elemento' : ''}${o.f !== 'Livro Base' ? ' · SaH' : ''}</small><small class="opd">${esc(o.dc)}</small></div><button class="pri" data-a="opadd:ritual:${i}:${el}" aria-label="Adicionar ${esc(o.n)}">${ico('plus')}</button></div>`).join('');
    }).join('');
  }).join('');
}
document.addEventListener('input', e => {
  const t = e.target, m = document.getElementById('opm'); if (!m || !m.contains(t)) return;
  const kind = m.querySelector('[data-kind]')?.dataset.kind; if (!kind) return;
  if (t.id === 'opq') opF.q = t.value; else if (t.dataset.f) opF[t.dataset.f] = t.value; else return;
  document.getElementById('opml').innerHTML = opList(kind);
});
document.addEventListener('click', e => { if (e.target.id === 'opm') opClose(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') opClose();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('oih')) { e.preventDefault(); e.target.click(); }
});
