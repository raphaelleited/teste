// Cada sistema é um objeto. Para criar um novo, copie um bloco e adicione em SYSTEMS.
// atributos: roda à esquerda        recursos: barras (auto = máximo calculado por S.auto)
// Sistemas prontos: op1, t20, op2. O sistema personalizado é montado no site (buildCustom).
// prontos: personagens prontos para escolher ao criar   cub: coluna de nível em cubinhos
// h: campo no cabeçalho do personagem   o: lista fechada   cores: a classe muda a cor de destaque
// campos: campos de texto (sem "g" = card de identidade; g = nome da aba onde aparecem)
// pericias: [{n, a(atributo), f(flags: t somente treinada, c carga, e especialização)}]
// pk: modo das perícias (op1 | op2 | num)   der: valores derivados   listas: abas de listas
const sk = l => l.map(([n, a, f]) => ({ n, a, f }));
const LI = { k: "itens", n: "Itens", cols: [{ k: "n", p: "Item", w: 180 }, { k: "q", p: "Qtd", t: "number", w: 70, v: 1 }, { k: "d", p: "Descrição", w: 220 }] };


// Personagens prontos (Ordem 2 - Playtest). sk = dado de cada perícia, na ordem da lista; esp = especialização (índice: texto)
const D = n => "d" + n;
const mk = (id, p) => {
  const per = {}; p.sk.forEach((n, i) => per[i] = { t: D(n) });
  for (const [i, e] of Object.entries(p.esp || {})) per[i].e = e;
  return { id, nome: p.nome, classe: p.cl, avatar: id, data: { nivel: 3, avatar: id, atributos: { Físico: D(p.at[0]), Mente: D(p.at[1]), Emoção: D(p.at[2]) }, campos: { classe: p.cl, origem: p.or }, recursos: [{ n: "PV", v: p.pv, m: p.pv }, { n: "PD", v: p.pd, m: p.pd }, ...(p.rec || [])], pericias: per, habs: p.hb.map(([tipo, n, d]) => ({ tipo, n, d })), itens: p.it.map(([n, d]) => ({ n, q: 1, d })), relacoes: p.rl.map(([n, g, d]) => ({ n, g, d })), info: { aparencia: "", historico: p.hi, notas: p.nt } } };
};
const ANALISE = ["ativa", "Análise", "Gaste uma ação para receber 2 marcadores (máx. 4; somem no fim da cena). Depois de rolar um teste, gaste marcadores para mudar um dado em +1 ou −1, sem passar do máximo do dado."];
const IMPETO = ["ativa", "Ímpeto", "Barra de 5 espaços: cada falha em teste preenche um. Ação livre: 1 espaço dá +d4 em um teste; 3 espaços aumentam um atributo em um passo até o fim da cena; 3 espaços dão uma ação extra em cenas de conflito. Esvazia no fim da cena."];
const PRONTIDAO = ["ativa", "Prontidão", "Uma vez por rodada, quando você ou outro ser em alcance curto faz um teste, gaste 2 PD para rolar de novo um dos dados que não tirou 1. Em combate, pode agir na sua fase ou depois dela."];
const R_ANALISE = { n: "Marcadores de análise", v: 0, m: 4 }, R_IMPETO = { n: "Ímpeto", v: 0, m: 5 };
const PRONTOS = [
  mk("cavan", { nome: "Irmão Cavan", cl: "Analista", or: "Professor", at: [6, 10, 6], pv: 15, pd: 15, rec: [R_ANALISE],
    sk: [6,4,6,10,6,4,8,4,4,8,4,6,8,6,4,6,4,4,4,6], esp: { 2: "Erudição" },
    hb: [ANALISE, ["ativa", "Curandeiro", "Ação + 2 PD: teste de Medicina (DT 7). Se passar, cura no aliado PV iguais à RA. Uma vez por cena em cada alvo."], ["passiva", "Mentoria", "Ao ajudar alguém, faça um teste da perícia usada contra DT 7. Se passar, o ajudado pode trocar um dos seus dados pela sua rolagem mais alta."]],
    it: [["Porrete", "Arma corpo a corpo, dano RA+1."]],
    rl: [["Rhiona", 3, "Grande afeição. Sentimento que conflita com seus votos."], ["Rowan", 0, "Neutro. Espera poder conversar melhor um dia."], ["Muirenn", 0, "Neutro. Desaprova a tradição dela, sem odiá-la."], ["Malik", 1, "Admiração. Interesse pelo conhecimento de outras terras."], ["Sira", 0, "Neutro. Aguarda ela se recuperar do naufrágio."], ["Sorcha", 0, "Neutro. Acha que ela já sofreu muito."], ["Cormac", 1, "Discrição. Reconhece o sotaque nobre, mas guarda segredo."]],
    hi: "Monge enviado a Ballynyr como educador, contabilista e guia espiritual. Erudito, mas com o corpo forjado pelo trabalho braçal no mosteiro.", nt: "Idade 26. Do Mosteiro do Olmo Cinzento." }),
  mk("malik", { nome: "Malik ibn Qamar", cl: "Executor", or: "Explorador", at: [6, 6, 10], pv: 15, pd: 19, rec: [R_IMPETO],
    sk: [4,4,8,6,4,4,6,4,4,6,4,4,4,4,4,10,6,8,6,4], esp: { 2: "Erudição" },
    hb: [IMPETO, ["passiva", "Ímpeto Fervilhante", "No início de cada cena, você preenche um espaço da barra de ímpeto."]],
    it: [["Arco composto de Al-Andalus", "Arma à distância, dano RA+1."], ["Diário de viagem", ""]],
    rl: [["Rhiona", 0, "Neutro. Gosta de tê-la como ouvinte de suas histórias."], ["Rowan", 0, "Neutro. Interessado no lobo e nas superstições."], ["Muirenn", 1, "Admiração. Fascinado pelo conhecimento ancestral dela."], ["Cavan", 1, "Admiração. Fascinado por sua caligrafia e didática."], ["Sira", 1, "Curiosidade. Enche-a de perguntas pessoais."], ["Sorcha", 0, "Neutro. Sente-se oprimido pelo olhar dela."], ["Cormac", 1, "Curiosidade. Admira seu vocabulário."]],
    hi: "Poeta e geógrafo de Al-Andalus que viaja pelos limites do mundo conhecido e anota tudo no diário. Em Ballynyr achou os mistérios que procurava.", nt: "Idade 24." }),
  mk("muirenn", { nome: "Muirenn da Lua Pálida", cl: "Executor", or: "Herborista", at: [8, 8, 8], pv: 15, pd: 17, rec: [R_IMPETO],
    sk: [4,4,8,6,8,4,6,4,4,6,6,6,4,8,4,4,4,4,8,6], esp: { 2: "Folclore" },
    hb: [IMPETO, ["ativa", "Arsenal de Herborista", "Bolsa de preparados de uso único; usar um gasta uma ação e exige um alvo. Tônico de urtiga-feroz: aumento de passo em Físico por uma cena. Bálsamo de confrei: recupera 2d4 PV (outro ser precisa ficar parado). Pote de vespa: teste de Sobrevivência para ataque à distância, dano RA+1; se o alvo sobreviver, perde a próxima ação."]],
    it: [["Faca ritualística", "Arma corpo a corpo, dano RA+0."], ["Maleta de medicamentos", ""]],
    rl: [["Rhiona", 0, "Neutro. Não gosta de armas de metal, mas sabe que são necessárias."], ["Rowan", 2, "Amizade. Não tem medo do lobo, ao contrário da vila."], ["Cavan", 0, "Neutro. Desaprova a doutrina do monge, sem odiá-lo."], ["Malik", 0, "Neutro. Julga-o tolo, mas não perigoso."], ["Sira", 0, "Neutro. Sabe que ela já se recuperou e só finge debilidade."], ["Sorcha", 0, "Neutro. Duvida que a guarda a protegeria."], ["Cormac", 0, "Neutro. Mais um forasteiro bem recebido pela vila que a desamparou."]],
    hi: "Criada pela velha curandeira depois de ser deixada num cesto, com uma marca branca na testa, é tida como filha das fadas. Hoje protege os aldeões, mesmo os que a desprezam.", nt: "Idade 21." }),
  mk("rhiona", { nome: "Rhiona Mac Tuirenn", cl: "Analista", or: "Ferreira", at: [10, 6, 6], pv: 22, pd: 12, rec: [R_ANALISE],
    sk: [4,4,4,8,4,4,6,4,4,4,4,4,10,4,8,6,6,4,4,8], esp: { 14: "Metalurgia" },
    hb: [ANALISE, ["passiva", "Leitura de Combate", "Em combate, sempre que gastar uma ação para se defender, você recebe um marcador de análise."], ["passiva", "Segredo do Aço", "Sabe usar equipamentos marciais. Item de armadura vestido fornece 1 ponto de armadura adicional."]],
    it: [["Martelo de forja", "Arma corpo a corpo, dano RA+3."], ["Tenaz de ferreiro", ""]],
    rl: [["Rowan", 1, "Confiança. Ele lhe traz o minério do pântano."], ["Muirenn", 0, "Neutro. Soube de enfermos tratados por ela."], ["Cavan", 2, "Amizade. Passam horas debatendo contabilidade."], ["Malik", 1, "Admiração. Gosta das histórias de terras distantes."], ["Sira", 0, "Neutro. Aguarda ela se recuperar para fazer perguntas."], ["Sorcha", 1, "Respeito. Reconhece a importância da vigilância dela."], ["Cormac", 1, "Curiosidade. Pergunta-se de onde vem a espada dele."]],
    hi: "Filha do ferreiro da vila, herdará o ofício e o prestígio da família. Com o pai doente, cuida do negócio e conversa muito com o Irmão Cavan.", nt: "Idade 23." }),
  mk("rowan", { nome: "Rowan Lobo Castanho", cl: "Vigilante", or: "Adestrador", at: [8, 8, 6], pv: 20, pd: 12,
    sk: [4,8,4,6,4,4,4,4,6,4,4,4,6,6,4,8,4,10,8,6],
    hb: [PRONTIDAO, ["ativa", "Esquiva", "Uma vez por rodada, ao sofrer um ataque, faça (ação livre) um teste de Acrobacia (d8+d4) oposto ao ataque. Se vencer, evita o ataque."], ["passiva", "Espectro, o Lobo", "Seu parceiro lobo dá +d6 em ataques corpo a corpo. Se o dado do lobo der 1, ele se machuca e não ajuda mais pelo resto da cena."]],
    it: [["Arco curto de teixo", "Arma à distância, dano RA+1."], ["Lança de javali", "Arma corpo a corpo, dano RA+2; aumento de passo no primeiro ataque da cena."]],
    rl: [["Rhiona", 1, "Dever. A ferreira é importante e deve ser protegida."], ["Muirenn", 2, "Cumplicidade. Compartilham a vida apartada da vila."], ["Cavan", 0, "Neutro. O monge traz bons conselhos aos camponeses."], ["Malik", 0, "Neutro. O jeito bisbilhoteiro não incomoda."], ["Sira", 0, "Neutro. Só se viram uma vez."], ["Sorcha", 0, "Neutro. Acha os rastros dela chamativos demais."], ["Cormac", 1, "Tranquilidade. Sabe de onde ele vem pelos espinhos nas roupas, mas não o vê como ameaça."]],
    hi: "Aprendiz do caçador da vila, prefere a companhia dos animais à das pessoas e é inseparável de um grande lobo castanho que salvou. A vila desconfia dele.", nt: "Idade 25." }),
  mk("sira", { nome: "Sira Cissé", cl: "Vigilante", or: "Viking", at: [8, 6, 8], pv: 20, pd: 12,
    sk: [6,4,6,6,4,8,4,4,10,4,4,4,8,4,4,6,4,4,4,6], esp: { 2: "Erudição" },
    hb: [PRONTIDAO, ["ativa", "Antecipação Tática", "No início de um combate, gaste 2 PD para ganhar uma rodada em que age antes de todos os outros personagens e NPCs."], ["ativa", "Sorrateiro", "Em um teste de Crime ou Furtividade, gaste 3 PD para receber +d8."]],
    it: [["Machado de batalha nórdico", "Arma corpo a corpo, dano RA+3."]],
    rl: [["Rhiona", 1, "Anseio. Quer usar o poder social da ferreira para voltar ao mar."], ["Rowan", 0, "Neutro. Só se viram uma vez."], ["Muirenn", 1, "Gratidão. A curandeira tratou suas feridas."], ["Cavan", 1, "Anseio. Quer usar o poder religioso do monge para voltar ao mar."], ["Malik", 0, "Neutro. Não gosta das perguntas desnecessárias."], ["Sorcha", 1, "Respeito. Reconhece a força da guerreira."], ["Cormac", 1, "Empatia. Suspeita que ele esconde algo, como ela."]],
    hi: "Náufraga de origem mercante que virou pirata num navio viking e chegou a Ballynyr depois de uma tempestade, escondendo seu passado de pilhagem. Quer voltar ao mar.", nt: "Idade 27." })
];

const OP_CL = { combatente: [20, 4, 2, 2, 12, 3], especialista: [16, 3, 3, 3, 16, 4], ocultista: [12, 2, 4, 4, 20, 5] };
/* Degrau de progressão: NEX (5% = 1 degrau), Nível (nível 1 = degrau 0, como NEX 5%) ou Estágio do sobrevivente */
const opStep = d => {
  const c = d.campos || {}, m = c.modo || "nex";
  return Math.max(0, m == "nivel" ? Math.min(20, +c.nvl || 1) - 1 : m == "sobrev" ? Math.min(5, +c.est || 1) - 1 : Math.ceil((+c.nex || 5) / 5) - 1);
};
const opAuto = (k, d) => {
  const c = d.campos || {}, A = d.atributos, s = opStep(d);
  const ef = typeof opEf == "function" ? opEf(d)[k] || 0 : 0;
  if ((c.modo || "nex") == "sobrev") return (k == "pv" ? 8 + A.VIG + s * 2 : k == "pe" ? 2 + A.PRE + s : 8 + s * 2) + ef;
  const cl = OP_CL[(c.classe || "").trim().toLowerCase()];
  if (!cl) return null;
  return (k == "pv" ? cl[0] + A.VIG + s * (cl[1] + A.VIG) : k == "pe" ? cl[2] + A.PRE + s * (cl[3] + A.PRE) : cl[4] + s * cl[5]) + ef;
};
/* PE por rodada (limite de PE): 1 por degrau; o sobrevivente sempre tem 1 */
const opPEr = d => (d.campos?.modo || "nex") == "sobrev" ? 1 : opStep(d) + 1;

const SYSTEMS = {
  op1: {
    nome: "Ordem Paranormal RPG", pk: "op1", arte: true, base: 0, init: { modo: "nex", nex: 5, nvl: 1, nexl: 5, est: 1 }, auto: opAuto,
    atributos: ["AGI", "INT", "VIG", "PRE", "FOR"].map(k => ({ k })),
    recursos: [{ n: "PV", v: 0, m: 0, auto: "pv", a: 0 }, { n: "PE", v: 0, m: 0, auto: "pe", a: 0 }, { n: "SAN", v: 0, m: 0, auto: "san", a: 0 }],
    campos: [
      { k: "origem", n: "Origem", h: 1, l: ["Acadêmico", "Agente de Saúde", "Amnésico", "Artista", "Atleta", "Chef", "Criminoso", "Cultista Arrependido", "Desgarrado", "Engenheiro", "Executivo", "Escritor", "Investigador", "Jornalista", "Lutador", "Magnata", "Mercenário", "Militar", "Operário", "Policial", "Religioso", "Servidor Público", "T.I.", "Teórico da Conspiração", "Trabalhador Rural", "Trambiqueiro", "Universitário", "Vítima", "Amigo dos Animais", "Astronauta", "Chef do Outro Lado", "Cosplayer", "Diplomata", "Experimento", "Explorador", "Fotógrafo", "Inventor Paranormal", "Jovem Místico", "Legista do Turno da Noite", "Mateiro", "Mergulhador", "Nerd Entusiasta", "Profetizado", "Psicólogo", "Repórter Investigativo"] },
      { k: "classe", n: "Classe", h: 1, o: ["Combatente", "Especialista", "Ocultista", "Sobrevivente"] },
      { k: "trilha", n: "Trilha", h: 1 },
      { k: "desl", n: "Deslocamento", v: "9m / 6q" },
      { k: "deq", n: "Defesa: equipamento", t: "number" }, { k: "dou", n: "Defesa: outros", t: "number" },
      { k: "prot", n: "Proteção" }, { k: "resi", n: "Resistências" }
    ],
    der: [{ n: "Defesa", f: d => 10 + d.atributos.AGI + (+d.campos.deq || 0) + (+d.campos.dou || 0) + opEf(d).df }, { n: "LPE", f: d => opLPE(d) }, { n: "DT dos rituais", f: d => 10 + opPEr(d) + d.atributos.PRE + (+d.campos.dtb || 0) }],
    pericias: sk([["Acrobacia","AGI","c"],["Adestramento","PRE","t"],["Artes","PRE","t"],["Atletismo","FOR"],["Atualidades","INT"],["Ciências","INT","t"],["Crime","AGI","tc"],["Diplomacia","PRE"],["Enganação","PRE"],["Fortitude","VIG"],["Furtividade","AGI","c"],["Iniciativa","AGI"],["Intimidação","PRE"],["Intuição","PRE"],["Investigação","INT"],["Luta","FOR"],["Medicina","INT"],["Ocultismo","INT","t"],["Percepção","PRE"],["Pilotagem","AGI","t"],["Pontaria","AGI"],["Profissão","INT","te"],["Profissão","INT","te"],["Reflexos","AGI"],["Religião","PRE","t"],["Sobrevivência","INT"],["Tática","INT","t"],["Tecnologia","INT","t"],["Vontade","PRE"]]),
    listas: [
      { k: "itens", n: "Itens", cols: [{ k: "n", p: "Item", w: 200 }, { k: "c", p: "Categoria", w: 90 }, { k: "e", p: "Espaços", t: "number", w: 80 }] },
      { k: "ataques", n: "Ataques", cols: [{ k: "n", p: "Ataque", w: 160 }, { k: "t", p: "Teste", w: 90 }, { k: "d", p: "Dano", w: 90 }, { k: "x", p: "Crítico / alcance / especial", w: 200 }] },
      { k: "rituais", n: "Rituais", cols: [{ k: "n", p: "Nome do ritual", w: 200 }, { k: "el", p: "Elemento", o: ["Conhecimento", "Energia", "Morte", "Sangue", "Medo"], w: 130 }, { k: "ci", p: "Círculo", o: ["1º", "2º", "3º", "4º"], w: 70 }, { k: "ex", p: "Execução", v: "Ação padrão", w: 120 }, { k: "al", p: "Alcance", v: "Pessoal", w: 110 }, { k: "alvo", p: "Alvo", w: 140 }, { k: "du", p: "Duração", w: 120 }, { k: "rs", p: "Resistência", w: 120 }, { k: "dc", p: "Descrição", a: 1, w: 600 }] }
    ],
    info: [["aparencia", "Aparência"], ["personalidade", "Personalidade"], ["historico", "Histórico"], ["objetivo", "Objetivo"], ["notas", "Anotações"]]
  },
t20: {
    nome: "Tormenta20", pk: "num", mod: "v", pericia: "m+Math.floor(n/2)+t*(n<7?2:n<15?4:6)", base: 0,
    atributos: ["FOR", "DES", "CON", "INT", "SAB", "CAR"].map(k => ({ k })),
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "PM", v: 3, m: 3 }, { n: "Defesa", v: 10 }],
    pericias: sk([["Acrobacia","DES"],["Adestramento","CAR"],["Atletismo","FOR"],["Atuação","CAR"],["Cavalgar","DES"],["Conhecimento","INT"],["Cura","SAB"],["Diplomacia","CAR"],["Enganação","CAR"],["Fortitude","CON"],["Furtividade","DES"],["Guerra","INT"],["Iniciativa","DES"],["Intimidação","CAR"],["Intuição","SAB"],["Investigação","INT"],["Jogatina","CAR"],["Ladinagem","DES"],["Luta","FOR"],["Misticismo","INT"],["Nobreza","INT"],["Ofício","INT"],["Percepção","SAB"],["Pilotagem","DES"],["Pontaria","DES"],["Reflexos","DES"],["Religião","SAB"],["Sobrevivência","SAB"],["Vontade","SAB"]])
  },
  op2: {
    nome: "Ordem Paranormal RPG II", pk: "op2", cores: true, prontos: PRONTOS, dado: true, base: "d6",
    atributos: [{ k: "Físico" }, { k: "Mente" }, { k: "Emoção" }],
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "PD", v: 10, m: 10 }],
    campos: [
      { k: "classe", n: "Classe", h: 1, o: ["Analista", "Executor", "Vigilante"] },
      { k: "origem", n: "Origem", h: 1 }
    ],
    pericias: sk([["Acrobacia","Físico"],["Animais","Emoção"],["Aptidão","Mente","e"],["Atletismo","Físico"],["Bruxaria","Mente"],["Crime","Físico"],["Disciplina","Emoção"],["Enganação","Emoção"],["Furtividade","Físico"],["Inspecionar","Mente"],["Intimidar","Emoção"],["Intuição","Emoção"],["Luta","Físico"],["Medicina","Mente"],["Ofício","Mente","e"],["Percepção","Mente"],["Persuasão","Emoção"],["Pontaria","Físico"],["Sobrevivência","Mente"],["Vigor","Físico"]]),
    listas: [LI, { k: "relacoes", n: "Relações", cols: [{ k: "n", p: "Pessoa", w: 130 }, { k: "g", p: "Vínculo", cub: 3, w: 80 }, { k: "d", p: "Sentimento e descrição", w: 300 }] }],
    info: [["aparencia", "Aparência"], ["historico", "Histórico"], ["notas", "Anotações"]]
  }
};

// Dados de apresentação de cada sistema na tela "Nova campanha". bloq: true = criação de campanha bloqueada por enquanto
const META = {
  op1: { nome: "Ordem Paranormal", font: '"Special Elite", monospace', desc: "Investigação e horror. Agentes enfrentam o paranormal, com NEX, PE e Sanidade.",
    logo: "img/logos/op1.png", modo: "mask",
    icon: '<circle cx="32" cy="32" r="26"/><path d="M9 32c6-10 14-15 23-15s17 5 23 15c-6 10-14 15-23 15S15 42 9 32z"/><circle cx="32" cy="32" r="6"/><path d="M32 4v6M32 54v6M4 32h4M56 32h4"/>' },
  t20: { nome: "Tormenta20", font: '"MedievalSharp", serif', desc: "Fantasia heroica. Aventureiros com atributos, perícias e pontos de mana.",
    logo: "img/logos/t20.png", modo: "contain", bloq: true,
    icon: '<path d="M32 5l21 8v16c0 14-9 23-21 30C20 52 11 43 11 29V13z"/><path d="M32 16v30M24 24h16"/><path d="M29 46l3 5 3-5"/>' },
  op2: { nome: "Ordem Paranormal II", font: '"Uncial Antiqua", serif', desc: "Terror folclórico em Ballynyr. Dados por atributo e perícia, com seis personagens prontos.",
    logo: "img/logos/op2.png", modo: "mask",
    icon: '<path d="M32 5l23 13v28L32 59 9 46V18z"/><path d="M32 17l12 21H20z"/>' },
  custom: { nome: "Sistema personalizado", font: '"Barlow Condensed", sans-serif', desc: "Monte o seu: atributos, recursos e perícias definidos por você, direto no site.",
    icon: '<path d="M8 16h48M8 32h48M8 48h48"/><circle cx="22" cy="16" r="5"/><circle cx="42" cy="32" r="5"/><circle cx="30" cy="48" r="5"/>' }
};

// Converte a configuração feita no editor (campanha personalizada) em um sistema completo
function buildCustom(c) {
  const dado = c.tipo === "dado", dnd = c.mod === "dnd";
  return {
    nome: c.nome || "Sistema personalizado", custom: true, pk: dado ? "op2" : "num", dado, base: dado ? "d6" : dnd ? 10 : 0,
    ...(dado ? {} : { mod: dnd ? "Math.floor((v-10)/2)" : "v", pericia: "m+t*" + (+c.treino || 0), showMod: dnd }),
    atributos: c.atributos.map(k => ({ k })),
    recursos: c.recursos.map(r => r.max ? { n: r.n, v: +r.v || 0, m: +r.v || 0 } : { n: r.n, v: +r.v || 0 }),
    pericias: c.pericias.map(p => ({ n: p.n, a: p.a }))
  };
}
