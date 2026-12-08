/* O LIMIAR - perfis personalizáveis, amigos e fotos.
   Usa globais do app.js apenas dentro de funções (ME, NOMES, META, BASE, C, api, token, esc, btn, ico, showCamp...). */

let PX = {};                       // dados visíveis dos perfis: { id: { id, avatar_url, cor } }
const FOTOS = () => BASE + '/storage/v1/object/public/avatares/';
const okUrl = u => typeof u === 'string' && u.startsWith(FOTOS());
const okCor = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const okLink = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch (_) { return false; } };
const CORES = ['#7d96e8', '#bd93f9', '#c8423a', '#e08a3c', '#d4b13a', '#3a8f4f', '#2fa3a3', '#d6639a'];
const lumi = h => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const acStyle = c => okCor(c) ? `--ac:${c};--acfg:${lumi(c) > .35 ? '#101218' : '#fff'};` : '';
const inicial = id => String(NOMES[id] || '?').trim().charAt(0).toUpperCase() || '?';
const avHTML = (id, tam = '') => {
  const p = PX[id], st = okCor(p?.cor) ? ` style="--pc:${p.cor}"` : '';
  return okUrl(p?.avatar_url) ? `<img class="av ${tam}" src="${esc(p.avatar_url)}" alt=""${st}>` : `<span class="av ${tam}"${st} aria-hidden="true">${esc(inicial(id))}</span>`;
};
const gk = k => (typeof META !== 'undefined' && META[k]) ? META[k].nome : (k === 'custom' ? 'Personalizado' : k);
const mesAno = d => { try { return new Date(d).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); } catch (_) { return ''; } };

const P = { id: null, ret: 'camp', edit: false, d: null, ex: null, amz: [], found: null, busca: '' };

/* ---------- Abrir / voltar ---------- */
P.open = async function (id) {
  if (id === 'me') id = ME.id;
  if (typeof G !== 'undefined') await G.flush();
  if (cur && view === 'sheet') { clearTimeout(sv); await save(); }
  if (view !== 'perfil') P.ret = view === 'sheet' ? (from === 'mesa' ? 'mesa' : 'pers') : view === 'mesa' ? 'mesa' : view === 'pers' ? 'pers' : 'camp';
  P.id = id; P.edit = false; P.found = null; P.busca = '';
  reset(); view = 'perfil'; setNav('perfil'); closeCrop();
  app.innerHTML = '<p class="mut">Carregando perfil…</p>';
  try { await P.load(); P.draw(); } catch (e) {
    app.innerHTML = `<div class="bar">${btn('pf:back', 'back', 'Voltar')}</div><div class="card"><p>${esc(e.message)}</p><p class="mut">Se esta é a primeira vez usando perfis, rode o arquivo <b>supabase-perfis.sql</b> no SQL Editor do Supabase.</p></div>`;
  }
};
P.back = async function () {
  closeCrop(); P.revoga();
  if (P.ret === 'mesa' && M) await abrirMesa(M); else if (P.ret === 'pers') await showPers(); else await showCamp();
};
P.load = async function () {
  const id = P.id, me = id === ME.id;
  const [pn] = await api('GET', 'perfis', 'id=eq.' + id + '&select=*'); if (!pn) throw new Error('Perfil não encontrado.');
  NOMES[id] = pn.nome;
  const [ex] = await api('GET', 'perfis_ext', 'id=eq.' + id + '&select=*');
  P.ex = ex || null; if (ex) PX[id] = { id, avatar_url: ex.avatar_url, cor: ex.cor };
  P.amz = await api('GET', 'amizades', 'select=*');
  P.st = await api('POST', 'rpc/perfil_stats', '', { alvo: id });            // null = perfil que não posso ver
  P.vis = me || P.st != null;
  P.comuns = me ? [] : (P.vis ? await api('POST', 'rpc/mesas_comuns', '', { alvo: id }) : []);
  P.fichas = P.vis ? await api('GET', 'personagens', 'owner=eq.' + id + '&select=id,nome,sistema,data,mesa_id&order=created_at.asc') : [];
  if (me) { if (!MESAS.length) await loadMesas(); }
};

/* ---------- Amizade ---------- */
const amzCom = id => P.amz.find(a => (a.de === ME.id && a.para === id) || (a.de === id && a.para === ME.id));
const amzBtn = id => {
  const a = amzCom(id);
  if (!a) return btn('pf:amz:add:' + id, 'plus', 'Adicionar amigo', 'pri');
  if (a.status === 'aceita') return btn('pf:amz:del:' + id, 'x', 'Amigos · desfazer');
  if (a.de === ME.id) return btn('pf:amz:del:' + id, 'x', 'Pedido enviado · cancelar');
  return btn('pf:amz:ok:' + id, 'plus', 'Aceitar pedido', 'pri') + btn('pf:amz:del:' + id, 'x', 'Recusar');
};
async function amzAct(act, id) {
  if (act === 'add') { const rev = P.amz.find(a => a.de === id && a.para === ME.id); if (rev) await api('PATCH', 'amizades', `de=eq.${id}&para=eq.${ME.id}`, { status: 'aceita' }); else await api('POST', 'amizades', '', { para: id }); }
  else if (act === 'ok') await api('PATCH', 'amizades', `de=eq.${id}&para=eq.${ME.id}`, { status: 'aceita' });
  else if (act === 'del') { await api('DELETE', 'amizades', `or=(and(de.eq.${ME.id},para.eq.${id}),and(de.eq.${id},para.eq.${ME.id}))`); }
  P.amz = await api('GET', 'amizades', 'select=*');
}
const pessoaLinha = (id, extra = '') => `<div class="pp"><button class="pl" data-a="pf:open:${id}">${avHTML(id, 'avs')}<span>${esc(NOMES[id] || 'Jogador')}</span></button>${extra}</div>`;

/* ---------- Tela de perfil (leitura) ---------- */
P.draw = function () { P.edit ? P.drawEdit() : P.drawView(); };
P.drawView = function () {
  const id = P.id, me = id === ME.id, ex = P.ex || {}, cor = okCor(ex.cor) ? ex.cor : '', nome = NOMES[id] || 'Jogador';
  const banner = okUrl(ex.banner_url) ? `<img src="${esc(ex.banner_url)}" alt="">` : '';
  const links = (Array.isArray(ex.links) ? ex.links : []).filter(l => l && okLink(l.u)).slice(0, 4);
  const sist = ex.sistema_fav ? `<span class="chip">${esc(gk(ex.sistema_fav))}</span>` : '';
  const visTxt = { campanhas: 'Visível para campanhas em comum e amigos', publico: 'Visível para qualquer usuário logado', privado: 'Privado' }[ex.visibilidade || 'campanhas'];
  const dest = ex.destaque && ex.destaque.nome ? `<div class="card"><h3>Personagem em destaque</h3><div class="pc" style="cursor:default">${okUrl(ex.destaque.foto) ? `<img class="foto" src="${esc(ex.destaque.foto)}" alt="">` : ex.destaque.avatar ? `<img src="img/tokens/${esc(ex.destaque.avatar)}.png" alt="">` : '<div class="ph"></div>'}<div><b>${esc(ex.destaque.nome)}</b><br><small>${esc([gk(ex.destaque.sistema), ex.destaque.classe].filter(Boolean).join(' · '))}</small></div></div></div>` : '';
  const s = P.st, tot = s ? Object.values(s.sistemas || {}).reduce((a, b) => a + b, 0) : 0;
  const stats = s ? `<div class="card"><h3>Estatísticas</h3><div class="stt"><div><b>${s.fichas}</b><small>${s.fichas === 1 ? 'ficha' : 'fichas'}</small></div><div><b>${s.jogo}</b><small>jogando</small></div><div><b>${s.mestre}</b><small>mestrando</small></div></div>
    ${tot ? `<div style="margin-top:14px">${Object.entries(s.sistemas).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<div class="sbar"><small>${esc(gk(k))}</small><i><u style="width:${Math.round(n / tot * 100)}%"></u></i><small>${n}</small></div>`).join('')}</div>` : ''}
    ${s.desde ? `<small class="mut" style="display:block;margin-top:12px">Membro desde ${esc(mesAno(s.desde))}</small>` : ''}</div>` : '';
  const camps = me ? MESAS : P.comuns;
  const campsH = camps.length ? `<div class="card"><h3>${me ? 'Minhas campanhas' : 'Campanhas em comum'}</h3><div class="chips">${camps.map(m => `<span class="chip">${esc(m.nome)}${(me ? m.owner === ME.id : m.mestre) ? ' · mestre' : ''}</span>`).join('')}</div></div>` : '';
  const fich = P.fichas.length ? `<div class="card"><h3>${me ? 'Minhas fichas' : 'Fichas que você pode ver'}</h3><div class="cards">${P.fichas.map(c => `<div class="pc" style="cursor:default;margin:0">${c.data?.avatar ? `<img src="img/tokens/${esc(c.data.avatar)}.png" alt="">` : '<div class="ph"></div>'}<div><b>${esc(c.nome)}</b><br><small>${esc([gk(c.sistema), c.data?.campos?.classe].filter(Boolean).join(' · '))}</small></div></div>`).join('')}</div></div>` : '';
  let amigos = '';
  if (me) {
    const ac = P.amz.filter(a => a.status === 'aceita').map(a => a.de === ME.id ? a.para : a.de), rec = P.amz.filter(a => a.status === 'pendente' && a.para === ME.id), env = P.amz.filter(a => a.status === 'pendente' && a.de === ME.id);
    amigos = `<div class="card"><h3>Amigos</h3>
      ${rec.length ? `<small class="mut">Pedidos recebidos</small>${rec.map(a => pessoaLinha(a.de, btn('pf:amz:ok:' + a.de, 'plus', 'Aceitar', 'pri') + btn('pf:amz:del:' + a.de, 'x', '', 'ico', 'Recusar'))).join('')}` : ''}
      ${ac.length ? ac.map(i => pessoaLinha(i, btn('pf:amz:del:' + i, 'x', '', 'ico', 'Desfazer amizade'))).join('') : '<p class="mut" style="margin:0 0 10px">Você ainda não tem amigos adicionados.</p>'}
      ${env.length ? `<small class="mut" style="display:block;margin-top:10px">Pedidos enviados</small>${env.map(a => pessoaLinha(a.para, btn('pf:amz:del:' + a.para, 'x', '', 'ico', 'Cancelar pedido'))).join('')}` : ''}
      <div class="row" style="margin:14px 0 0"><input id="pf-busca" placeholder="Buscar jogador pelo nome" aria-label="Buscar jogador pelo nome" value="${esc(P.busca)}">${btn('pf:busca', 'user', 'Buscar')}</div>
      ${P.found ? (P.found.length ? P.found.map(f => pessoaLinha(f.id, amzCom(f.id) ? `<small class="mut">${amzCom(f.id).status === 'aceita' ? 'Amigos' : 'Pendente'}</small>` : btn('pf:amz:add:' + f.id, 'plus', 'Adicionar', 'pri'))).join('') : '<p class="mut" style="margin:10px 0 0">Ninguém encontrado.</p>') : ''}</div>`;
  }
  app.innerHTML = `<div class="bar">${btn('pf:back', 'back', 'Voltar')}</div>
  <div class="prf" style="${acStyle(cor)}"><div class="pbn">${banner}</div>
    <div class="phd">${avHTML(id, 'avl')}<div class="pnm2"><h2>${esc(nome)}</h2>${ex.pronomes ? `<small class="mut">${esc(ex.pronomes)}</small>` : ''}</div>
    <div class="pact">${me ? btn('pf:edit', 'edit', 'Editar perfil', 'pri') : amzBtn(id)}</div></div>
    ${P.vis ? `${ex.bio ? `<p class="pbio">${esc(ex.bio)}</p>` : me ? '<p class="mut">Você ainda não escreveu uma bio. Clique em “Editar perfil”.</p>' : ''}
    <div class="chips" style="margin-bottom:16px">${sist}${links.map(l => `<a class="chip" href="${esc(l.u)}" target="_blank" rel="noopener noreferrer nofollow">${esc(l.t || l.u.replace(/^https?:\/\//, '').slice(0, 30))}</a>`).join('')}${me ? `<span class="chip mut">${esc(visTxt)}</span>` : ''}</div>`
      : '<div class="card"><p class="mut" style="margin:0">Este perfil é privado. Você ainda pode enviar um pedido de amizade.</p></div>'}
    ${P.vis ? `<div class="pgrid">${dest}${stats}${campsH}${fich}</div>` : ''}${amigos}</div>`;
};

/* ---------- Edição ---------- */
P.revoga = () => { ['avatar', 'banner'].forEach(k => { const u = P.d?.['_p' + k]; if (u) URL.revokeObjectURL(u); }); };
P.startEdit = async function () {
  const ex = P.ex || {}, meus = await api('GET', 'personagens', `owner=eq.${ME.id}&select=id,nome,sistema,data&order=created_at.asc`);
  P.meus = meus;
  P.d = { nome: NOMES[ME.id] || '', bio: ex.bio || '', pronomes: ex.pronomes || '', sistema_fav: ex.sistema_fav || '', cor: okCor(ex.cor) ? ex.cor : '', links: (Array.isArray(ex.links) ? ex.links : []).slice(0, 4).map(l => ({ t: l.t || '', u: l.u || '' })),
    destaque: ex.destaque || null, destId: '', visibilidade: ex.visibilidade || 'campanhas', avatar_url: ex.avatar_url || null, banner_url: ex.banner_url || null, _bavatar: null, _bbanner: null, _pavatar: null, _pbanner: null };
  const dn = ex.destaque?.nome; if (dn) P.d.destId = (meus.find(c => c.nome === dn) || {}).id || '';
  P.edit = true; P.drawEdit();
};
P.drawEdit = function () {
  const d = P.d, cor = d.cor, av = d._pavatar || (okUrl(d.avatar_url) ? d.avatar_url : ''), bn = d._pbanner || (okUrl(d.banner_url) ? d.banner_url : '');
  const so = (v, t, s) => `<option value="${esc(v)}"${s === v ? ' selected' : ''}>${esc(t)}</option>`;
  app.innerHTML = `<div class="bar">${btn('pf:cancel', 'back', 'Cancelar')}<h2>Editar perfil</h2><span style="flex:1"></span>${btn('pf:save', 'edit', 'Salvar perfil', 'pri')}</div>
  <div class="prf" style="${acStyle(cor)}"><div class="pbn">${bn ? `<img src="${esc(bn)}" alt="">` : ''}</div>
    <div class="phd">${av ? `<img class="av avl" src="${esc(av)}" alt="">` : `<span class="av avl" style="${okCor(cor) ? '--pc:' + cor : ''}">${esc((d.nome || '?').trim().charAt(0).toUpperCase())}</span>`}<div class="pnm2"><h2>${esc(d.nome || 'Seu nome')}</h2></div></div></div>
  <div class="card"><h3>Imagens</h3><div class="row w" style="border:0;padding:0">${btn('pf:foto:avatar', 'user', 'Foto de perfil')}${av ? btn('pf:rmfoto:avatar', 'x', 'Remover foto') : ''}${btn('pf:foto:banner', 'edit', 'Banner')}${bn ? btn('pf:rmfoto:banner', 'x', 'Remover banner') : ''}</div>
    <small class="mut" style="display:block;margin-top:8px">As imagens são recortadas e reduzidas antes do envio. Formatos: JPG, PNG ou WebP.</small><input type="file" id="pf-file" accept="image/*" hidden></div>
  <div class="card"><h3>Sobre você</h3>
    <div class="fg"><label class="fl"><small>Nome de exibição</small><input data-pf="nome" maxlength="40" value="${esc(d.nome)}"></label><label class="fl"><small>Pronomes (opcional)</small><input data-pf="pronomes" maxlength="30" value="${esc(d.pronomes)}" placeholder="ela/dela, ele/dele…"></label></div>
    <label class="fl"><small>Bio <span id="pf-cnt">${d.bio.length}/600</span></small><textarea data-pf="bio" rows="4" maxlength="600" placeholder="Conte quem você é, que tipo de mesa gosta, horários…">${esc(d.bio)}</textarea></label>
    <div class="fg"><label class="fl"><small>Sistema favorito</small><select data-pf="sistema_fav"><option value="">Nenhum</option>${Object.keys(META).map(k => so(k, META[k].nome, d.sistema_fav)).join('')}</select></label>
    <label class="fl"><small>Personagem em destaque</small><select data-pf="destId"><option value="">Nenhum</option>${P.meus.map(c => so(c.id, c.nome, d.destId)).join('')}</select></label></div></div>
  <div class="card"><h3>Cor do perfil</h3><div class="row w" style="border:0;padding:0;align-items:center">${CORES.map(c => `<button class="sw${d.cor === c ? ' on' : ''}" data-a="pf:cor:${c.slice(1)}" style="background:${c}" aria-label="Cor ${c}"></button>`).join('')}<input type="color" data-pf="cor" value="${okCor(cor) ? cor : '#7d96e8'}" aria-label="Cor personalizada" style="width:44px;padding:2px;height:34px">${d.cor ? btn('pf:cor:', 'x', 'Padrão', 'ico', 'Voltar à cor padrão') : ''}</div></div>
  <div class="card"><h3>Links</h3>${d.links.map((l, i) => `<div class="row"><input data-pf="lt:${i}" placeholder="Nome (ex.: Instagram)" value="${esc(l.t)}" maxlength="24" style="flex:1 1 30%"><input data-pf="lu:${i}" placeholder="https://…" value="${esc(l.u)}" style="flex:1 1 60%">${btn('pf:rmlink:' + i, 'x', '', 'ico', 'Remover link')}</div>`).join('')}
    ${d.links.length < 4 ? btn('pf:addlink', 'plus', 'Adicionar link') : ''}</div>
  <div class="card"><h3>Privacidade</h3><label class="fl"><small>Quem pode ver seu perfil</small><select data-pf="visibilidade">${so('campanhas', 'Campanhas em comum e amigos', d.visibilidade)}${so('publico', 'Qualquer usuário logado', d.visibilidade)}${so('privado', 'Ninguém (só eu)', d.visibilidade)}</select></label>
    <small class="mut" style="display:block;margin-top:6px">Seu nome continua aparecendo nas campanhas de que você participa. As fotos ficam em um endereço de difícil adivinhação, mas quem receber o link direto consegue abri-las.</small></div>`;
};
function pfEdit(t) {
  const d = P.d; if (!d) return; const k = t.dataset.pf;
  if (k === 'cor') { d.cor = t.value; P.drawEdit(); return; }
  if (k === 'destId') { d.destId = t.value; const c = P.meus.find(x => x.id === t.value); d.destaque = c ? { nome: c.nome, avatar: c.data?.avatar || '', foto: c.data?.foto || '', sistema: c.sistema, classe: c.data?.campos?.classe || '' } : null; return; }
  if (k.startsWith('lt:') || k.startsWith('lu:')) { d.links[+k.slice(3)][k[1]] = t.value; return; }
  d[k] = t.value;
  if (k === 'bio') { const e = document.getElementById('pf-cnt'); if (e) e.textContent = d.bio.length + '/600'; }
  if (k === 'nome') { const h = document.querySelector('.pnm2 h2'); if (h) h.textContent = d.nome || 'Seu nome'; }
}
document.addEventListener('input', e => { if (e.target.dataset?.pf && e.target.type !== 'color') pfEdit(e.target); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset?.pf) pfEdit(t);
  if (t.id === 'pf-file') { const f = t.files[0], kind = t.dataset.kind; t.value = ''; if (f) escolheFoto(f, kind).catch(err => alert(err.message)); }
});
async function escolheFoto(file, kind) {
  if (!/^image\//.test(file.type)) throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).');
  const blob = await cropper(file, kind === 'avatar' ? 1 : 3, kind === 'avatar' ? 400 : 1200); if (!blob) return;
  const d = P.d; if (d['_p' + kind]) URL.revokeObjectURL(d['_p' + kind]);
  d['_b' + kind] = blob; d['_p' + kind] = URL.createObjectURL(blob); P.drawEdit();
}

/* ---------- Recorte da imagem ---------- */
function closeCrop() { document.querySelector('.md.crop')?.remove(); }
async function cropper(file, ratio, outW) {
  let bmp; try { bmp = await createImageBitmap(file); } catch (_) { throw new Error('Não consegui abrir essa imagem. Tente JPG, PNG ou WebP.'); }
  return new Promise(res => {
    closeCrop();
    const VW = Math.min(340, innerWidth - 80), VH = Math.round(VW / ratio);
    const m = document.createElement('div'); m.className = 'md crop';
    m.innerHTML = `<div class="mb" role="dialog" aria-modal="true" aria-label="Recortar imagem" style="width:min(400px,100%)"><h2>Ajuste a imagem</h2><p class="mut" style="margin-bottom:10px">Arraste para posicionar e use o controle para ampliar.</p>
      <canvas width="${VW}" height="${VH}" style="width:${VW}px;height:${VH}px;display:block;margin:0 auto 12px;border-radius:${ratio === 1 ? '50%' : '8px'};touch-action:none;cursor:grab;background:#222"></canvas>
      <input type="range" min="1" max="3" step="0.01" value="1" aria-label="Ampliar" style="width:100%"><div class="row" style="margin:14px 0 0;justify-content:flex-end"><button data-c="no">Cancelar</button><button class="pri" data-c="ok">Usar imagem</button></div></div>`;
    document.body.appendChild(m);
    const cv = m.querySelector('canvas'), cx = cv.getContext('2d'), z = m.querySelector('input'), base = Math.max(VW / bmp.width, VH / bmp.height);
    let zoom = 1, ox = 0, oy = 0;
    const lim = () => { const w = bmp.width * base * zoom, h = bmp.height * base * zoom; ox = Math.min(Math.max(ox, (VW - w) / 2), (w - VW) / 2); oy = Math.min(Math.max(oy, (VH - h) / 2), (h - VH) / 2); };
    const draw = (c, W, H, k) => { const w = bmp.width * base * zoom * k, h = bmp.height * base * zoom * k; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(bmp, (W - w) / 2 + ox * k, (H - h) / 2 + oy * k, w, h); };
    const paint = () => { lim(); draw(cx, VW, VH, 1); }; paint();
    let dr = null;
    cv.onpointerdown = e => { dr = { x: e.clientX, y: e.clientY, ox, oy }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; };
    cv.onpointermove = e => { if (!dr) return; ox = dr.ox + e.clientX - dr.x; oy = dr.oy + e.clientY - dr.y; paint(); };
    cv.onpointerup = cv.onpointercancel = () => { dr = null; cv.style.cursor = 'grab'; };
    z.oninput = () => { zoom = +z.value; paint(); };
    const fim = v => { m.remove(); bmp.close?.(); res(v); };
    m.querySelector('[data-c=no]').onclick = () => fim(null);
    m.querySelector('[data-c=ok]').onclick = () => { const o = document.createElement('canvas'); o.width = outW; o.height = Math.round(outW / ratio); draw(o.getContext('2d'), o.width, o.height, outW / VW); o.toBlob(b => { m.remove(); res(b); }, 'image/jpeg', .86); };
    m.querySelector('[data-c=no]').focus();
  });
}

/* ---------- Storage ---------- */
async function sobe(blob, kind) {
  const path = `${ME.id}/${kind}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}.jpg`;
  const r = await fetch(`${BASE}/storage/v1/object/avatares/${path}`, { method: 'POST', headers: { apikey: C.key, Authorization: 'Bearer ' + await token(), 'Content-Type': 'image/jpeg', 'cache-control': 'max-age=31536000' }, body: blob });
  if (!r.ok) { const e = await r.json().catch(() => ({})); throw new Error(e.message ? pt(e.message) : 'Não consegui enviar a imagem (erro ' + r.status + '). Rode o supabase-perfis.sql para criar a pasta de fotos.'); }
  return FOTOS() + path;
}
async function apagaFoto(url) {
  if (!okUrl(url)) return; const path = url.slice(FOTOS().length); if (!path.startsWith(ME.id + '/')) return;
  try { await fetch(`${BASE}/storage/v1/object/avatares/${path}`, { method: 'DELETE', headers: { apikey: C.key, Authorization: 'Bearer ' + await token() } }); } catch (_) {}
}
P.salvar = async function () {
  const d = P.d, nome = d.nome.trim(); if (!nome) throw new Error('Informe seu nome.');
  const links = d.links.map(l => ({ t: l.t.trim().slice(0, 24), u: l.u.trim() })).filter(l => l.u);
  for (const l of links) if (!okLink(l.u)) throw new Error('O link “' + l.u + '” não é válido. Use o endereço completo, começando com https://');
  const velhos = [], ex = P.ex || {};
  let av = d.avatar_url, bn = d.banner_url;
  if (d._bavatar) { av = await sobe(d._bavatar, 'avatar'); if (ex.avatar_url) velhos.push(ex.avatar_url); } else if (!av && ex.avatar_url) velhos.push(ex.avatar_url);
  if (d._bbanner) { bn = await sobe(d._bbanner, 'banner'); if (ex.banner_url) velhos.push(ex.banner_url); } else if (!bn && ex.banner_url) velhos.push(ex.banner_url);
  await api('PATCH', 'perfis', 'id=eq.' + ME.id, { nome });
  const row = { id: ME.id, bio: d.bio.trim().slice(0, 600), avatar_url: av || null, banner_url: bn || null, sistema_fav: d.sistema_fav || null, pronomes: d.pronomes.trim() || null, cor: okCor(d.cor) ? d.cor : null, links, destaque: d.destaque, visibilidade: d.visibilidade, updated_at: new Date().toISOString() };
  const [r] = await api('POST', 'perfis_ext', '', row, true);
  NOMES[ME.id] = nome; P.ex = r || row; PX[ME.id] = { id: ME.id, avatar_url: row.avatar_url, cor: row.cor };
  velhos.forEach(apagaFoto); P.revoga(); P.edit = false; P.d = null; setNav('perfil'); await P.load(); P.draw();
};

/* ---------- Cliques ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-a^="pf:"]'); if (!b || !ME) return;
  const [, a, x, y] = b.dataset.a.split(':');
  try {
    if (a === 'open') await P.open(x);
    else if (a === 'back') await P.back();
    else if (a === 'edit') await P.startEdit();
    else if (a === 'cancel') { P.revoga(); P.edit = false; P.d = null; P.draw(); }
    else if (a === 'save') { b.disabled = true; try { await P.salvar(); } finally { b.disabled = false; } }
    else if (a === 'foto') { const i = document.getElementById('pf-file'); i.dataset.kind = x; i.click(); }
    else if (a === 'rmfoto') { const d = P.d; if (d['_p' + x]) URL.revokeObjectURL(d['_p' + x]); d['_p' + x] = null; d['_b' + x] = null; d[x === 'avatar' ? 'avatar_url' : 'banner_url'] = null; P.drawEdit(); }
    else if (a === 'cor') { P.d.cor = x ? '#' + x : ''; P.drawEdit(); }
    else if (a === 'addlink') { P.d.links.push({ t: '', u: '' }); P.drawEdit(); }
    else if (a === 'rmlink') { P.d.links.splice(+x, 1); P.drawEdit(); }
    else if (a === 'amz') { await amzAct(x, y); P.draw(); }
    else if (a === 'busca') {
      const q = (document.getElementById('pf-busca').value || '').replace(/[*,()%\\]/g, ' ').trim(); P.busca = q; if (q.length < 2) return alert('Digite ao menos 2 letras.');
      P.found = (await api('GET', 'perfis', `nome=ilike.*${encodeURIComponent(q)}*&id=neq.${ME.id}&select=id,nome&limit=10`)); P.found.forEach(f => NOMES[f.id] = f.nome); P.draw(); document.getElementById('pf-busca')?.focus();
    }
  } catch (err) { alert(err.message); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pf-busca') { e.preventDefault(); document.querySelector('[data-a="pf:busca"]')?.click(); } });
