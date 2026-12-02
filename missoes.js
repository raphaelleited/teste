/* O LIMIAR - MISSÕES PRONTAS
 *
 * Cada item da lista abaixo aparece em "Missões > Missões prontas". Ao clicar em "Usar nesta
 * campanha", o site faz uma CÓPIA editável para a campanha (a original nunca é alterada).
 *
 * Formato de uma missão:
 *  {
 *    id:      "identificador-unico-sem-espacos",
 *    nome:    "Nome da missão",
 *    sistema: "op2" | "op1" | "t20" | null,     // null = serve para qualquer sistema
 *    resumo:  "Sinopse curta",
 *    mapa:    "img/missoes/arquivo.jpg" | null, // imagem do mapa (opcional)
 *    pontos:  [ { id:"p1", n:"Nome do ponto", nota:"Detalhes", x:30, y:55, cena:"c1" } ],
 *              // x e y são porcentagens da imagem (0 a 100). "cena" liga o ponto a uma cena (ou null).
 *    cenas:   [ { id:"c1", n:"Nome da cena", desc:"Descrição / texto de leitura",
 *                 acoes:[ { t:"Passo 1" }, { t:"Passo 2" } ],   // ordem das ações da cena
 *                 prox:["c2","c3"],                            // para quais cenas ela leva
 *                 fx:40, fy:40 } ]                             // posição no fluxograma (pixels)
 *  }
 */
window.MISSOES_PRONTAS = [
  {
    id: 'exemplo-farol',
    nome: 'Modelo de exemplo: O Farol Silencioso',
    sistema: null,
    resumo: 'Missão curta de demonstração, só para mostrar como uma missão pronta fica organizada (cenas, pontos no mapa e ordem de ações). Pode usar como base ou ignorar.',
    mapa: null,
    pontos: [
      { id: 'p1', n: 'Cais', nota: 'Barcos virados e redes rasgadas. Nenhum morador à vista.', x: 18, y: 72, cena: 'c1' },
      { id: 'p2', n: 'Casa do faroleiro', nota: 'Porta arrombada por dentro. Diário sobre a mesa.', x: 48, y: 50, cena: 'c2' },
      { id: 'p3', n: 'Farol', nota: 'A luz acende sozinha ao anoitecer.', x: 74, y: 24, cena: 'c3' },
      { id: 'p4', n: 'Gruta sob a rocha', nota: 'Entrada escondida pela maré baixa.', x: 82, y: 78, cena: 'c4' }
    ],
    cenas: [
      { id: 'c1', n: 'Chegada ao cais', desc: 'O grupo desembarca ao entardecer. O vilarejo está vazio e há sal fresco espalhado pelo chão.',
        acoes: [{ t: 'Leitura de abertura da cena' }, { t: 'Teste de percepção: pegadas molhadas levam à casa do faroleiro' }, { t: 'Encontrar o primeiro morador, escondido e assustado' }],
        prox: ['c2'], fx: 30, fy: 60 },
      { id: 'c2', n: 'A casa do faroleiro', desc: 'Dentro, um diário descreve noites de sussurros vindos do mar e uma luz que não obedece a ninguém.',
        acoes: [{ t: 'Revelar o diário (última página rasgada)' }, { t: 'Investigação: mapa de marés com uma gruta marcada' }, { t: 'Ruído no andar de cima: confronto breve' }],
        prox: ['c3', 'c4'], fx: 300, fy: 60 },
      { id: 'c3', n: 'Subida ao farol', desc: 'A escada em espiral está coberta de algas secas. No topo, a lente gira sozinha.',
        acoes: [{ t: 'Subir a escada (tensao crescente)' }, { t: 'A luz acende: efeito sobre o grupo' }, { t: 'Descobrir o mecanismo ligado à gruta' }],
        prox: ['c5'], fx: 570, fy: 20 },
      { id: 'c4', n: 'A gruta', desc: 'A maré baixa revela a entrada. Cantos ecoam do fundo, em várias vozes.',
        acoes: [{ t: 'Atravessar a passagem inundada' }, { t: 'Encontrar os moradores em transe' }, { t: 'Decidir: acordar os moradores ou seguir adiante' }],
        prox: ['c5'], fx: 570, fy: 150 },
      { id: 'c5', n: 'Confronto final', desc: 'A fonte do canto se revela. O grupo precisa romper o ritual antes da próxima maré.',
        acoes: [{ t: 'Iniciar o combate (use a aba Combate)' }, { t: 'Rodada 3: a luz do farol enfraquece a criatura' }, { t: 'Desfecho e recompensas' }],
        prox: [], fx: 840, fy: 85 }
    ]
  }
];
