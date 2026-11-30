// Cada sistema é um objeto. Para criar um novo, copie um bloco e adicione em SYSTEMS.
// atributos: roda à esquerda        recursos: barras (auto = máximo calculado por S.auto)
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

const SYSTEMS = {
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
