// Cada sistema é um objeto. Para criar um novo, copie um bloco e adicione em SYSTEMS.
// atributos: roda à esquerda        recursos: barras (auto = máximo calculado por S.auto)
// h: campo no cabeçalho do personagem   o: lista fechada   cores: a classe muda a cor de destaque
// campos: campos de texto (sem "g" = card de identidade; g = nome da aba onde aparecem)
// pericias: [{n, a(atributo), f(flags: t somente treinada, c carga, e especialização)}]
// pk: modo das perícias (op1 | op2 | num)   der: valores derivados   listas: abas de listas
const sk = l => l.map(([n, a, f]) => ({ n, a, f }));
const LI = { k: "itens", n: "Itens", cols: [{ k: "n", p: "Item", w: 180 }, { k: "q", p: "Qtd", t: "number", w: 70, v: 1 }, { k: "d", p: "Descrição", w: 220 }] };

const OP_CL = { combatente: [20, 4, 2, 2, 12, 3], especialista: [16, 3, 3, 3, 16, 4], ocultista: [12, 2, 4, 4, 20, 5] };
const opAuto = (k, d) => {
  const c = d.campos || {}, cl = OP_CL[(c.classe || "").trim().toLowerCase()], A = d.atributos;
  if (!cl) return null;
  const s = Math.max(0, Math.ceil((+c.nex || 5) / 5) - 1);
  return k == "pv" ? cl[0] + A.VIG + s * (cl[1] + A.VIG) : k == "pe" ? cl[2] + A.PRE + s * (cl[3] + A.PRE) : cl[4] + s * cl[5];
};

const SYSTEMS = {
  op1: {
    nome: "Ordem Paranormal RPG", pk: "op1", base: 0, init: { nex: 5 }, centro: { p: "campos.nex", n: "NEX %" }, auto: opAuto,
    atributos: ["AGI", "INT", "VIG", "PRE", "FOR"].map(k => ({ k })),
    recursos: [{ n: "PV", v: 0, m: 0, auto: "pv", a: 0 }, { n: "PE", v: 0, m: 0, auto: "pe", a: 0 }, { n: "SAN", v: 0, m: 0, auto: "san", a: 0 }],
    campos: [
      { k: "origem", n: "Origem", h: 1, l: ["Acadêmico", "Agente de Saúde", "Amnésico", "Artista", "Atleta", "Chef", "Criminoso", "Cultista Arrependido", "Desgarrado", "Engenheiro", "Executivo", "Escritor", "Investigador", "Jornalista", "Lutador", "Magnata", "Mercenário", "Militar", "Operário", "Policial", "Religioso", "Servidor Público", "T.I.", "Teórico da Conspiração", "Trabalhador Rural", "Trambiqueiro", "Universitário", "Vítima"] },
      { k: "classe", n: "Classe", h: 1, l: ["Combatente", "Especialista", "Ocultista"] },
      { k: "trilha", n: "Trilha", h: 1, l: ["Aniquilador", "Comandante de Campo", "Guerreiro", "Operações Especiais", "Tropa de Choque", "Atirador de Elite", "Infiltrador", "Médico de Campo", "Negociador", "Técnico", "Conduíte", "Flagelador", "Graduado", "Intuitivo", "Lâmina Paranormal"] },
      { k: "desl", n: "Deslocamento", v: "9m / 6q" },
      { k: "deq", n: "Defesa: equipamento", t: "number" }, { k: "dou", n: "Defesa: outros", t: "number" },
      { k: "prot", n: "Proteção" }, { k: "resi", n: "Resistências" },
      { k: "presti", n: "Pontos de prestígio", t: "number", g: "itens" }, { k: "patente", n: "Patente", g: "itens" },
      { k: "limite", n: "Limite de itens (I / II / III / IV)", g: "itens" }, { k: "credito", n: "Limite de crédito", g: "itens" }, { k: "carga", n: "Carga máx.", g: "itens" },
      { k: "dt", n: "DT dos rituais", t: "number", g: "rituais" }
    ],
    der: [{ n: "Defesa", f: d => 10 + d.atributos.AGI + (+d.campos.deq || 0) + (+d.campos.dou || 0) }, { n: "PE / rodada", f: d => Math.ceil((+d.campos.nex || 5) / 5) }],
    pericias: sk([["Acrobacia","AGI","c"],["Adestramento","PRE","t"],["Artes","PRE","t"],["Atletismo","FOR"],["Atualidades","INT"],["Ciências","INT","t"],["Crime","AGI","tc"],["Diplomacia","PRE"],["Enganação","PRE"],["Fortitude","VIG"],["Furtividade","AGI","c"],["Iniciativa","AGI"],["Intimidação","PRE"],["Intuição","PRE"],["Investigação","INT"],["Luta","FOR"],["Medicina","INT"],["Ocultismo","INT","t"],["Percepção","PRE"],["Pilotagem","AGI","t"],["Pontaria","AGI"],["Profissão","INT","te"],["Profissão","INT","te"],["Reflexos","AGI"],["Religião","PRE","t"],["Sobrevivência","INT"],["Tática","INT","t"],["Tecnologia","INT","t"],["Vontade","PRE"]]),
    listas: [
      { k: "itens", n: "Itens", cols: [{ k: "n", p: "Item", w: 200 }, { k: "c", p: "Categoria", w: 90 }, { k: "e", p: "Espaços", t: "number", w: 80 }] },
      { k: "ataques", n: "Ataques", cols: [{ k: "n", p: "Ataque", w: 160 }, { k: "t", p: "Teste", w: 90 }, { k: "d", p: "Dano", w: 90 }, { k: "x", p: "Crítico / alcance / especial", w: 200 }] },
      { k: "rituais", n: "Rituais", cols: [{ k: "n", p: "Nome do ritual", w: 200 }, { k: "el", p: "Elemento", o: ["Conhecimento", "Energia", "Morte", "Sangue", "Medo"], w: 130 }, { k: "ci", p: "Círculo", o: ["1º", "2º", "3º", "4º"], w: 70 }, { k: "ex", p: "Execução", v: "Ação padrão", w: 120 }, { k: "al", p: "Alcance", v: "Pessoal", w: 110 }, { k: "alvo", p: "Alvo", w: 140 }, { k: "du", p: "Duração", w: 120 }, { k: "rs", p: "Resistência", w: 120 }, { k: "dc", p: "Descrição", a: 1, w: 600 }] }
    ],
    info: [["aparencia", "Aparência"], ["personalidade", "Personalidade"], ["historico", "Histórico"], ["objetivo", "Objetivo"], ["notas", "Anotações"]]
  },

  op2: {
    nome: "Ordem Paranormal RPG II", pk: "op2", cores: true, dado: true, base: "d6",
    atributos: [{ k: "Físico" }, { k: "Mente" }, { k: "Emoção" }],
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "PD", v: 10, m: 10 }],
    campos: [
      { k: "classe", n: "Classe", h: 1, o: ["Analista", "Executor", "Vigilante"] },
      { k: "origem", n: "Origem", h: 1 }
    ],
    pericias: sk([["Acrobacia","Físico"],["Animais","Emoção"],["Aptidão","Mente","e"],["Atletismo","Físico"],["Bruxaria","Mente"],["Crime","Físico"],["Disciplina","Emoção"],["Enganação","Emoção"],["Furtividade","Físico"],["Inspecionar","Mente"],["Intimidar","Emoção"],["Intuição","Emoção"],["Luta","Físico"],["Medicina","Mente"],["Ofício","Mente","e"],["Percepção","Mente"],["Persuasão","Emoção"],["Pontaria","Físico"],["Sobrevivência","Mente"],["Vigor","Físico"]]),
    listas: [LI, { k: "relacoes", n: "Relações", cols: [{ k: "n", p: "Pessoa", w: 130 }, { k: "g", p: "Vínculo", o: ["0", "1", "2", "3"], w: 70 }, { k: "d", p: "Sentimento e descrição", w: 300 }] }],
    info: [["aparencia", "Aparência"], ["historico", "Histórico"], ["notas", "Anotações"]]
  },

  t20: {
    nome: "Tormenta20", pk: "num", mod: "v", pericia: "m+Math.floor(n/2)+t*(n<7?2:n<15?4:6)", base: 0,
    atributos: ["FOR", "DES", "CON", "INT", "SAB", "CAR"].map(k => ({ k })),
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "PM", v: 3, m: 3 }, { n: "Defesa", v: 10 }],
    pericias: sk([["Acrobacia","DES"],["Adestramento","CAR"],["Atletismo","FOR"],["Atuação","CAR"],["Cavalgar","DES"],["Conhecimento","INT"],["Cura","SAB"],["Diplomacia","CAR"],["Enganação","CAR"],["Fortitude","CON"],["Furtividade","DES"],["Guerra","INT"],["Iniciativa","DES"],["Intimidação","CAR"],["Intuição","SAB"],["Investigação","INT"],["Jogatina","CAR"],["Ladinagem","DES"],["Luta","FOR"],["Misticismo","INT"],["Nobreza","INT"],["Ofício","INT"],["Percepção","SAB"],["Pilotagem","DES"],["Pontaria","DES"],["Reflexos","DES"],["Religião","SAB"],["Sobrevivência","SAB"],["Vontade","SAB"]])
  }
};
