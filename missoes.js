/* O LIMIAR - MISSÕES PRONTAS
 *
 * Cada item de MISSOES_PRONTAS aparece em "Missões > Missões prontas". Ao clicar em "Usar nesta
 * campanha", o site faz uma CÓPIA editável para a campanha (a original nunca é alterada).
 *
 * Formato de uma missão:
 *  {
 *    id, nome, sistema ("op2" | "op1" | "t20" | null), resumo,
 *    mapas:    [ { k:"chave", nome:"Nome do mapa", src:"img/missoes/arquivo.jpg", ar: largura/altura } ],
 *    cenas:    [ { id, n, desc, mapa:"chave do mapa" | null, acoes:[{t}], prox:[ids], fx, fy } ],
 *    pontos:   [ { id, l:"1", n, nota, x, y, mapa:"chave", cena:"id da cena" } ],   // x,y em % da imagem
 *    monstros: [ { id, n, pv, nota } ],      // botões rápidos na ordem de jogada
 *    tokens:   [ { n, src, x, y, w, mapa } ] // tokens já posicionados (opcional)
 *  }
 *
 * TOKENS_BIB é a biblioteca de tokens oferecida no mapa. "chave" liga o nome de um monstro ao
 * token (ex.: "Afogado 3" usa o token cuja chave começa com "afogado"); "alt" alterna imagens.
 * Para os personagens, o id do token é igual ao avatar da ficha (cavan, malik...).
 */
window.TOKENS_BIB = [
  { id: 'cavan', n: 'Cavan', src: 'img/tokens/mapa/cavan.png', w: 6 },
  { id: 'malik', n: 'Malik', src: 'img/tokens/mapa/malik.png', w: 6 },
  { id: 'muirenn', n: 'Muirenn', src: 'img/tokens/mapa/muirenn.png', w: 6 },
  { id: 'rhiona', n: 'Rhiona', src: 'img/tokens/mapa/rhiona.png', w: 6 },
  { id: 'rowan', n: 'Rowan', src: 'img/tokens/mapa/rowan.png', w: 6 },
  { id: 'sira', n: 'Sira', src: 'img/tokens/mapa/sira.png', w: 6 },
  { id: 'afogado1', n: 'Afogado (A)', src: 'img/tokens/mapa/afogado1.png', w: 6, chave: ['afogado'], alt: ['afogado1', 'afogado2'] },
  { id: 'afogado2', n: 'Afogado (B)', src: 'img/tokens/mapa/afogado2.png', w: 6 },
  { id: 'aughisk', n: 'Aughisk', src: 'img/tokens/mapa/aughisk.png', w: 13, chave: ['aughisk'] }
];

window.MISSOES_PRONTAS = [
  {
    id: 'pantano-dos-afogados',
    nome: 'O Pântano dos Afogados',
    sistema: 'op2',
    resumo: 'Contos da Vigília, missão 1 (playtest beta de Ordem Paranormal RPG II). A vila pediu ajuda para achar o jovem Oisín, que correu para o pântano atrás da mãe desaparecida, Áine. Ao atravessar a lama, o grupo ignora o aughisk, o cavalo branco que atrai viajantes para o afogamento, e desperta a fúria da criatura. Duas cenas: os afogados (combate) e o aughisk (perseguição, investigação na ilhota e chefe em 3 fases). Os personagens prontos usam os tokens Cavan, Malik, Muirenn, Rhiona, Rowan e Sira.',
    mapas: [
      { k: 'pantano', nome: 'Pântano', src: 'img/missoes/pantano-dos-afogados/pantano.jpg', ar: 0.8 },
      { k: 'ilhota', nome: 'Ilhota (mapa de batalha)', src: 'img/missoes/pantano-dos-afogados/ilhota.jpg', ar: 1.1994 },
      { k: 'ilhota-arte', nome: 'Ilhota (ilustração)', src: 'img/missoes/pantano-dos-afogados/ilhota-ilustracao.jpg', ar: 1.1994 }
    ],
    monstros: [
      { id: 'mo-afogado', n: 'Afogado', pv: 10, nota: 'Físico d8, Luta d6, Atletismo d6. Garras (d8+d6, dano RA+1) e Afogar (agarra: a vítima perde d6 PV por rodada; só perto de água). Para soltar: Acrobacia ou Luta oposto à Luta do afogado, com redução de passo.' },
      { id: 'mo-aughisk', n: 'Aughisk', pv: 40, q: 1, nota: 'Redução de dano 10 (perde se o crânio for destruído). Espada (d10+d10, dano RA+4), Coice (RA+3), Investida Equina (Atletismo oposto à Acrobacia, RA+3, atordoa e derruba), Enxurrada de Morte (2 ações; Acrobacia DT 13: passa d6, falha 2d6 e cai). Tributo Mortal: com 20 PV ou menos, afogados explodem nele e ele recupera 10 PV por afogado. Presença Aterradora: 2d6 emocional no início da cena (Disciplina DT 10 reduz à metade).' }
    ],
    cenas: [
      { id: 'c1', n: 'Introdução', mapa: 'pantano', fx: 30, fy: 40,
        desc: 'Preparação: distribua as fichas dos personagens prontos e deixe cada jogador escolher um. Quando todos estiverem confortáveis, leia a narração abaixo. Ela é uma "cutscene": serve para dar clima e os personagens ainda não agem.\n\n“Faz três dias que vocês deixaram a vila em busca do jovem Oisín. O garoto nunca mais foi o mesmo depois que sua mãe, Áine, desapareceu no pântano. Os moradores tentaram convencê-lo a não criar esperanças, mas assim que tiraram o olho dele, o menino correu em busca daquela que lhe deu a vida. Quando se trata do pântano, os adultos costumam ser abandonados, mas como se tratava de uma criança, a vila decidiu recorrer à ajuda de vocês.\n\nA viagem pelos ermos, caminhando sobre campos ondulados de dia e dormindo sob as estrelas de noite é uma jornada cansativa, mas agradável. Ou era.\n\nAo longo da manhã de hoje, o terreno mudou. As colinas suaves viraram uma planície e a relva deu lugar a poças de água e vegetação escura. Era um pântano. Sem alternativa, vocês seguiram em frente, afundando suas botas na lama fria e fétida.\n\nNo meio da travessia, uma figura surgiu de trás de uma árvore retorcida: um cavalo tão branco que parecia emitir luz própria. Ele relinchou suavemente e inclinou o pescoço, como se os convidando a montá-lo.\n\nMas vocês conheciam as lendas. Aquele era o aughisk, uma criatura bela, mas maligna. Quando uma pessoa monta no aughisk, seu corpo se mescla ao da criatura e ela não consegue mais desmontar. O aughisk então mergulha nas águas, afogando a vítima.\n\nCientes do ardil da criatura, vocês a ignoraram. Ela bafejou e disparou em galope, desaparecendo entre a vegetação.\n\nSozinhos mais uma vez, vocês retomaram a marcha. Porém, uma névoa cinzenta e espessa logo começou a se erguer… como se algo no pântano houvesse despertado.”',
        acoes: [{ t: 'Distribuir as fichas e deixar cada jogador escolher seu personagem' }, { t: 'Ler a narração de abertura' }, { t: 'Avançar para a Cena 1' }],
        prox: ['c2'] },
      { id: 'c2', n: 'Cena 1: Os Afogados', mapa: 'pantano', fx: 280, fy: 40,
        desc: 'Combate. Os personagens atravessam o pântano enevoado e vultos se aproximam de todas as direções: uma horda de cadáveres reerguidos (afogados), entre eles os restos de Áine, mãe de Oisín. Não é possível encontrar Oisín entre eles nesta cena.\n\nLeia: “Vocês estão atravessando o pântano escuro e enevoado, pisando em água turva e desviando de raízes e galhos duros e espinhentos.” Peça que se descrevam e que todos façam um teste de Percepção (DT 10). Quem tem Percepção d10 ou maior (como Malik) passa automaticamente.\n\nPassaram: “Vocês veem vultos se arrastando entre a vegetação, vindo na sua direção. Graças à névoa é difícil ver algo além de formas indistintas, mas são vários, se aproximando de todas as direções. Vocês têm poucos instantes antes que os vultos cheguem. O que vão fazer?” Têm uma rodada (rodada 0) para sacar armas, atacar à distância (redução de passo por sacar a arma e outra pela névoa, cumulativas) ou usar habilidades. Não há como fugir. Quem falhou não percebe nada e não age, mesmo que avisem.\n\nOs afogados chegam: cadáveres de homens e mulheres cobertos de lama e vegetação, com água e lodo vertendo de buracos na pele, da boca e dos olhos. Um afogado para cada personagem. Todos sofrem d6 de dano emocional e fazem Disciplina (DT 10); quem falhar recebe um dado de pavor.\n\nCada rodada tem fases: 1) Geral (qualquer ação que não seja ataque), 2) Ataques à distância, 3) Ataques corpo a corpo. Quem age em uma fase não age nas seguintes.\n\nMãe, mesmo após a morte: se alguém estiver muito perto ou for agarrado por um afogado, leia: “Estando tão perto, fica óbvio para você que o cadáver decrépito foi uma mulher em vida, usando os restos das roupas que foram descritas como pertences de Áine, a mãe de Oisín.”',
        acoes: [
          { t: 'Todos descrevem seus personagens e fazem teste de Percepção (DT 10); Percepção d10 ou maior passa direto' },
          { t: 'Rodada 0: quem passou pode sacar armas, atacar à distância (com reduções de passo) ou usar habilidades. No fim, os afogados chegam' },
          { t: 'Adicionar um afogado por personagem na ordem de jogada' },
          { t: 'Todos sofrem d6 de dano emocional e fazem Disciplina (DT 10); quem falhar recebe um dado de pavor' },
          { t: 'Rodada 1: fases Geral, Distância e Corpo a corpo. Cada afogado ataca com Garras (contra quem o ataca, teste oposto; senão DT 7)' },
          { t: 'Rodada 2: cada afogado ataca com Afogar. No fim da rodada, quem está sendo afogado perde d6 PV' },
          { t: 'Rodada 3 em diante: afogados que estão afogando alguém não agem. A vítima precisa vencer Acrobacia ou Luta oposto para se soltar (redução de passo). Perde d6 PV no fim de cada rodada' },
          { t: 'Se mencionarem a mãe, ler o trecho “Mãe, mesmo após a morte”' },
          { t: 'Quando o último afogado cair, a cena termina. Avançar para a Cena 2' }],
        prox: ['c3'] },
      { id: 'c3', n: 'Cena 2, Fase 1: A Enxurrada', mapa: 'pantano', fx: 530, fy: 40,
        desc: 'Perseguição de 4 rodadas.\n\nLeia: “O último afogado é destruído e o pântano fica em silêncio. De início parece uma vitória, mas suas esperanças se esvaem quando vocês percebem uma névoa se erguendo. Logo, não enxergam quase nada, só sentem a água fria nos pés e as raízes retorcidas se enroscando nos tornozelos. Por um instante, nada acontece. Até que, da névoa atrás de vocês, surge um cavalo descarnado, seus músculos expostos e pulsantes. Do lombo dele cresce o torso de um homem também descarnado, os ossos das costelas aparecendo por baixo da pele rasgada. O corpo do cavalo e do homem são fundidos um ao outro como ferro derretido. Empinando o corpo equino e erguendo os braços humanos, o aughisk ergue uma enxurrada de água podre, uma parede líquida de lodo que avança contra vocês com força destruidora.\n\nÉ nesse instante que um ponto de luz corta a névoa. Parece uma tocha ou fogueira, e está a dezenas de passos de vocês, em um pedaço de terra firme que se ergue acima da água. O lugar pode ser um refúgio contra a enxurrada… Desde que vocês consigam alcançá-lo antes da água!”\n\nPresença Aterradora: todos que veem o aughisk sofrem 2d6 de dano emocional (Disciplina DT 10 reduz à metade; NEX 35%+ evita).\n\nUm personagem que acumule 25 pontos de avanço (PA) chega à elevação e está seguro. A água atinge quem tem menos de 5 PA no fim da 2ª rodada, menos de 15 PA no fim da 3ª e menos de 25 PA no fim da 4ª. Atingido: é derrubado e empurrado para longe, não pode mais agir (nem ser carregado) e sofre d6 de dano por rodada até o fim da perseguição. Dano total: derrubado na 2ª rodada, 3d6; na 3ª, 2d6; na 4ª, d6.\n\nFôlego: no início, cada um recebe dados de fôlego (d4: 2d6, d6: 3d6, d8: 4d6, d10: 5d6, d12: 6d6, conforme o Vigor) para usar como dados bônus em testes de avançar.',
        acoes: [
          { t: 'Aughisk surge e usa Presença Aterradora (2d6 emocional, Disciplina DT 10 reduz à metade, NEX 35%+ evita)' },
          { t: 'Cada jogador anota seus dados de fôlego (metade do Vigor em d6: d4 2d6, d6 3d6, d8 4d6, d10 5d6, d12 6d6)' },
          { t: 'Rodada 1: todos fazem a ação Avançar (Atletismo DT 10). Passou: PA igual à rolagem alta; falhou: rolagem baixa. Esforço Extra: +1 passo, perde d4 PV (cumulativo: 2d4, 3d4…). Carregar Outro: avança com redução de passo e iguala o PA do carregado ao seu' },
          { t: 'Fim da rodada 2: a água atinge quem tem menos de 5 PA (derrubado, d6 por rodada)' },
          { t: 'Fim da rodada 3: a água atinge quem tem menos de 15 PA' },
          { t: 'Fim da rodada 4: a água atinge quem tem menos de 25 PA. A fase termina e todos estão na ilhota, por conta própria ou arrastados' },
          { t: 'Avançar para a Fase 2' }],
        prox: ['c4'] },
      { id: 'c4', n: 'Cena 2, Fase 2: A Ilhota', mapa: 'ilhota', fx: 780, fy: 40,
        desc: 'Três rodadas livres para se recuperar e investigar. Termina em 3 rodadas independentemente do que fizerem (4 se o crânio do cavalo for destruído antes da Fase 3).\n\nLeia: “Vocês estão molhados e sujos de lama, raízes e restos mortais das vítimas do pântano, mas pelo menos chegaram na elevação, agora transformada em uma pequena ilhota pela enxurrada. Com pavor, vocês percebem que não há nenhuma saída, e que vocês talvez estejam exatamente onde a criatura queria… Porém, o lugar não está vazio. À esquerda, há um grande arbusto, cujas folhagens emaranhadas formam uma cúpula fechada; no centro, uma árvore seca e retorcida, e, à direita, uma carroça tombada. Por fim, no centro da ilhota, há uma grande pilha de pedras, no topo da qual arde uma grande tocha com chamas douradas, a fonte da luz que os guiou até aqui. Vocês sabem que não têm muito tempo. O aughisk sabe que vocês estão aqui e está chegando. O que vocês fazem?”\n\nA ilhota tem 4 pontos de interesse (veja os números no mapa): 1 Arbusto, 2 Árvore, 3 Carroça e 4 Pilha de pedras (com 4.1 Esqueleto e 4.2 Tocha). Zona 1: círculo de pedras. Zona 2: borda externa da ilhota. A ilhota é um beco sem saída, mas é também a origem da criatura e traz a chave para derrotá-la.\n\nNo fim da 2ª rodada, leia: “Pela névoa, vocês veem a silhueta macabra do aughisk saindo das águas e subindo a elevação. Ele vai chegar a qualquer instante.” Deixe claro que a 3ª rodada é a última antes da criatura chegar.',
        acoes: [
          { t: 'Ler a descrição da ilhota e perguntar o que fazem' },
          { t: 'Rodada 1: rodada livre (curar, investigar os pontos de interesse)' },
          { t: 'Rodada 2: rodada livre. No fim, ler a silhueta do aughisk subindo a elevação' },
          { t: 'Rodada 3: última rodada livre antes da criatura chegar. A fase termina' },
          { t: 'Avançar para a Fase 3' }],
        prox: ['c5'] },
      { id: 'c5', n: 'Cena 2, Fase 3: O Confronto', mapa: 'ilhota', fx: 1030, fy: 40,
        desc: 'O aughisk (chefe, 40 PV, RD 10) ataca e inicia o combate. A fase dura até a criatura ser destruída ou todos morrerem. Os personagens podem continuar investigando os pontos de interesse: idealmente se dividem entre lutar e resolver o enigma de medo da criatura.\n\nCiclo do aughisk: rodada 1, ataque corpo a corpo contra o personagem mais forte que alcançar; 2, Investida Equina; 3, começa a Enxurrada de Morte; 4, conclui a Enxurrada de Morte; 5, reinicia o ciclo.\n\nMais afogados: no início da 2ª rodada, afogados se erguem das águas e gastam a ação chegando na ilhota. Atacam a partir da 3ª (em terra firme só usam Garras). Novos afogados surgem a cada duas rodadas (4ª, 6ª, 8ª…), atacando a partir da rodada seguinte. Quantidade por onda: metade dos personagens (3 personagens: 1; 4 ou 5: 2; 6: 3). Se um afogado matar um personagem, leva-o para o fundo do pântano e sai do combate.\n\nO destino de Oisín: na primeira onda de afogados, Oisín estará entre eles. Leia: “Um dos afogados, apesar do estado deplorável e da aparência deformada semelhante aos demais, ainda carrega os traços da aparência do jovem Oisín.” Se derrotarem o aughisk antes de qualquer afogado aparecer, encontram o cadáver de Oisín no pântano antes do fim da missão.\n\nTributo Mortal: se o aughisk começar uma rodada com 20 PV ou menos, os afogados na ilhota gastam a ação geral caminhando até ele e explodem em lodo preto; ele recupera 10 PV por afogado.\n\nEnigma de Medo (a solução): destruir o crânio do cavalo (aughisk atordoado 1 rodada e perde a RD) e usar a tocha paranormal contra ele ou contra um afogado (a tocha é destruída). A balista, depois de consertada e municiada, também causa dano pesado.\n\nSe o aughisk for derrotado, todos os afogados viram cadáveres humanos e caem no chão.',
        acoes: [
          { t: 'Adicionar o Aughisk à ordem de jogada (PV 40, RD 10)' },
          { t: 'Rodada 1: aughisk ataca em corpo a corpo o personagem mais forte que alcançar' },
          { t: 'Rodada 2: Investida Equina. Afogados da primeira onda se erguem (Oisín está entre eles) e vão para a ilhota' },
          { t: 'Rodada 3: aughisk começa a Enxurrada de Morte. Afogados da primeira onda começam a atacar' },
          { t: 'Rodada 4: aughisk conclui a Enxurrada de Morte (Acrobacia DT 13; falha 2d6 e caído, passa d6). Segunda onda de afogados se ergue' },
          { t: 'Rodada 5: aughisk volta ao ataque corpo a corpo. Segunda onda começa a atacar' },
          { t: 'Rodada 6: Investida Equina. Mais afogados se erguem' },
          { t: 'Rodada 7: nova Enxurrada de Morte. Terceira onda ataca. Siga o mesmo ciclo nas rodadas seguintes' },
          { t: 'Com 20 PV ou menos no início da rodada: Tributo Mortal (afogados explodem nele, +10 PV cada)' },
          { t: 'Fim do combate: ler o Final Bom (aughisk destruído) ou o Final Ruim (todos morreram)' }],
        prox: ['c6'] },
      { id: 'c6', n: 'Epílogo', mapa: 'pantano', fx: 1280, fy: 40,
        desc: 'FINAL BOM: “Com a destruição do aughisk, nada resta da criatura senão uma poça grotesca de lodo que é tragada pelo pântano. Os afogados, agora cadáveres espalhados aos montes pelos charcos ao redor, finalmente encontraram descanso. Resta atravessar as águas lamacentas e vagar de volta com a resposta sobre o destino de Oisín, sua mãe Áine, e tantos outros desaparecidos no pântano. Graças a vocês, por agora, a humanidade deu cabo do paranormal.”\n\nFINAL RUIM: “Os enviados para o resgate do jovem Oisín acabaram se somando ao número de desaparecidos no pântano, junto do garoto e de sua mãe. Nos meses que se seguiram, mais e mais viajantes perdidos no pântano foram atraídos pela misteriosa tocha, afogados e unidos a uma quantidade cada vez maior de cadáveres ambulantes. Logo, todo o pântano estará tomado pelo aughisk e seus afogados.”',
        acoes: [{ t: 'Se os personagens derrotaram o aughisk, ler o Final Bom' }, { t: 'Se morreram, ler o Final Ruim' }],
        prox: [] },
      { id: 'c7', n: 'Bastidores: o que de fato aconteceu', mapa: null, fx: 530, fy: 170,
        desc: 'Só para o mestre. Décadas atrás, Broccan, um monge solitário, encontrou uma tocha de chama dourada inapagável de Conhecimento num vilarejo misterioso e, acreditando ser uma relíquia sagrada, construiu um “farol” (a pilha de pedras com a tocha no topo) para guiar viajantes perdidos pelo pântano.\n\nSalteadores liderados por Uldan fugiam da lei e só não se perderam por causa da tocha. Em vez de agradecer, Uldan torturou e matou o monge com um disparo de sua balista. Os bandidos tomaram a ilhota e passaram a usá-la para atrair, roubar, matar e afundar viajantes. Dezenas de vítimas depois, um nobre atravessou o pântano montado em seu belo cavalo branco e foi assassinado pelos bandidos. A montaria gerou discórdia e eles lutaram entre si; Uldan foi o último sobrevivente, mortalmente ferido.\n\nOutros viajantes viram o cavalo entre os cadáveres, mataram o animal ao lado de uma árvore e fugiram, espalhando a lenda do cavalo “que atraía pessoas para sua morte no pântano”. A Membrana se enfraqueceu e uma criatura de Morte surgiu: o líder dos salteadores, mesclado ao cavalo que causou sua morte e condenado a atrair vítimas para as águas.\n\nOs afogados são as vítimas cuja última ação em vida foi seguir a luz da tocha. Enquanto acesa, ela perturba os mortos do pântano, como se os provocasse com a verdade sobre suas mortes.',
        acoes: [{ t: 'Ler antes de mestrar (spoilers)' }],
        prox: [] }
    ],
    pontos: [
      { id: 'p1', l: '1', n: 'Arbusto: a balista', mapa: 'ilhota', cena: 'c4', x: 17, y: 72,
        nota: 'Grande arbusto de folhagens densas e emaranhadas; escondida atrás dele há uma balista, uma besta gigante.\n\nAptidão (guerra) ou Ofício DT 8: a balista é antiga, mas parece funcional. Falta só uma corda de cânhamo.\n\nConsertar: ter a corda de cânhamo (Carroça), gastar uma ação e passar em Aptidão (guerra) ou Ofício DT 7.\nMunicia: ter o virote de ferro (Esqueleto), gastar uma ação e passar em Atletismo DT 7.\nDisparar: ataque à distância, dano RA+10, ignora 5 de RD e deixa o alvo atordoado por 1 rodada.' },
      { id: 'p2', l: '2', n: 'Árvore: o crânio do cavalo', mapa: 'ilhota', cena: 'c4', x: 14, y: 21,
        nota: 'Árvore seca e retorcida; parece ter morrido gritando, com galhos como mãos deformadas.\n\nPercepção DT 6: sensação ruim, algo maligno por perto. DT 8: há uma fonte de manifestação aqui; se destruída, o poder do aughisk diminui.\nPesquisar DT 6: vinhas negras cobrem um buraco de onde verte lodo preto. DT 8: há algo grande e cinzento no buraco, como um escudo.\n\nPegar o crânio: gasta uma ação, sem teste, mas tocar no lodo causa d6 de dano de absorção e a visão dos massacres causa d6 de dano emocional.\nDestruir o crânio: 5 PV e RD 5. Ao ser destruído, o aughisk fica atordoado por 1 rodada e perde sua redução de dano. Se for antes da Fase 3, a Fase 2 ganha mais uma rodada (4 no total).' },
      { id: 'p3', l: '3', n: 'Carroça: baú de suprimentos', mapa: 'ilhota', cena: 'c4', x: 82, y: 53,
        nota: 'Carroça tombada de lado, metade afundada no solo, madeira inchada e escura. Pertenceu a um mercador morto pelo aughisk.\n\nPercepção DT 6: há mercadorias debaixo da carroça.\nErguer: uma ação, 1 PV e Atletismo DT 10. Se falhar, pode tentar de novo gastando outra ação e outro PV.\nConteúdo: tecidos estragados, uma corda de cânhamo (conserta a balista) e 2 bálsamos de confrei (uma ação, cura 2d4 PV).' },
      { id: 'p4', l: '4', n: 'Pilha de pedras (círculo de pedras)', mapa: 'ilhota', cena: 'c4', x: 51, y: 40,
        nota: 'Pilha de uns 7 metros de altura, erguida à mão por Broccan como farol. Na base há um esqueleto cravado por um virote de ferro; no topo, uma tocha acesa que exige as duas mãos.\n\nAtletismo DT 6: escalar não é fácil nem muito difícil; revela o desafio de acesso da Tocha.\nInspecionar DT 6: pote de argila caído com 1 bálsamo de confrei (2d4 PV).\nPercepção DT 6: inscrição entalhada. Lida por alguém treinado em Aptidão (erudição): “Os mortos estão vindo. O fogo os perturba. Atinja-os com o fogo!”\n\nQuem se aproxima sofre d4 de dano emocional ao ver o esqueleto.' },
      { id: 'p5', l: '4.1', n: 'Esqueleto de Broccan', mapa: 'ilhota', cena: 'c4', x: 47, y: 49,
        nota: 'Esqueleto muito antigo, trapos marrons, pregado por um virote de ferro de um metro.\n\nAptidão (guerra) ou Pontaria DT 6: o virote é de balista, não de besta comum; a pedra está corroída, é fácil arrancá-lo. O virote está em ótimo estado.\nInspecionar DT 8: a mão direita do esqueleto segura algo; os dedos se desfazem e um crucifixo cai no chão.\n\nArrancar o virote: uma ação (interagir), sem teste. Pegar o crucifixo: ação livre; recebe d10 de bônus para usar em um único teste até o fim da cena.' },
      { id: 'p6', l: '4.2', n: 'Tocha paranormal', mapa: 'ilhota', cena: 'c4', x: 51, y: 25,
        nota: 'No alto da pilha, tocha com brilho dourado forte e doentio (chamas de Conhecimento).\n\nDesafio de acesso (escalar): a cada ação, subir rápido (DT 8, soma a rolagem alta) ou com cautela (DT 6, soma a rolagem baixa). Com 10 pontos chega ao topo. Falhou: cai e sofre dano igual aos pontos acumulados.\nPercepção DT 6: sensação ruim, faz parte do que acontece. DT 8: fonte de manifestação, deve ser destruída. DT 10: só o próprio paranormal a destrói; se a tocha perturba algo, esse algo pode destruí-la.\nEstá enfiada numa estrutura de ferro, fácil de tirar com as duas mãos. Tirar do suporte não gasta ação nem teste, mas é preciso descer (mesmo desafio).\n\nDestruir: usada em ataque corpo a corpo (ou a distância, amarrada no virote da balista) contra criatura paranormal (aughisk ou afogado): dano RA+10, ignora 5 de RD, alvo atordoado por 1 rodada. A tocha é destruída ao ser usada.' }
    ],
    tokens: []
  }
];
