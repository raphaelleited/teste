/* Ordem Paranormal 1: habilidades, efeitos automáticos, avisos de evolução e modificações de itens.
   Depende de op-data.js, op-habs.js, systems.js, op.js e app.js (funções globais, usadas só em tempo de execução). */
const OPLR = 'Livro de Regras', OPSAH = 'Sobrevivendo ao Horror';
const opBk = f => f === OPLR ? 'Livro Base' : f;
const opUid = () => Math.random().toString(36).slice(2, 9);
const OPHCATS = ['Origem', 'Classe', 'Trilha', 'Poder de Combatente', 'Poder de Especialista', 'Poder de Ocultista', 'Poder Geral', 'Poder Paranormal'];
const OPALC = ['Pessoal', 'Curto', 'Médio', 'Longo', 'Extremo'];
const OPTN = { 0: 'Destreinado', 5: 'Treinado', 10: 'Veterano', 15: 'Expert' };
let OPHL = null, opCtx = null, opSk = null, opMi = -1, opSyncT = 0;
const OPHK = {}, OPMK = {};

/* ---------- Catálogo plano de habilidades (origens, classes, trilhas, poderes) ---------- */
function opHL() {
  if (OPHL) return OPHL;
  OPHL = [];
  const add = e => { OPHL.push(e); OPHK[e.k] = e; };
  OPH.o.forEach(o => add({ k: 'o|' + o.n, n: o.h, cat: 'Origem', sub: o.n, f: o.f, t: o.t, ef: o.ef, ch: o.ch }));
  for (const [c, v] of Object.entries(OPH.c)) for (const [n, t] of Object.entries(v.ab)) add({ k: `c|${c}|${n}`, n, cat: 'Classe', sub: c, f: c === 'Sobrevivente' ? OPSAH : OPLR, t });
  OPH.t.forEach(h => add({ k: `t|${h.tr}|${h.n}`, n: h.n, cat: 'Trilha', sub: h.cl, sub2: h.tr, x: h.x, f: h.f, t: h.t, ef: h.ef, ch: h.ch }));
  OPH.p.forEach(p => { const m = /^Poder Paranormal(?: \((.+)\))?$/.exec(p.g); add({ k: `p|${p.g}|${p.n}`, n: p.n, cat: m ? 'Poder Paranormal' : p.g, sub: m ? (m[1] || 'Sem elemento') : '', pr: p.pr, f: p.f, t: p.t, ef: p.ef, ch: p.ch }); });
  OPM.forEach(m => { OPMK[m.n] = m; });
  return OPHL;
}
const opNexEq = d => { const s = opStep(d); return opM(d) === 'sobrev' ? s + 1 : Math.min(99, (s + 1) * 5); };
const opLvTxt = lv => opM(cur.data) === 'sobrev' ? `${lv}º estágio` : opM(cur.data) === 'nivel' ? `nível ${Math.min(20, Math.ceil(lv / 5))}` : `NEX ${lv}%`;

/* ---------- Efeitos automáticos das habilidades ---------- */
function opEf(d) {
  opHL();
  const s = opStep(d), n = s + 1, E = { pv: 0, pe: 0, san: 0, df: 0, lpe: 0, lpeP: 0, per: {} };
  for (const h of d.habs || []) {
    const e = OPHK[h.k]?.ef; if (!e) continue;
    if (e.pv) E.pv += e.pv[0] + e.pv[1] * n;
    (e.pvs || []).forEach(([m, v]) => { if (s >= m) E.pv += v; });
    if (e.pe) E.pe += e.pe[2] === 'c' ? e.pe[0] + Math.floor(s / 2) : e.pe[2] === 'f' ? Math.floor(n / 2) : e.pe[0] + e.pe[1] * n;
    if (e.san) E.san += e.san[0] + e.san[1] * n;
    E.df += e.df || 0; E.lpe += e.lpe || 0; E.lpeP += e.lpeP || 0;
    for (const [k, v] of Object.entries(e.per || {})) E.per[k] = (E.per[k] || 0) + v;
  }
  return E;
}
const opEfPer = nm => (opEf(cur.data).per[nm] || 0);
const opLPE = d => opM(d) === 'sobrev' ? 1 : opStep(d) + 1 + opEf(d).lpe + (opEf(d).lpeP ? (+d.atributos.PRE || 0) : 0);
function opEfTxt(e) {
  if (!e) return '';
  const o = [], v = (a, nm, un) => { const [f, p] = a; return [f ? `+${f} ${nm}` : '', p ? `+${p} ${nm} por ${un}` : ''].filter(Boolean).join(', '); };
  if (e.pv) o.push(v(e.pv, 'PV', 'NEX/nível'));
  (e.pvs || []).forEach(([m, x]) => o.push(`+${x} PV a partir do ${m + 1}º estágio`));
  if (e.pe) o.push(e.pe[2] === 'c' ? '+1 PE e +1 a cada NEX ímpar (15%, 25%…)' : e.pe[2] === 'f' ? '+1 PE a cada 10% de NEX' : v(e.pe, 'PE', 'NEX/nível'));
  if (e.san) o.push(v(e.san, 'SAN', 'NEX/nível'));
  if (e.df) o.push(`+${e.df} Defesa`);
  if (e.lpe) o.push(`+${e.lpe} LPE`);
  if (e.lpeP) o.push('+Presença no LPE');
  Object.entries(e.per || {}).forEach(([k, x]) => o.push(`+${x} ${k}`));
  (e.tr || []).forEach(k => o.push(`treinado em ${k}`));
  return o.join(' · ');
}

/* ---------- O que a ficha tem direito a receber agora ---------- */
function opDue(d) {
  opHL();
  const c = d.campos || {}, cl = opCls(d), eq = opNexEq(d), sob = opM(d) === 'sobrev', keys = [], notes = [];
  const org = OPH.o.find(x => opNorm(x.n) === opNorm(c.origem)); if (org) keys.push('o|' + org.n);
  if (!cl) return { keys, notes };
  const prog = OPH.c[cl].prog, ab = OPH.c[cl].ab;
  for (const lv of Object.keys(prog).map(Number).sort((a, b) => a - b)) {
    if (lv > eq) break;
    for (const nm of prog[lv]) {
      if (nm === 'Habilidade de Trilha' || nm === 'Trilha') continue;
      if (nm === 'Aumento de Atributo') notes.push({ id: 'atr' + lv, lv, ty: 'atr', n: 1, txt: 'Aumento de Atributo: você tem +1 ponto para distribuir' });
      else if (nm === 'Grau de Treinamento') { const m = /igual a (\d) \+ Int/.exec(ab[nm] || ''); notes.push({ id: 'gr' + lv, lv, ty: 'grau', n: (m ? +m[1] : 3) + Math.max(0, +d.atributos.INT || 0), txt: 'Grau de Treinamento: aumente o grau de perícias treinadas' }); }
      else if (nm === 'Versatilidade') notes.push({ id: 'vs' + lv, lv, ty: 'poder', n: 1, cat: 'Poder de ' + cl, txt: `Versatilidade: escolha um poder de ${cl.toLowerCase()} ou o 1º poder de outra trilha` });
      else if (nm.startsWith('Poder de ')) notes.push({ id: 'pw' + lv, lv, ty: 'poder', n: 1, cat: nm, txt: nm + ' disponível' });
      else keys.push(`c|${cl}|${nm}`);
    }
  }
  if (cl === 'Ocultista') for (let s = 0; s <= opStep(d); s++) {
    const lv = Math.min(99, (s + 1) * 5);
    notes.push({ id: 'rit' + s, lv, ty: 'ritual', n: s ? 1 : 3, txt: s ? 'Escolhido pelo Outro Lado: aprenda 1 ritual de qualquer círculo' : 'Escolhido pelo Outro Lado: escolha 3 rituais de 1º círculo' });
  }
  const T = c.trilha ? OPH.t.filter(h => h.tr === c.trilha && h.cl === cl) : [];
  if (T.length) T.filter(h => h.x <= eq).forEach(h => keys.push(`t|${h.tr}|${h.n}`));
  else if (eq >= (sob ? 2 : 10)) notes.push({ id: 'trl', lv: sob ? 2 : 10, ty: 'trl', n: 1, dyn: 1, txt: 'Escolha a sua trilha' });
  return { keys, notes };
}
/* avisos que dependem das habilidades que o personagem já tem (escolher perícias, rituais, poderes) */
function opChNotes(d) {
  opHL();
  return (d.habs || []).flatMap(h => {
    const e = OPHK[h.k]; if (!e?.ch) return [];
    const [ty, v] = e.ch.split(':'), who = e.n;
    if (ty === 'pericia') return [{ id: 'ch' + h.id, hid: h.id, ty: 'pericia', n: +v, done: h.dn || 0, mode: h.k[0] === 'o' ? 'set' : 'up', txt: `${who}: escolha ${v} perícia${+v > 1 ? 's' : ''}` }];
    if (ty === 'ritual') return [{ id: 'ch' + h.id, hid: h.id, ty: 'ritual', n: +v, done: h.dn || 0, txt: `${who}: escolha ${v} ritual${+v > 1 ? 'is' : ''}` }];
    return [{ id: 'ch' + h.id, hid: h.id, ty: 'poder', cat: 'Poder Paranormal', n: 1, done: h.dn || 0, txt: `${who}: escolha um poder paranormal` }];
  });
}
function opNotes(d) {
  const c = d.campos || {}; if (!c.gv) return opChNotes(d).filter(n => n.done < n.n);
  const ack = c.ack || {};
  return [...opDue(d).notes.map(n => ({ ...n, done: ack[n.id] || 0 })), ...opChNotes(d)].filter(n => n.dyn || n.done < n.n);
}
function opNoteHTML(n) {
  const left = n.n - n.done, ok = n.ty === 'atr' ? 'Já distribuí' : 'Já escolhi';
  return `<div class="apn" role="status"><span>${esc(n.txt)}${n.n > 1 && n.done ? ` <small>(${left} restante${left > 1 ? 's' : ''})</small>` : ''}${n.lv ? ` <small class="mut">· ${opLvTxt(n.lv)}</small>` : ''}</span>${n.dyn ? '' : `<span class="apb">${n.ty === 'atr' ? '' : `<button class="pri" data-a="opnt:go:${n.id}">Escolher</button>`}<button data-a="opnt:ok:${n.id}">${ok}</button></span>`}</div>`;
}
function opNotesRender() {
  const box = document.querySelectorAll('[data-op=notices]'); if (!box.length) return;
  const l = canEdit(cur) ? opNotes(cur.data) : [], show = l.slice(0, 6);
  const h = show.map(opNoteHTML).join('') + (l.length > 6 ? `<p class="mut apm">+ ${l.length - 6} aviso${l.length - 6 > 1 ? 's' : ''} depois destes</p>` : '');
  box.forEach(e => { if (e._h !== h) { e.innerHTML = h; e._h = h; } });
}
function opAckNote(id, qtd) {
  const d = cur.data, h = (d.habs || []).find(x => 'ch' + x.id === id);
  if (h) h.dn = Math.min(99, (h.dn || 0) + qtd);
  else (d.campos.ack ??= {})[id] = (d.campos.ack[id] || 0) + qtd;
}

/* ---------- Sincronização: dá ao personagem o que ele já merece ---------- */
function opSync(d) {
  opHL();
  const c = d.campos ??= {}; d.habs ??= [];
  const { keys, notes } = opDue(d), eq = opNexEq(d);
  if (!c.gv) { c.gv = 1; c.ack ??= {}; notes.forEach(n => { if (n.lv < eq) c.ack[n.id] = n.n; }); }
  const hx = c.hx ??= [], want = keys.filter(k => OPHK[k] && !hx.includes(k));
  d.habs = d.habs.filter(h => !h.auto || want.includes(h.k));
  want.forEach(k => { if (!d.habs.some(h => h.k === k)) d.habs.push({ id: opUid(), k, auto: 1 }); });
  const og = OPH.o.find(x => opNorm(x.n) === opNorm(c.origem))?.n || '';
  if ((c.ogo || '') !== og) {
    (c.ogp || []).forEach(nm => { const i = S.pericias.findIndex(p => p.n === nm); if (i >= 0 && d.pericias[i]?.t === 5) d.pericias[i].t = 0; });
    c.ogp = []; c.ogo = og;
    (OPH.o.find(x => x.n === og)?.p || []).forEach(nm => { const i = S.pericias.findIndex(p => p.n === nm); if (i >= 0) { d.pericias[i] ??= {}; if (!(+d.pericias[i].t >= 5)) { d.pericias[i].t = 5; c.ogp.push(nm); } } });
  }
}
function opRefresh() {
  const r = document.querySelector('.opsheet'); if (!r) return;
  const sk = r.querySelector('.opsk'); if (sk) sk.innerHTML = pericias();
  const hb = r.querySelector('.tp[data-k="habs"]'); if (hb) hb.innerHTML = opHabsTab();
  const it = r.querySelector('.tp[data-k="itens"]'); if (it && !it.contains(document.activeElement)) it.innerHTML = opItens();
  calc(); perms(); opShow();
}
function opSyncEvt(p, soon) {
  const run = () => { opSync(cur.data); opRefresh(); dirty(); };
  if (soon) { clearTimeout(opSyncT); opSyncT = setTimeout(run, 600); } else run();
}

/* ---------- Aba Habilidades ---------- */
function opHabAdd(e, ctxId) {
  const d = cur.data; d.habs ??= [];
  if (e.ef && d.habs.some(h => h.k === e.k)) return false;
  const h = { id: opUid(), k: e.k };
  (e.ef?.tr || []).forEach(nm => { const i = S.pericias.findIndex(p => p.n === nm); if (i >= 0) { d.pericias[i] ??= {}; if (!(+d.pericias[i].t >= 5)) { d.pericias[i].t = 5; (h.tg ??= []).push(nm); } } });
  d.habs.push(h);
  d.campos.hx = (d.campos.hx || []).filter(k => k !== e.k);
  if (ctxId) opAckNote(ctxId, 1);
  return true;
}
const opHabKind = h => { const e = OPHK[h.k]; return !e ? 'Personalizadas' : e.cat === 'Origem' ? 'Origem' : e.cat === 'Classe' ? 'Classe' : e.cat === 'Trilha' ? 'Trilha' : 'Poderes'; };
function opHabCard(h) {
  const e = OPHK[h.k], k = 'habs:' + h.id, open = opOpen.has(k), i = cur.data.habs.indexOf(h);
  if (!e) return `<div class="oi${open ? ' open' : ''}" data-k="${k}"><div class="oih" role="button" tabindex="0" aria-expanded="${open}" data-a="opx:habs:${h.id}"><b class="oin">${esc(h.n) || 'Habilidade sem nome'}</b><small class="oie">personalizada</small><span class="chev">${ico('chev')}</span></div>
  <div class="oib"><label class="fl"><small>Nome</small><textarea rows="1" data-p="habs.${i}.n" placeholder="Nome da habilidade">\n${esc(h.n)}</textarea></label><label class="fl"><small>Descrição</small><textarea rows="3" data-p="habs.${i}.d" placeholder="Descrição, custo, alcance…">\n${esc(h.d)}</textarea></label>
  <div class="oif"><span></span>${btn('ophdel:' + h.id, 'trash', 'Remover', 'danger')}</div></div></div>`;
  const tag = e.cat === 'Trilha' ? `${e.sub2} · ${opLvTxt(e.x)}` : e.cat === 'Origem' ? e.sub : e.cat === 'Classe' ? e.sub : e.cat + (e.sub ? ' · ' + e.sub : '');
  const ef = opEfTxt(e.ef);
  return `<div class="oi${open ? ' open' : ''}" data-k="${k}"><div class="oih" role="button" tabindex="0" aria-expanded="${open}" data-a="opx:habs:${h.id}"><b class="oin">${esc(e.n)}</b><small class="oie">${esc(tag)}${h.auto ? ' · automática' : ''}</small><span class="chev">${ico('chev')}</span></div>
  <div class="oib"><p class="hbd">${esc(e.t)}</p>${e.pr ? `<p class="hbm"><b>Pré-requisito:</b> ${esc(e.pr)}</p>` : ''}${ef ? `<p class="hbm hbe"><b>Efeito automático:</b> ${esc(ef)}</p>` : ''}
  <div class="oif"><small class="mut">${esc(opBk(e.f))}</small>${btn('ophdel:' + h.id, 'trash', 'Remover', 'danger')}</div></div></div>`;
}
function opHabsTab() {
  const d = cur.data; d.habs ??= []; d.habs.forEach(h => { h.id ||= opUid(); }); opHL();
  const G = ['Origem', 'Classe', 'Trilha', 'Poderes', 'Personalizadas'];
  const body = G.map(g => { const l = d.habs.filter(h => opHabKind(h) === g); return l.length ? `<h3 class="opgh">${g} <small>(${l.length})</small></h3>` + l.map(opHabCard).join('') : ''; }).join('');
  return `<div data-op="notices"></div>${body || '<p class="mut">Nenhuma habilidade ainda. Escolha a origem, a classe e a trilha, ou adicione manualmente.</p>'}
  <div class="oact">${btn('oppick:hab', 'plus', 'Adicionar habilidade', 'pri')}${btn('ophblank', 'edit', 'Habilidade em branco')}${(d.campos.hx || []).length ? btn('ophrest', 'plus', 'Restaurar automáticas removidas') : ''}</div>`;
}

/* ---------- Janela: adicionar habilidade ---------- */
function opHabFilters() {
  return `<select data-f="a" aria-label="Categoria"><option value="">Todas as categorias</option>${OPHCATS.map(t => `<option${opF.a === t ? ' selected' : ''}>${t}</option>`).join('')}</select>
  <select data-f="f" aria-label="Livro"><option value="">Todos os livros</option><option>Livro Base</option><option>Sobrevivendo ao Horror</option></select>`;
}
function opHabList() {
  opHL();
  const f = opF, q = opNorm(f.q);
  const rows = OPHL.map((e, i) => ({ e, i })).filter(({ e }) => (!f.a || e.cat === f.a) && (!f.f || opBk(e.f) === f.f) && (!q || opNorm(e.n + ' ' + e.sub + ' ' + (e.sub2 || '') + ' ' + e.t).includes(q)));
  if (!rows.length) return '<p class="mut">Nada encontrado.</p>';
  const have = new Set((cur.data.habs || []).map(h => h.k));
  const row = ({ e, i }, tag) => `<div class="opr1"><div class="opri"><b>${esc(e.n)}</b><small>${esc(tag)}${e.pr ? ' · Pré-req.: ' + esc(e.pr) : ''}${have.has(e.k) ? ' · já adicionada' : ''}</small>${e.ef ? `<small class="hbe">⚙ ${esc(opEfTxt(e.ef))}</small>` : ''}<small class="opd">${esc(e.t)}</small></div><button class="pri" data-a="opadd:hab:${i}" aria-label="Adicionar ${esc(e.n)}">${ico('plus')}</button></div>`;
  const out = [];
  for (const bk of ['Livro Base', 'Sobrevivendo ao Horror']) {
    const rb = rows.filter(r => opBk(r.e.f) === bk); if (!rb.length) continue;
    out.push(`<h2 class="opgb">${bk} <small>(${rb.length})</small></h2>`);
    for (const cat of OPHCATS) {
      const rc = rb.filter(r => r.e.cat === cat); if (!rc.length) continue;
      out.push(`<h3 class="opgh">${cat} <small>(${rc.length})</small></h3>`);
      const subs = [...new Set(rc.map(r => cat === 'Trilha' ? r.e.sub + ' › ' + r.e.sub2 : r.e.sub))];
      if (cat === 'Origem') rc.sort((a, b) => a.e.sub.localeCompare(b.e.sub, 'pt-BR'));
      if (cat === 'Trilha') { subs.sort((a, b) => a.localeCompare(b, 'pt-BR')); }
      if (cat === 'Trilha' || cat === 'Poder Paranormal') {
        (cat === 'Trilha' ? subs : ['Conhecimento', 'Energia', 'Morte', 'Sangue', 'Sem elemento']).forEach(sg => {
          const g = rc.filter(r => (cat === 'Trilha' ? r.e.sub + ' › ' + r.e.sub2 : r.e.sub) === sg); if (!g.length) return;
          out.push(`<h4 class="opgc">${esc(sg)}</h4>`);
          g.sort((a, b) => cat === 'Trilha' ? a.e.x - b.e.x : a.e.n.localeCompare(b.e.n, 'pt-BR')).forEach(r => out.push(row(r, cat === 'Trilha' ? opLvTxtG(r.e.x, r.e.sub) : sg === 'Sem elemento' ? 'Poder paranormal' : 'Poder de ' + sg)));
        });
      } else {
        if (cat !== 'Origem') rc.sort((a, b) => a.e.sub.localeCompare(b.e.sub, 'pt-BR') || a.e.n.localeCompare(b.e.n, 'pt-BR'));
        rc.forEach(r => out.push(row(r, cat === 'Origem' ? 'Origem: ' + r.e.sub : cat === 'Classe' ? r.e.sub : '')));
      }
    }
  }
  return out.join('');
}
const opLvTxtG = (x, cl) => cl === 'Sobrevivente' ? `${x}º estágio` : `NEX ${x}%`;

/* ---------- Janela: modificações de itens ---------- */
function opModGs(it) {
  const t = it.t, fogo = /fogo/i.test(it.grp || '') || it.tp === 'B';
  if (t === 'Arma') return /corpo a corpo|disparo/i.test(it.grp || '') && !fogo ? ['Arma'] : ['Arma', 'Arma de fogo'];
  if (t === 'Munição') return ['Munição'];
  if (t === 'Proteção') return ['Proteção'];
  if (t === 'Acessório') return ['Acessório'];
  return ['Arma', 'Arma de fogo', 'Munição', 'Proteção', 'Acessório'];
}
function opMEfTxt(m) {
  const e = m.ef || {}, o = [`+${m.mald ? 'II' : 'I'} na categoria`];
  if (e.atq) o.push(`+${e.atq} ataque`); if (e.dano) o.push(`+${e.dano} dano`); if (e.dado) o.push('+1 dado de dano'); if (e.extra) o.push(`+${e.extra} de dano`);
  if (e.marg) o.push(`+${e.marg} margem de ameaça`); if (e.mult) o.push(`+${e.mult} multiplicador`); if (e.alc) o.push('+1 categoria de alcance');
  if (e.df) o.push(`+${e.df} Defesa`); if (e.rd) o.push(`RD ${e.rd}`); if (e.esp) o.push(`${e.esp > 0 ? '+' : '−'}${Math.abs(e.esp)} espaço`);
  return o.join(' · ');
}
function opModList() {
  opHL();
  const it = cur.data.itens[opMi]; if (!it) return '<p class="mut">Item não encontrado.</p>';
  const f = opF, q = opNorm(f.q), gs = opModGs(it), has = new Set(it.mods || []);
  const rows = OPM.filter(m => gs.includes(m.g) && (f.a === 'p' ? m.mald : f.a === 'n' ? !m.mald : true) && (!f.b || m.el === f.b) && (!q || opNorm(m.n + ' ' + m.t).includes(q)));
  if (!rows.length) return '<p class="mut">Nada encontrado.</p>';
  const out = [];
  for (const mald of [0, 1]) {
    const rm = rows.filter(m => !!m.mald === !!mald); if (!rm.length) continue;
    out.push(`<h2 class="opgb">${mald ? 'Modificações paranormais (maldições)' : 'Modificações'} <small>(${rm.length})</small></h2>`);
    for (const g of gs) {
      const rg = rm.filter(m => m.g === g); if (!rg.length) continue;
      out.push(`<h3 class="opgh">${g}</h3>`);
      rg.sort((a, b) => (a.el || '').localeCompare(b.el || '') || a.n.localeCompare(b.n, 'pt-BR')).forEach(m => out.push(`<div class="opr1"${m.el ? ` style="${opElStyle(m.el)}"` : ''}><div class="opri"><b>${esc(m.n)}${m.el && m.el !== 'Varia' ? ` <span class="elc">${esc(m.el)}</span>` : ''}</b><small>${esc(opMEfTxt(m))}${has.has(m.n) ? ' · já aplicada' : ''}</small><small class="opd">${esc(m.t)}</small></div><button class="pri" data-a="opadd:mod:${OPM.indexOf(m)}" aria-label="Aplicar ${esc(m.n)}">${ico('plus')}</button></div>`));
    }
  }
  return out.join('');
}
function opModFilters() {
  return `<select data-f="a" aria-label="Tipo"><option value="">Normais e paranormais</option><option value="n">Só normais</option><option value="p">Só paranormais</option></select><select data-f="b" aria-label="Elemento"><option value="">Todos os elementos</option>${['Conhecimento', 'Energia', 'Morte', 'Sangue'].map(t => `<option>${t}</option>`).join('')}</select>`;
}

/* ---------- Efeito das modificações no item ---------- */
function opCrit(base, marg, mult) {
  const m = /^\s*(\d+)?\s*\/?\s*(?:x\s*(\d+))?\s*$/i.exec(String(base ?? '')); if (!m) return base;
  let th = m[1] ? +m[1] : 20, mu = m[2] ? +m[2] : 2; th = Math.max(2, th - marg); mu += mult;
  return th >= 20 ? `x${mu}` : mu === 2 ? `${th}` : `${th}/x${mu}`;
}
const opModSum = it => (it.mods || []).map(n => OPMK[n]).filter(Boolean);
function opItemFx(it) {
  opHL();
  const M = opModSum(it), man = it.man || {}, F = ['c', 'e', 'dano', 'crit', 'alc', 'defesa'];
  if (!M.length) { if (it.base) { F.forEach(f => { if (!man[f]) { if (f in it.base && it.base[f] !== undefined) it[f] = it.base[f]; else if (f === 'defesa') delete it.defesa; } }); delete it.base; delete it.man; delete it.atq; } return; }
  const B = it.base ??= { c: it.c, e: it.e, dano: it.dano, crit: it.crit, alc: it.alc, defesa: it.defesa };
  const S_ = k => M.reduce((s, m) => s + (m.ef?.[k] || 0), 0), inc = M.reduce((s, m) => s + (m.mald ? 2 : 1), 0);
  if (!man.c && B.c !== undefined && B.c !== '') { const i = OPK.indexOf(String(B.c)); if (i >= 0) it.c = OPK[Math.min(4, i + inc)]; }
  if (!man.e) it.e = Math.max(0, opNum(B.e) + S_('esp'));
  if (!man.dano && B.dano) {
    let dn = String(B.dano); const dd = S_('dado'), pl = S_('dano'), ex = M.map(m => m.ef?.extra).filter(Boolean);
    if (dd) dn = dn.replace(/(\d+)d(\d+)/g, (_, a, b) => (+a + dd) + 'd' + b);
    if (pl) dn += ` +${pl}`; if (ex.length) dn += ' +' + ex.join(' +');
    it.dano = dn;
  }
  if (!man.crit && B.crit && (S_('marg') || S_('mult'))) it.crit = opCrit(B.crit, S_('marg'), S_('mult'));
  if (!man.alc && B.alc && S_('alc')) it.alc = OPALC[Math.min(4, Math.max(0, OPALC.indexOf(B.alc)) + S_('alc'))] || B.alc;
  if (!man.defesa && (B.defesa !== undefined || S_('df'))) { if (B.defesa !== undefined || it.t === 'Proteção') it.defesa = (+B.defesa || 0) + S_('df'); }
  it.atq = S_('atq') || undefined; if (!it.atq) delete it.atq;
}
function opItemMan(it, f) {
  if (!it.mods?.length || !it.base) return;
  const M = opModSum(it), inc = M.reduce((s, m) => s + (m.mald ? 2 : 1), 0), esp = M.reduce((s, m) => s + (m.ef?.esp || 0), 0);
  if (f === 'c') { const i = OPK.indexOf(String(it.c)); it.base.c = i >= 0 ? OPK[Math.max(0, i - inc)] : it.c; }
  else if (f === 'e') it.base.e = Math.max(0, opNum(it.e) - esp);
  else if (['dano', 'crit', 'alc', 'defesa'].includes(f)) (it.man ??= {})[f] = 1;
}

/* ---------- Janela: escolher perícias (origem, treinamento, grau) ---------- */
const opNextT = (t, eq, set) => set ? Math.max(t, 5) : t < 5 ? 5 : t === 5 ? (eq >= 35 ? 10 : 5) : t === 10 ? (eq >= 70 ? 15 : 10) : 15;
function opSkillModal(n) {
  const d = cur.data, eq = opNexEq(d), set = n.mode === 'set', left = n.n - n.done;
  const sk = { id: n.id, left, set, grau: n.ty === 'grau' };
  const dup = {}; S.pericias.forEach(p => dup[p.n] = (dup[p.n] || 0) + 1);
  const rows = S.pericias.map((p, i) => {
    const t = +d.pericias[i]?.t || 0, nx = opNextT(t, eq, set);
    if (nx <= t || (sk.grau && !t)) return '';
    const lab = p.n + (dup[p.n] > 1 ? ` (${d.pericias[i]?.e || (S.pericias.slice(0, i).filter(x => x.n === p.n).length + 1)})` : '');
    return `<label class="opr1 opsk1"><input type="checkbox" data-ski="${i}"><div class="opri"><b>${esc(lab)}</b><small>${OPTN[t]} → ${OPTN[nx]}</small></div></label>`;
  }).join('');
  opModal(`<div class="mb opmb sm" role="dialog" aria-modal="true" aria-label="Escolher perícias"><div class="opmh"><h2>${n.ty === 'grau' ? 'Grau de treinamento' : 'Escolher perícias'}</h2><button class="ico" data-a="opclose" aria-label="Fechar">${ico('x')}</button></div>
  <p class="mut">Marque até <b>${left}</b> perícia${left > 1 ? 's' : ''}.</p><div class="opml" id="opml">${rows || '<p class="mut">Nenhuma perícia disponível para esta escolha.</p>'}</div>
  <div class="opmfoot"><span id="opt" class="opt" role="status" aria-live="polite"></span>${btn('opsk:ok', 'plus', 'Confirmar', 'pri')}</div></div>`);
  opSk = sk;
}
function opSkillOk() {
  if (!opSk) return;
  const d = cur.data, eq = opNexEq(d), box = [...document.querySelectorAll('#opm [data-ski]:checked')], t = document.getElementById('opt');
  if (!box.length) { if (t) { t.textContent = 'Marque ao menos uma perícia.'; t.classList.add('on'); } return; }
  if (box.length > opSk.left) { if (t) { t.textContent = `Marque no máximo ${opSk.left}.`; t.classList.add('on'); } return; }
  box.forEach(b => { const i = +b.dataset.ski; d.pericias[i] ??= {}; d.pericias[i].t = opNextT(+d.pericias[i].t || 0, eq, opSk.set); });
  opAckNote(opSk.id, box.length); opSk = null; opClose(); opRefresh(); dirty();
}

/* ---------- Ações novas ---------- */
function opFxAct(a, x, y, z) {
  const d = cur.data;
  if (a === 'opnt') {
    const n = opNotes(d).find(v => v.id === y); if (!n) return true;
    if (x === 'ok') { opAckNote(y, n.n - n.done); opRefresh(); dirty(); return true; }
    if (n.ty === 'pericia' || n.ty === 'grau') { opSkillModal(n); return true; }
    if (n.ty === 'ritual') { opPicker('ritual'); opCtx = { id: y }; return true; }
    if (n.ty === 'poder') { opPicker('hab'); opF.a = n.cat || ''; const s = document.querySelector('#opm [data-f="a"]'); if (s) s.value = opF.a; document.getElementById('opml').innerHTML = opHabList(); opCtx = { id: y }; return true; }
    return true;
  }
  if (a === 'opsk') { opSkillOk(); return true; }
  if (a === 'ophdel') {
    const i = d.habs.findIndex(h => h.id === x); if (i < 0) return true;
    const h = d.habs[i];
    if (h.auto) (d.campos.hx ??= []).push(h.k);
    (h.tg || []).forEach(nm => { const j = S.pericias.findIndex(p => p.n === nm); if (j >= 0 && d.pericias[j]?.t === 5) d.pericias[j].t = 0; });
    d.habs.splice(i, 1); opOpen.delete('habs:' + x); opRefresh(); dirty(); return true;
  }
  if (a === 'ophblank') { const h = { id: opUid(), n: '', d: '' }; (d.habs ??= []).push(h); opOpen.add('habs:' + h.id); opRefresh(); dirty(); return true; }
  if (a === 'ophrest') { d.campos.hx = []; opSync(d); opRefresh(); dirty(); return true; }
  if (a === 'opmd') { // opmd:rm:itemIdx:modIdx
    const it = d.itens[+y]; if (!it) return true;
    it.mods.splice(+z, 1); if (!it.mods.length) delete it.mods;
    opItemFx(it); dirty(); sheet(); return true;
  }
  if (a === 'opdeq') { const it = d.itens[+x]; if (it && it.defesa != null) { d.campos.deq = +it.defesa || 0; dirty(); sheet(); } return true; }
  return false;
}
function opFxAdd(kind, i) {
  const t = document.getElementById('opt'), say = s => { if (t) { t.textContent = s; t.classList.add('on'); } };
  if (kind === 'hab') {
    const e = opHL()[+i]; if (!e) return;
    if (!opHabAdd(e, opCtx?.id)) return say(`${e.n} já está na ficha`);
    dirty(); opRefresh(); say(`✓ ${e.n} adicionada`);
    document.getElementById('opml').innerHTML = opHabList(); return;
  }
  const m = OPM[+i], it = cur.data.itens[opMi]; if (!m || !it) return;
  if ((it.mods || []).includes(m.n)) return say(`${m.n} já foi aplicada`);
  (it.mods ??= []).push(m.n); opItemFx(it); dirty(); sheet(); say(`✓ ${m.n} aplicada`);
  document.getElementById('opml').innerHTML = opModList();
}
