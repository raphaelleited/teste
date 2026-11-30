// Dark Souls III - guia por área. Fonte: Fextralife DS3 Wiki e Game Checklists (game-checklists.com/darksouls3).
const W = "https://darksouls3.wiki.fextralife.com/";
const G = "https://game-checklists.com/darksouls3/";

const areas = [
  "Cemetery of Ash e Firelink Shrine", "High Wall of Lothric", "Undead Settlement",
  "Road of Sacrifices e Farron Keep", "Cathedral of the Deep", "Catacombs of Carthus e Smouldering Lake",
  "Irithyll, Anor Londo e Irithyll Dungeon", "Profaned Capital", "Lothric Castle e Grand Archives",
  "Áreas opcionais finais", "Final · Kiln of the First Flame", "Coleções (várias áreas e várias jogadas)",
];

// [palavras-chave do nome em inglês, área, com quem, como, link, aviso de softlock/perdível]
const items = [
  ["enkindle", 0, "Qualquer fogueira", "Acenda sua primeira fogueira no Cemetery of Ash.", W + "Bonfires", ""],
  ["embrace", 0, "Iudex Gundyr", "Fique embered pela primeira vez. Derrotar Iudex Gundyr já faz isso (ou use um Ember).", W + "Ember", ""],
  ["iudex", 0, "Iudex Gundyr", "Chefe do Cemetery of Ash.", W + "Iudex_Gundyr", ""],

  ["vordt", 1, "Vordt of the Boreal Valley", "Chefe no fim do High Wall of Lothric.", W + "Vordt_of_the_Boreal_Valley", ""],
  ["wayofblue", 1, "Emma (segundo o guia consultado)", "A aliança é entregue no High Wall of Lothric.", W + "Way_of_Blue", ""],

  ["greatwood", 2, "Curse-rotted Greatwood", "Chefe no fim do Undead Settlement. Dropa o Transposing Kiln, que permite trocar almas com Ludleth.", W + "Curse-Rotted_Greatwood", ""],
  ["sunlight", 2, "Entrada escondida (sem NPC)", "Da grande fogueira do pátio, vá pelo arco à esquerda, entre na porta e ache a parede ilusória para cair no local da aliança.", W + "Warrior_of_Sunlight", ""],
  ["moundmaker", 2, "Holy Knight Hodrick (na gaiola)", "Da fogueira principal, siga pela ponte, vá à direita pelos barris, suba na casa com muitos atiradores e desça até o NPC na gaiola. Fale com ele.", W + "Mound-Maker", "Cornyx também fica preso aqui: solte-o no topo do prédio perto da fogueira Cliff Underside e mande-o ao Firelink (ver Softlocks)."],

  ["bluesentinels", 3, "Horace the Hushed", "Fale com Horace na fogueira Halfway Fortress.", W + "Blue_Sentinels", "Nunca conte a Anri onde Horace está: ela vai atrás dele e morre."],
  ["crystalsage", 3, "Crystal Sage (dá para invocar Eygon)", "Chefe no fim da Crucifixion Woods.", W + "Crystal_Sage", "A alma serve para Crystal Hail ou outro item com Ludleth, só um por jogada."],
  ["watchdogs", 3, "Old Wolf of Farron", "Fale com o Old Wolf na fogueira de mesmo nome em Farron Keep.", W + "Watchdogs_of_Farron", ""],
  ["abysswatchers", 3, "Abyss Watchers", "Chefe de Farron Keep. Muitas quests dependem deste momento.", W + "Abyss_Watchers", "Antes de matá-los: Yoel precisa ter escolhido Draw Out True Strength 5 vezes, e só aqui dá para invocar Heysel (Proper Bow)."],

  ["deacons", 4, "Deacons of the Deep", "Chefe da Cathedral of the Deep. A sala fica atrás do grande altar; o acesso mais rápido é pela fogueira Rosaria's Bed Chamber.", W + "Deacons_of_the_Deep", ""],
  ["rosaria", 4, "Rosaria, Mother of Rebirth", "Receba o item da aliança de Rosaria.", W + "Rosaria%27s_Fingers", "Subir de rank ou entregar Pale Tongue estraga a quest da Sirris. Pegue o item, não suba rank e não dê Pale Tongue até terminar Sirris."],

  ["wolnir", 5, "High Lord Wolnir", "Chefe no fim das Catacombs of Carthus.", W + "High_Lord_Wolnir", ""],
  ["olddemonking", 5, "Old Demon King", "Chefe opcional de Smouldering Lake.", W + "Old_Demon_King", ""],

  ["faithful", 6, "Archdeacon McDonnell", "Na fogueira Water Reserve (Irithyll), fale com McDonnell para receber o item da aliança.", W + "Aldrich_Faithful", ""],
  ["darkmoon", 6, "Yorshka (Anor Londo)", "Fale com Yorshka e faça o gesto Darkmoon Loyalty, que vem da quest da Sirris.", W + "Blades_of_the_Darkmoon", "Não quebre a quest da Sirris antes de pegar o gesto."],
  ["sulyvahn", 6, "Pontiff Sulyvahn", "Chefe central de Irithyll. Afeta várias quests.", W + "Pontiff_Sulyvahn", ""],
  ["aldrich", 6, "Aldrich, Devourer of Gods", "Chefe no fim de Anor Londo.", W + "Aldrich,_Devourer_of_Gods", ""],

  ["yhorm", 7, "Yhorm the Giant", "Chefe no fim da Profaned Capital.", W + "Yhorm_the_Giant", "Siegward termina aqui; resgate-o do poço antes (ele dá o Emit Force)."],

  ["dancer", 8, "Dancer of the Boreal Valley", "Chefe na Emma's Chapel. Exige o Basin of Vows para começar.", W + "Dancer_of_the_Boreal_Valley", ""],
  ["dragonslayer", 8, "Dragonslayer Armour", "Chefe no fim do Lothric Castle.", W + "Dragonslayer_Armour", ""],
  ["lothric", 8, "Lothric, Younger Prince", "Chefe no fim do Grand Archives. Momento importante para as quests de Sirris e Orbeck.", W + "Lothric,_Younger_Prince", "Orbeck precisa ter recebido todos os pergaminhos antes de se mudar para cá."],

  ["oceiros", 9, "Oceiros, the Consumed King", "Chefe de Consumed King's Garden (área opcional).", W + "Oceiros,_the_Consumed_King", ""],
  ["untendedgraves", 9, "Parede ilusória na última sala de Oceiros", "Derrote Oceiros e revele a parede ilusória na sala final.", W + "Untended_Graves", ""],
  ["champion", 9, "Champion Gundyr", "Chefe no meio de Untended Graves.", W + "Champion_Gundyr", ""],
  ["archdragonpeak", 9, "Altar do dragão fora de Irithyll Dungeon", "Faça o gesto Path of the Dragon perto do altar do dragão para liberar a área. O local do gesto está no guia de Gestures.", W + "Archdragon_Peak", ""],
  ["ancientwyvern", 9, "Ancient Wyvern", "Atrás do grande portão de Archdragon Peak. Suba até a plataforma acima da cabeça dele e dê um golpe plunging quando a cabeça baixar.", W + "Ancient_Wyvern", ""],
  ["namelessking", 9, "The Nameless King", "Chefe no fim de Archdragon Peak.", W + "Nameless_King", "A alma dele tem 3 trocas únicas com Ludleth: uma por jogada (3 jogadas)."],

  ["linkthefirstflame", 10, "Soul of Cinder", "Final padrão. Derrote o Soul of Cinder e acenda a chama.", W + "Endings", "Não tenha 8 Dark Sigils e não invoque a Fire Keeper."],
  ["endoffire", 10, "Fire Keeper", "Entregue o Eyes of a Fire Keeper (vem de Untended Graves) à Fire Keeper e invoque-a contra o Soul of Cinder.", W + "Endings", "Cada final exige uma jogada. Com save duplicado dá para ver todos em um personagem."],
  ["usurpation", 10, "Yuria, Anri e Yoel", "Precisa de 8 Dark Sigils (Anri e Yoel). No fim, invoque Yuria e toque a chama sem a Fire Keeper.", W + "Endings", "O final mais difícil. Não conte onde Horace está, não mate o Pilgrim na Church of Yorshka, não irrite Yuria e faça Draw Out True Strength 5x antes dos Abyss Watchers."],

  ["ultimateestus", 11, "Blacksmith Andre", "Colete as Estus Shards (11 segundo o PowerPyx) e entregue a Andre no Firelink Shrine.", G + "all-estus-shards/", ""],
  ["ultimatebonfire", 11, "Fogueira do Firelink Shrine", "Colete as Undead Bone Shards (10) e use na fogueira do Firelink Shrine.", G + "all-undead-bone-shards/", ""],
  ["infusion", 11, "Blacksmith Andre", "Faça as 15 infusões (heavy, sharp, refined, raw, crystal, simple, fire, chaos, lightning, blessed, deep, dark, blood, poison, hollow). Leve Coals a Andre e use a Gem de cada tipo.", G + "all-coals/", ""],
  ["supreme", 11, "Blacksmith Andre", "Leve uma arma comum ao nível máximo. Armas especiais e transpostas (Twinkling Titanite) param em +5 e não contam.", W + "Upgrades", ""],
  ["masterofrings", 11, "Vários", "107 anéis, incluindo as versões +1 (NG+) e +2 (NG++). O anel da DLC não conta.", G + "all-rings/", "Silvercat Ring (Sirris) e Proper Bow (Heysel) não cabem na mesma jogada."],
  ["sorceries", 11, "Orbeck, Yoel/Yuria, Karla, Ludleth", "34 sorceries da campanha base. Veja a aba Itens por área.", G + "all-sorceries/", "Orbeck precisa de 10 de Int para ser recrutado. Chameleon: não mate o assassino-estátua."],
  ["pyromancies", 11, "Cornyx, Karla, Ludleth", "27 pyromancies da campanha base. Veja a aba Itens por área.", G + "all-pyromancies/", "Cornyx e Karla precisam ser resgatados."],
  ["miracles", 11, "Irina, Karla, Ludleth", "35 miracles da campanha base. Veja a aba Itens por área.", G + "all-miracles/", "Dê os tomos escuros a Karla, não a Irina."],
  ["expression", 11, "Vários", "Todos os gestos. É a conquista que impede 100% em uma só jogada.", G + "all-gestures/", "Proper Bow só vem da invocação de Heysel, que quebra a quest da Sirris: use outra jogada."],
  ["darksoul", 11, "Você", "A platina: todas as outras conquistas.", W + "Trophy_and_Achievement_Guide", ""],
];

const softlocks = [
  ["Proper Bow × Sirris (o único conflito sem solução)", "Para o gesto Proper Bow você oferece uma Pale Tongue a Rosaria e invoca Yellowfinger Heysel antes dos Abyss Watchers. Isso encerra a quest da Sirris e você perde o Silvercat Ring e o gesto Darkmoon Loyalty nessa jogada. Faça um em cada jogada (o Proper Bow costuma ficar para a segunda)."],
  ["Leonhard × Sirris", "Subir de rank em Rosaria's Fingers estraga a quest da Sirris. Pegue o item da aliança, não suba rank e só dê Pale Tongue a Rosaria depois que Sirris terminar (logo após os Twin Princes). Leonhard espera."],
  ["Anri: nunca conte onde Horace está", "Se você disser, ela vai procurá-lo e morre. Matar o Pilgrim na Church of Yorshka leva ao final Aldrich da Anri, irrita Yuria (ela sai do Firelink) e anula o final Usurpation of Fire."],
  ["Yoel e Yuria", "Mande Yoel ao Firelink assim que possível e escolha Draw Out True Strength 5 vezes antes dos Abyss Watchers, ou essa ramificação falha. Yuria só aparece se Yoel terminar."],
  ["Yuria × Londor Pale Shade", "O Pale Shade só invade se você estiver mal com Yuria. Irritar Yuria quebra o Usurpation. Absolvição custa seu nível × 1000 almas e é preciso pagar após cada invasão. Deixe o Pale Shade para a segunda jogada."],
  ["Yuria × Orbeck", "Yuria sugere eliminar Orbeck. Não faça isso na jogada principal. Ele morre no Grand Archives de qualquer forma e você ainda ganha as recompensas."],
  ["Orbeck: 10 de Int e pergaminhos", "Você precisa de 10 de Int para recrutá-lo na Road of Sacrifices. Entregue todos os pergaminhos e compre as magias para ele se mudar para o Grand Archives. Se ele morrer, dê as Cinzas de Orbeck à Shrine Handmaid para comprar com ela."],
  ["Irina: tomos escuros", "Dê os tomos Deep e Londor a Karla, não a Irina: se Irina receber, a quest sombria dela começa e Eygon a leva embora. Compre todos os milagres normais dela antes. Se ela morrer, dê as Cinzas de Irina à Handmaid."],
  ["Karla e Cornyx", "Karla é libertada na Irithyll Dungeon com a Jailer's Key Ring. Cornyx está no topo do prédio perto da fogueira Cliff Underside (Undead Settlement): fale com ele e mande-o ao Firelink. Sem eles você perde várias pyromancies, sorceries e milagres."],
  ["Siegward e Emit Force", "Resgate Siegward do poço perto da fogueira Cleansing Chapel. Só assim ele entrega o Emit Force em Irithyll."],
  ["Chameleon", "Cai do assassino disfarçado de estátua na Church of Yorshka. Não o mate ali. Siga a quest da Anri e pegue a magia do corpo dele depois."],
  ["Almas de chefe: uma troca por jogada", "Quase toda alma tem duas recompensas com Ludleth e você escolhe uma. Para as magias, escolha a magia, não a arma. A alma do Nameless King tem três trocas, o que exige 3 jogadas."],
  ["Bountiful Sunlight", "Vem da Soul of Rosaria, que Leonhard dropa quando você o mata ao fim da quest dele."],
  ["Um final por jogada", "Cada final exige a própria jogada. Com save duplicado dá para ver todos em um personagem. Duplique o save depois de derrotar o Soul of Cinder."],
  ["Anéis +1 e +2", "Só aparecem em NG+ e NG++. Você acaba em NG++ de qualquer jeito (3 jogadas)."],
];

const itemAreas = [
  "Firelink · Shrine Handmaid", "Firelink · Orbeck of Vinheim", "Firelink · Yoel / Yuria of Londor", "Firelink · Cornyx",
  "Firelink · Irina of Carim", "Firelink · Karla", "Firelink · Ludleth (troca de almas de chefe)",
  "Road of Sacrifices e Farron Keep", "Cathedral of the Deep", "Catacombs of Carthus e Smouldering Lake",
  "Irithyll of the Boreal Valley", "Irithyll Dungeon e Profaned Capital", "Grand Archives", "Archdragon Peak", "Recompensas de aliança",
];

// tipo|nome (inglês)|área|onde/preço|nota (! = perdível)
// S sorcery, P pyromancy, M miracle, K item-chave (pergaminho/tomo)
const collection = [
  "S|Soul Arrow|0|2000 almas|Yoel, Yuria e Orbeck vendem por 1000.",
  "S|Farron Dart|0|1000 almas|",
  "M|Heal Aid|0|500 almas|Ela também vende as magias de Irina se você entregar as Cinzas de Irina.",

  "S|Great Soul Arrow|1|3000 almas|", "S|Great Heavy Soul Arrow|1|4000 almas|", "S|Farron Flashsword|1|3000 almas|",
  "S|Spook|1|2000 almas|", "S|Aural Decoy|1|2000 almas|", "S|Pestilent Mist|1|1000 almas|Depois de entregar qualquer pergaminho.",
  "S|Cast Light|1|1000 almas|Precisa do Golden Scroll.", "S|Repair|1|2000 almas|Precisa do Golden Scroll.",
  "S|Hidden Weapon|1|1500 almas|Precisa do Golden Scroll.", "S|Hidden Body|1|3000 almas|Precisa do Golden Scroll.",
  "S|Twisted Wall of Light|1|6000 almas|Precisa do Golden Scroll.",
  "S|Great Farron Dart|1|2000 almas|Precisa do Sage's Scroll.", "S|Farron Hail|1|5000 almas|Precisa do Sage's Scroll.",
  "S|Soul Spear|1|5000 almas|Precisa do Logan's Scroll.", "S|Homing Soulmass|1|6000 almas|Precisa do Logan's Scroll.",
  "S|Crystal Magic Weapon|1|10000 almas|Precisa do Crystal Scroll.", "S|Crystal Soul Spear|1|15000 almas|Precisa do Crystal Scroll.",
  "S|Homing Crystal Soulmass|1|18000 almas|Precisa do Crystal Scroll.",

  "S|Heavy Soul Arrow|2|2000 almas|Orbeck também vende.", "S|Soul Greatsword|2|5000 almas|Orbeck também vende.",
  "S|Magic Weapon|2|5000 almas|Orbeck também vende.", "S|Magic Shield|2|3000 almas|Orbeck também vende.",
  "K|Londor Braille Divine Tome|2|Yuria vende|!Só existe se a quest de Yoel/Yuria estiver intacta. Entregue-o a Karla.",

  "P|Fireball|3|1000 almas|", "P|Fire Surge|3|1000 almas|", "P|Great Combustion|3|3000 almas|", "P|Flash Sweat|3|1500 almas|",
  "P|Fire Orb|3|3000 almas|Precisa do Great Swamp Pyromancy Tome.", "P|Bursting Fireball|3|5000 almas|Precisa do Great Swamp Pyromancy Tome.",
  "P|Poison Mist|3|2000 almas|Precisa do Great Swamp Pyromancy Tome.", "P|Profuse Sweat|3|2000 almas|Precisa do Great Swamp Pyromancy Tome.",
  "P|Acid Surge|3|6000 almas|Precisa do Carthus Pyromancy Tome.", "P|Carthus Beacon|3|8000 almas|Precisa do Carthus Pyromancy Tome.",
  "P|Carthus Flame Arc|3|10000 almas|Precisa do Carthus Pyromancy Tome.",
  "P|Chaos Storm|3|12000 almas|Precisa do Izalith Pyromancy Tome.", "P|Great Chaos Fire Orb|3|10000 almas|Precisa do Izalith Pyromancy Tome.",

  "M|Heal|4|1000 almas|", "M|Replenishment|4|1000 almas|", "M|Caressing Tears|4|1500 almas|", "M|Homeward|4|3000 almas|",
  "M|Med Heal|4|3500 almas|Precisa do Braille Divine Tome of Carim.", "M|Tears of Denial|4|10000 almas|Precisa do Braille Divine Tome of Carim.",
  "M|Force|4|1000 almas|Precisa do Braille Divine Tome of Carim.",
  "M|Bountiful Light|4|5000 almas|Precisa do Braille Divine Tome of Lothric.", "M|Blessed Weapon|4|8000 almas|Precisa do Braille Divine Tome of Lothric.",
  "M|Magic Barrier|4|5000 almas|Precisa do Braille Divine Tome of Lothric.",
  "K|Braille Divine Tome of Carim|4|Entregar a Irina|Onde achar: veja a lista Divine Tomes em game-checklists.com/darksouls3/all-divine-tomes/",
  "K|Braille Divine Tome of Lothric|4|Entregar a Irina|Onde achar: veja a lista Divine Tomes em game-checklists.com/darksouls3/all-divine-tomes/",

  "S|Affinity|5|15000 almas|", "S|Dark Edge|5|8000 almas|",
  "P|Fire Whip|5|10000 almas|Precisa do Quelana Pyromancy Tome.", "P|Firestorm|5|15000 almas|Precisa do Quelana Pyromancy Tome.",
  "P|Rapport|5|7000 almas|Precisa do Quelana Pyromancy Tome.",
  "P|Black Flame|5|10000 almas|Precisa do Grave Warden Pyromancy Tome.", "P|Black Fire Orb|5|10000 almas|Precisa do Grave Warden Pyromancy Tome.",
  "M|Deep Protection|5|4000 almas|Precisa do Deep Braille Divine Tome.", "M|Gnaw|5|2000 almas|Precisa do Deep Braille Divine Tome.",
  "M|Dark Blade|5|10000 almas|Precisa do Londor Braille Divine Tome.", "M|Vow of Silence|5|15000 almas|Precisa do Londor Braille Divine Tome.",
  "M|Dead Again|5|5000 almas|Precisa do Londor Braille Divine Tome.",
  "K|Deep Braille Divine Tome|5|Entregar a Karla|Onde achar: veja a lista Divine Tomes em game-checklists.com/darksouls3/all-divine-tomes/",

  "S|Crystal Hail|6|Alma do Crystal Sage|!Uma troca por jogada: escolha a magia, não o outro item.",
  "S|Deep Soul|6|Alma dos Deacons of the Deep|!Uma troca por jogada.",
  "S|White Dragon Breath|6|Alma do Oceiros|!Uma troca por jogada.",
  "P|Boulder Heave|6|Alma do Stray Demon|!Uma troca por jogada.",
  "P|Black Serpent|6|Alma do High Lord Wolnir|!Uma troca por jogada.",
  "P|Chaos Bed Vestiges|6|Alma do Old Demon King|!Uma troca por jogada.",
  "M|Lifehunt Scythe|6|Alma do Aldrich|!Uma troca por jogada.",
  "M|Soothing Sunlight|6|Alma da Dancer|!Uma troca por jogada.",
  "M|Bountiful Sunlight|6|Soul of Rosaria (Leonhard)|!Leonhard a dropa quando você o mata no fim da quest dele.",
  "M|Lightning Storm|6|Alma do Nameless King|!Uma troca por jogada (ele tem 3 opções).",
  "M|Sunlight Spear|6|Alma do Soul of Cinder|!Uma troca por jogada.",

  "K|Sage's Scroll|7|Farron Keep|Entregue a Orbeck.", "K|Golden Scroll|7|Farron Keep|Entregue a Orbeck.",
  "K|Great Swamp Pyromancy Tome|7|Road of Sacrifices|Entregue a Cornyx.",
  "S|Great Magic Weapon|7|Farron Keep Perimeter|Dentro da estrutura, depois do Ravenous Crystal Lizard, perto do atalho para Road of Sacrifices.",
  "P|Iron Flesh|7|Farron Keep|Vá à direita a partir da fogueira, na água.",
  "M|Lightning Spear|7|Farron Keep|Depois do Stray Demon, desça pelo portão até o dragão morto.",
  "M|Atonement|7|Farron Keep Perimeter|Na estrutura, caia pelo buraco na parede à direita.",

  "M|Seek Guidance|8|Cathedral of the Deep|Do Cleansing Chapel, pegue o elevador da direita até a sacada do Giant e siga para as vigas do outro lado (não o baú Mimic).",

  "K|Carthus Pyromancy Tome|9|Catacombs of Carthus|Entregue a Cornyx.", "K|Grave Warden Pyromancy Tome|9|Catacombs of Carthus|Entregue a Karla.",
  "K|Izalith Pyromancy Tome|9|Smouldering Lake|Entregue a Cornyx.", "K|Quelana Pyromancy Tome|9|Smouldering Lake|Entregue a Karla.",
  "P|Toxic Mist|9|Old King's Antechamber (Smouldering Lake)|Paredes ilusórias até um lago de lava. Leve resistência a fogo, Flash Sweat, Flame Stoneplate Ring e muito Estus.",
  "P|Sacred Flame|9|Old King's Antechamber (Smouldering Lake)|No segundo lago de lava, depois de Knight Slayer Tsorig. Mesmos cuidados com a lava.",
  "M|Lightning Stake|9|Abandoned Tomb (Smouldering Lake)|Mate o verme gigante posicionando-se para a balista abatê-lo (cerca de 2 minutos).",

  "S|Chameleon|10|Church of Yorshka|!Cai do assassino-estátua. Não o mate ali; pegue depois pela quest da Anri.",
  "M|Dorhys' Gnawing|10|Central Irithyll|Passe pelas duas Fire Witches, bata na grade direita da sacada para revelar a escada ilusória e mate o Evangelist.",
  "M|Great Heal|10|Church of Yorshka|Desça da fogueira, passe pela sala escura e entre no lago; vá ao canto direito.",
  "M|Emit Force|10|Distant Manor (Siegward)|!Siegward só entrega se você o tirou do poço antes.",

  "S|Great Magic Shield|11|Irithyll Dungeon|Última cela à esquerda, abra manualmente: o inimigo branco dropa.",
  "M|Lightning Blade|11|Irithyll Dungeon|No elevador do atalho, ande para fora na metade do trajeto.",
  "K|Logan's Scroll|11|Profaned Capital|Entregue a Orbeck.",
  "P|Profaned Flame|11|Profaned Capital|No pântano com ratos, pelo buraco na parede depois dos Jailers invisíveis.",
  "M|Wrath of the Gods|11|Profaned Capital|Suba no prédio, mate o sorcerer no telhado e entre pela cúpula.",
  "K|Karla (resgate)|11|Irithyll Dungeon|Abra a cela dela com a Jailer's Key Ring. Sem ela você perde várias magias.",

  "K|Crystal Scroll|12|Grand Archives|Cai do Crystal Sage menor na primeira sala. Entregue a Orbeck.",
  "S|Soul Stream|12|Grand Archives|Sala escura à direita do altar; suba até a segunda sacada, ache a parede ilusória e passe pela sala atrás.",
  "P|Power Within|12|Grand Archives|Puxe a alavanca da sala escura; a parede secreta se move.",
  "M|Divine Pillars of Light|12|Grand Archives|Do atalho do elevador, vá à esquerda pelos telhados, passe pelos 3 Winged Knights e desça a torre duas vezes.",

  "M|Great Magic Barrier|13|Archdragon Peak|Desça a escada, suba a escada ao lado de Havel e caia pelo buraco na parede à esquerda.",

  "S|Great Deep Soul|14|Aldrich Faithful, rank 1|Longo grind multiplayer ou de itens da aliança.",
  "P|Warmth|14|Mound-makers, rank 2|Longo grind multiplayer ou de itens da aliança.",
  "M|Sacred Oath|14|Warriors of Sunlight, rank 1|Grind de provas de aliança.",
  "M|Great Lightning Spear|14|Warriors of Sunlight, rank 2|Grind de provas de aliança.",
  "M|Darkmoon Blade|14|Blades of the Darkmoon, rank 2|Grind de provas de aliança.",
];

// ---- Anéis (107) e Gestos (33). Fonte: Fextralife DS3 Wiki (Rings, Gestures). ----
// Marcas: "+1" só em NG+, "+2" só em NG++ (Life Ring +2 já aparece em NG+, segundo a wiki). O anel +3 da DLC não conta.
itemAreas.push(
  "Anéis · Cemetery of Ash e Firelink Shrine", "Anéis · High Wall of Lothric", "Anéis · Undead Settlement",
  "Anéis · Road of Sacrifices e Farron Keep", "Anéis · Cathedral of the Deep", "Anéis · Catacombs of Carthus e Smouldering Lake",
  "Anéis · Irithyll e Anor Londo", "Anéis · Irithyll Dungeon e Profaned Capital", "Anéis · Lothric Castle e Grand Archives",
  "Anéis · Consumed King's Garden e Untended Graves", "Anéis · Archdragon Peak", "Anéis · compras, presentes e recompensas de NPC e aliança",
  "Anéis · Ludleth e transposição de almas",
  "Gestos · já vêm com você ou por ação simples", "Gestos · NPCs no Firelink Shrine", "Gestos · NPCs, eventos e locais pelo mundo"
);
collection.push(
  "R|Estus Ring|15|Firelink Shrine, torre à esquerda|Exige a Tower Key (Shrine Handmaid, 20.000 almas).",
  "R|Covetous Silver Serpent Ring|15|Firelink Shrine|Baú atrás de parede ilusória no topo, atrás do ninho do Pickle Pee.",
  "R|Speckled Stoneplate Ring +1|15|Cemetery of Ash · NG+|Na arena do primeiro Ravenous Crystal Lizard.",
  "R|Wolf Ring +2|15|Cemetery of Ash · NG++|Depois de Iudex Gundyr, atrás da porta dourada à esquerda.",

  "R|Ring of the Evil Eye +2|16|High Wall of Lothric · NG++|Da 2ª fogueira, desça ao telhado do primeiro Crystal Lizard e pela escada, passe pelo cavaleiro de lança até a sala com Estus Shard; o anel está atrás de um barril à esquerda.",
  "R|Fleshbite Ring +1|16|High Wall of Lothric · NG+|Da Tower on the Wall, no telhado cercado ao lado do telhado do undead que se transforma.",
  "R|Ring of Sacrifice|16|High Wall of Lothric|Num toldo no pátio (pulo curto). Outros: Yuria vende 3 por 5000, um na Road of Sacrifices, um no Consumed King's Garden e a troca de Loretta's Bone com o corvo.",

  "R|Chloranthy Ring|17|Undead Settlement|Depois do Demon com Siegward, suba na construção e salte para a torre; sob caixas perto do Mirrah Armor.",
  "R|Life Ring +1|17|Undead Settlement · NG+|Atrás de Siegward enquanto ele espera o Fire Demon.",
  "R|Flame Stoneplate Ring|17|Undead Settlement|Cadáver pendurado numa árvore sobre a entrada da torre do Giant (perto da gaiola dos Mound-makers).",
  "R|Bloodbite Ring|17|Undead Settlement|Esgoto abaixo da Cliff Underside ou perto da Dilapidated Bridge; o Large Hound-Rat dropa.",
  "R|Poisonbite Ring +1|17|Undead Settlement · NG+|No cemitério da bétula branca (onde o Giant atira), poço escondido num canto; o anel está atrás do poço.",
  "R|Hawk Ring|17|Undead Settlement|Cai do Giant no topo da torre.",
  "R|Flynn's Ring|17|Undead Settlement|Cadáver num telhado, na área do Fire Demon com Siegward.",
  "R|Fire Clutch Ring|17|Undead Settlement|Atrás da forca, numa ponte de madeira acima da fogueira Cliff Underside.",
  "R|Covetous Silver Serpent Ring +2|17|Undead Settlement · NG++|Telhado de um barraco no fundo da área do Siegward; desça da saliência de madeira fora da sala dos 2 Cathedral Evangelists.",

  "R|Chloranthy Ring +2|18|Road of Sacrifices · NG++|Da primeira fogueira, vá à carroça com dois Corvians; à esquerda do crow mage há uma saliência para descer.",
  "R|Great Swamp Ring|18|Road of Sacrifices|Dropado pelo Great Crab, subindo a escada perto da fogueira.",
  "R|Morne's Ring|18|Road of Sacrifices|Sob a ponte entre a 1ª e 2ª fogueiras; caia na caverna à direita do começo da ponte.",
  "R|Lingering Dragoncrest Ring +1|18|Road of Sacrifices · NG+|Ao lado do caranguejo gigante abaixo da fogueira Crucifixion Woods.",
  "R|Sage Ring|18|Road of Sacrifices|À esquerda do pântano, numa sala com um inimigo.",
  "R|Lingering Dragoncrest Ring|18|Farron Keep|Dropado pelo Great Crab que patrulha a bétula branca, perto da Keep Ruins.",
  "R|Magic Stoneplate Ring +1|18|Farron Keep · NG+|Da fogueira antes do pântano, vá à direita até a área dos Basiliscos.",
  "R|Dark Stoneplate Ring +2|18|Farron Keep · NG++|Fogueira Keep Ruins; atravesse a ponte dos 3 Ghru, vire no muro quebrado à esquerda e role pelas cruzes; o anel está atrás.",
  "R|Wolf Ring +1|18|Farron Keep · NG+|Cadáver logo fora do prédio da fogueira Keep Ruins.",

  "R|Poisonbite Ring|19|Cathedral of the Deep|Perto do primeiro atalho, atrás do Ravenous Crystal Lizard.",
  "R|Deep Ring|19|Cathedral of the Deep|Dropado por um Deacon numa torre fora da catedral.",
  "R|Lloyd's Sword Ring|19|Cathedral of the Deep|Cadáver numa saliência perto da entrada, ao lado do Giant que ataca.",
  "R|Aldrich's Sapphire|19|Cathedral of the Deep|Dropado pelo Deep Accursed.",
  "R|Ring of the Evil Eye +1|19|Cathedral of the Deep · NG+|Antes da luta com os Deacons, nos fundos do altar.",
  "R|Ring of Favor +2|19|Cathedral of the Deep · NG++|Da fogueira Cleansing Chapel, atalho à esquerda, elevador, escada atrás da torre e saliência até o topo da capela; atrás do hollow com machado gigante.",

  "R|Ring of Steel Protection +2|20|Catacombs of Carthus · NG++|Ponte defendida por esqueleto grande: olhe para baixo à esquerda, caia no pilar. O Carthus Pyromancy Tome está atrás.",
  "R|Thunder Stoneplate Ring +1|20|Catacombs of Carthus · NG+|Perto do Carthus Milkring, entre muitos vasos.",
  "R|Witch's Ring|20|Catacombs of Carthus|Depois do Stray Demon, rumo à fogueira Abandoned Tomb, num cadáver no fim de um corredor.",
  "R|Carthus Milkring|20|Catacombs of Carthus|Logo depois da primeira fogueira, na sala de vasos.",
  "R|Carthus Bloodring|20|Catacombs of Carthus|Da segunda fogueira, depois dos esqueletos-roda.",
  "R|Knight Slayer's Ring|20|Catacombs ou Smouldering Lake|Derrote Knight Slayer Tsorig (invasor nas Catacombs, ou NPC no Smouldering Lake, à esquerda no fim da escada depois dos basiliscos).",
  "R|Speckled Stoneplate Ring|20|Smouldering Lake|Cadáver atrás de parede destrutível; atraia um tiro de balista para quebrá-la.",
  "R|Bloodbite Ring +1|20|Smouldering Lake · NG+|Pelas Demon Ruins, na frente da balista.",
  "R|Flame Stoneplate Ring +2|20|Smouldering Lake (Demon Ruins) · NG++|Da Old King's Antechamber desça a escada; na bifurcação, parede ilusória à esquerda com um Black Knight; cadáver junto da Black Knight Sword.",

  "R|Ring of the Sun's First Born|21|Irithyll|Da sala do Pontiff, volte ao parapeito e caia direto no altar abaixo.",
  "R|Chloranthy Ring +1|21|Irithyll · NG+|Atrás do pedestal do Ring of the Sun's First Born. Dá para cair da saliência perto da névoa do Sulyvahn.",
  "R|Ring of Favor|21|Irithyll|Derrote as Sulyvahn's Beasts perto de Archdeacon McDonnell.",
  "R|Ring of Favor +1|21|Irithyll · NG+|Na sala da fogueira do Pontiff Sulyvahn, no andar de cima (atalho da sala ou caminho em volta).",
  "R|Covetous Gold Serpent Ring +1|21|Irithyll · NG+|Da Church of Yorshka, passe o cemitério até a sala escura dos Slaves; saia pelo arco largo e desça pela quebra no parapeito à direita.",
  "R|Leo Ring|21|Irithyll|Baú no 2º andar da sala com a pintura de Gwynevere.",
  "R|Wood Grain Ring +2|21|Irithyll · NG++|Passe pela sala dos 3 Silver Knights, saia e vire à direita; alcova.",
  "R|Magic Clutch Ring|21|Irithyll|Da Church of Yorshka, volte, desça a escada curva, arco à esquerda; à direita da Fire Witch e dos 2 Pontiff Knights há parede ilusória.",
  "R|Pontiff's Right Eye|21|Irithyll|Dropado pela Sulyvahn's Beast na ponte de entrada (ou na água abaixo).",
  "R|Havel's Ring +2|21|Irithyll / Anor Londo · NG++|Numa viga de madeira abaixo da fogueira Prison Tower, depois da Painting Guardian Curved Sword.",
  "R|Dark Stoneplate Ring|21|Anor Londo|Depois da fogueira do Pontiff Sulyvahn, guardado por Irithyllian Slaves abaixo dos Deacons.",
  "R|Aldrich's Ruby|21|Anor Londo|Dropado pelo Deep Accursed.",
  "R|Reversal Ring|21|Anor Londo (Darkmoon Tomb)|À direita do altar, atrás de parede ilusória na sala circular antes da alavanca da plataforma.",
  "R|Sun Princess Ring|21|Anor Londo|Na câmara de Gwynevere, depois da sala do Aldrich.",

  "R|Covetous Gold Serpent Ring|22|Irithyll Dungeon|Ao lado de Siegward preso na Irithyll Dungeon.",
  "R|Covetous Silver Serpent Ring +1|22|Irithyll Dungeon · NG+|Saliência na sala do elevador do atalho até a primeira fogueira.",
  "R|Bellowing Dragoncrest Ring|22|Irithyll Dungeon|Da fogueira, sala grande, direita, fim do corredor; abra o portão com a Jailbreaker's Key. O anel está nas rochas abaixo.",
  "R|Dusk Crown Ring|22|Irithyll Dungeon|Numa cela ao lado da área aberta com seis Jailers.",
  "R|Dark Clutch Ring|22|Irithyll Dungeon|Dropado por um mimic no corredor de ratos depois do gigante (esquerda, no fim).",
  "R|Cursebite Ring|22|Profaned Capital|Pântano tóxico, na caverna sob a ponte de madeira.",
  "R|Flame Stoneplate Ring +1|22|Profaned Capital · NG+|Pântano tóxico: suba a escada do prédio, siga o telhado curvo até o buraco na parede à direita; cadáver numa saliência.",
  "R|Magic Stoneplate Ring +2|22|Profaned Capital · NG++|Da fogueira, escada para a torre, buraco na parede, direita e desça a escada; o anel está na borda do penhasco.",

  "R|Knight's Ring|23|Lothric Castle|Perto do Sunlight Shrine.",
  "R|Red Tearstone Ring|23|Lothric Castle|De costas para o Dragonslayer Armour, elevador à esquerda; a porta da sacada ao lado leva ao anel, seguindo à direita.",
  "R|Life Ring +2|23|Lothric Castle · NG+|Da sala escura do Pus of Man na asa do wyvern, saída dos fundos, direita, desça da saliência. Cadáver.",
  "R|Dark Stoneplate Ring +1|23|Lothric Castle · NG+|Antes da névoa do Dragonslayer Armour, esquerda, caia até o wyvern branco; na sala com mimic, sacada, lado direito.",
  "R|Thunder Stoneplate Ring +2|23|Lothric Castle · NG++|Antes do Dragonslayer: porta iluminada por tochas, suba, vire à esquerda, outra porta, esquerda de novo e caia pelo buraco no parapeito; à direita na saliência.",
  "R|Lingering Dragoncrest Ring +2|23|Lothric Castle · NG++|Antes do Lothric: cúpula com 3 Winged Knights, escada espiral no centro; não suba a escada de mão, contorne a saliência até a alcova.",
  "R|Fleshbite Ring|23|Grand Archives|Perto do último andar; estantes à direita da escada, no canto depois dos Clawed Curses.",
  "R|Hunter's Ring|23|Grand Archives|Topo da torre com 3 Winged Knights dourados, antes da escada para o Prince Lothric.",
  "R|Scholar Ring|23|Grand Archives|De frente para a ponte de madeira onde o Crystal Sage aparece, alavanca à direita; cadáver numa cadeira.",
  "R|Sage Ring +1|23|Grand Archives · NG+|Nas vigas acima dos Archives: caia do telhado dos Winged Knights dourados.",

  "R|Ashen Estus Ring|24|Untended Graves|Caixão cercado por Corvians, no caminho mais à esquerda da primeira fogueira.",
  "R|Ring of Steel Protection +1|24|Untended Graves · NG+|Atrás da torre aberta pela Tower Key.",
  "R|Hornet Ring|24|Untended Graves|Atrás de um Black Knight, onde o Starved Hound fica quando você está no Firelink.",
  "R|Life Ring +3|24|Untended Graves · NG++|Atrás do trono do Holy King Lothric. O único +3 que conta; os +3 da DLC não.",
  "R|Magic Stoneplate Ring|24|Consumed King's Garden|Dropado pelo Consumed King's Knight de montante que guarda Oceiros.",
  "R|Dragonscale Ring|24|Consumed King's Garden|Segundo elevador (atalho): desça cedo na saliência com um Lothric Priest.",
  "R|Wood Grain Ring +1|24|Consumed King's Garden · NG+|Atrás do primeiro elevador, lá embaixo.",
  "R|Sage Ring +2|24|Consumed King's Garden · NG++|Desça do elevador no meio, esquerda, escadas quebradas; o anel está no outro conjunto de escadas (role no tempo certo).",

  "R|Ring of Steel Protection|25|Archdragon Peak|Arena do Ancient Wyvern: depois do sino, direita, desça; 3 itens no chão e uma saliência fina com o anel no fim.",
  "R|Thunder Stoneplate Ring|25|Archdragon Peak|Da segunda fogueira, saia até o andaime de madeira; a escada leva ao anel.",
  "R|Lightning Clutch Ring|25|Archdragon Peak|Cadáver à esquerda do portão do Ancient Wyvern.",
  "R|Havel's Ring +1|25|Archdragon Peak · NG+|Do altar da Twinkling Dragon Torso Stone, volte pela escada; à direita da porta.",
  "R|Covetous Gold Serpent Ring +2|25|Archdragon Peak · NG++|Na área que surge após o Nameless King, à direita, no topo da 3ª escada.",
  "R|Calamity Ring|25|Archdragon Peak|Faça o gesto Path of the Dragon no altar perto da fogueira Dragon-Kin Mausoleum; o Drakeblood Knight aparece.",

  "R|Life Ring|26|Burial Gift ou Shrine Handmaid|1500 almas, depois das Dreamchaser's Ashes.",
  "R|Saint's Ring|26|Irina of Carim|300 almas.",
  "R|Priestess Ring|26|Shrine Handmaid (Untended Graves)|Compra ou drop dela, mesmo se já comprou.",
  "R|Darkmoon Ring|26|Blades of the Darkmoon, rank 1|",
  "R|Wolf Ring|26|Watchdogs of Farron, rank 2|",
  "R|Obscuring Ring|26|Rosaria's Fingers, rank 1|!Para ter este e o Silvercat na mesma jogada, só dê Pale Tongue a Rosaria depois de pegar o Silvercat.",
  "R|Silvercat Ring|26|Sirris|!Dada depois de ajudá-la contra Creighton em Irithyll. Perdida se você oferecer Pale Tongue a Rosaria antes.",
  "R|Young Dragon Ring|26|Orbeck (ou classe Sorcerer)|Orbeck dá depois de várias compras.",
  "R|Slumbering Dragoncrest Ring|26|Orbeck|Depois de comprar Aural Decoy, Farron Flashsword, Pestilent Mist e Spook (vem junto do gesto Silent Ally).",
  "R|Ring of the Evil Eye|26|Anri of Astora|Quando Anri se muda para a Church of Yorshka.",
  "R|Farron Ring|26|Hawkwood|Fale com ele depois dos Abyss Watchers.",
  "R|Horsehoof Ring|26|Unbreakable Patches|500 almas (ou dropa ao morrer).",
  "R|Wood Grain Ring|26|Shrine Handmaid|Depois de entregar as Easterner's Ashes.",
  "R|Lloyd's Shield Ring|26|Shrine Handmaid|Depois de entregar as Paladin's Ashes.",
  "R|Blue Tearstone Ring|26|Greirat|Presente dele.",
  "R|Untrue Dark Ring|26|Yuria of Londor|Compra. Sem Yuria, via Shrine Handmaid com as Cinzas de Yuria.",
  "R|Untrue White Ring|26|Yuria of Londor|Compra. Sem Yuria, via Shrine Handmaid com as Cinzas de Yuria.",

  "R|Havel's Ring|27|Transposição: Soul of a Stray Demon|Ludleth, com o Transposing Kiln.",
  "R|Prisoner's Chain|27|Transposição: Soul of Champion Gundyr|Ludleth, com o Transposing Kiln.",
  "R|Pontiff's Left Eye|27|Transposição: Soul of Boreal Valley Vordt|Ludleth, com o Transposing Kiln.",
  "R|Skull Ring|27|Ludleth of Courland|Cai quando você o mata, ou pegue no trono dele antes de iniciar a próxima jornada.",

  "G|Point forward|28|Automático|", "G|Point up|28|Automático|", "G|Point down|28|Automático|", "G|Wave|28|Automático|",
  "G|Jump for joy|28|Automático|", "G|Joy|28|Automático|", "G|Bow|28|Automático|",
  "G|Rest|28|Descansar em uma fogueira pela primeira vez|",

  "G|Beckon|29|Yoel of Londor|Recrute-o perto da fogueira Foot of the High Wall e fale de novo no Firelink.",
  "G|Welcome|29|Cornyx of the Great Swamp|Recrute no Undead Settlement; no Firelink, fale, saia da conversa e fale de novo.",
  "G|Applause|29|Ringfinger Leonhard|Quest dele no Firelink (Cracked Red Eye Orbs, Lift Chamber Key e o Darkwraith do elevador).",
  "G|Hurrah!|29|Blacksmith Andre|Escolha Talk duas vezes.",
  "G|Prayer|29|Irina of Carim|Primeira conversa no Undead Settlement; aceite tocá-la.",
  "G|Silent Ally|29|Orbeck of Vinheim|Depois de comprar Aural Decoy, Farron Flashsword, Pestilent Mist e Spook; fale de novo.",
  "G|Curl up|29|Greirat of the Undead Settlement|Dê a Loretta's Bone no Firelink, recarregue a área e fale com ele.",
  "G|Call over|29|Pickle Pee, Pump-a-Rum Crow|Troque um Homeward Bone.",
  "G|Patches Squat|29|Unbreakable Patches|Fale no Firelink, recarregue a área e fale de novo (ou com Lapp na DLC).",
  "G|Prostration|29|Unbreakable Patches|Responda Não quando ele pedir perdão no Firelink, ou confronte-o na Cathedral of the Deep.",
  "G|Dignified bow|29|Yuria of Londor|Falar com ela. Yuria só aparece se Yoel terminar a quest.",
  "G|Darkmoon Loyalty|29|Sirris of the Sunless Realms|!Fale com ela no Firelink depois de dar as Dreamchaser's Ashes à Shrine Handmaid, antes de oferecer Pale Tongue a Rosaria.",

  "G|Collapse|30|Hawkwood the Deserter|Primeira conversa com ele.",
  "G|Toast|30|Siegward of Catarina|Fale depois do Demon no Undead Settlement (ou na cozinha perto da fogueira Distant Manor).",
  "G|Sleep|30|Siegward of Catarina|Fale com ele depois de receber o Toast. Fácil de perder.",
  "G|Rejoice|30|Siegward of Catarina|Entregue o Catarina Set fora do Cleansing Chapel (Cathedral of the Deep).",
  "G|My thanks!|30|Knight Slayer Tsorig|Mate-o (ou morra para ele) nas Catacombs ou no Smouldering Lake.",
  "G|Quiet Resolve|30|Anri of Astora|Perto da Church of Yorshka, se você segue a quest dela.",
  "G|Legion Etiquette|30|Old Wolf of Farron|Reze para ele na fogueira Old Wolf of Farron.",
  "G|By my sword|30|Black Hand Gotthard|Invoque-o antes dos Abyss Watchers ou do Pontiff Sulyvahn.",
  "G|Proper bow|30|Yellowfinger Heysel (Farron Keep)|!Oferecer Pale Tongue a Rosaria faz a quest da Sirris falhar. Os Abyss Watchers precisam estar vivos. Limite de 99 Pale Tongues oferecidas.",
  "G|Duel bow|30|Londor Pale Shade|!Invoque-o com 5 Dark Sigils, antes dos Abyss Watchers ou do Pontiff. Exige Yuria irritada, o que quebra o Usurpation.",
  "G|Praise the Sun|30|Altar of Sunlight (Lothric Castle)|Reze no altar.",
  "G|Stretch out|30|Profaned Capital|Cadáver do Laddersmith Gilligan, ao lado da fogueira.",
  "G|Path of the Dragon|30|Drakeblood Knight (depois de Oceiros)|Cadáver no corredor depois da luta com Oceiros. Necessário para chegar a Archdragon Peak."
);
softlocks.push(
  ["Anéis: não venda e corrija o bug", "Não venda nenhum anel que já pegou. Se você tiver os 107 e a conquista não disparar, solte e pegue de novo o Life Ring, o Young Dragon Ring ou o Great Swamp Ring, ou mova muitos anéis para o baú e de volta."],
  ["Pale Tongue: limite de 99", "Você só pode oferecer 99 Pale Tongues a Rosaria. Se chegar ao limite, não consegue mais o Proper Bow nessa jogada. As usadas em respec não contam."],
  ["Duel Bow e Londor Pale Shade", "O Duel Bow vem de invocar o Londor Pale Shade com 5 Dark Sigils. Isso exige Yuria irritada e quebra o Usurpation, então deixe para outra jogada."]
);
for (const it of items) {
  if (it[0] === "masterofrings") it[3] = "107 anéis: 70 normais, 20 +1 (NG+), 16 +2 (NG++) e o Life Ring +3. O anel da DLC não conta. Veja todos na aba Itens por área.";
  if (it[0] === "expression") it[3] = "Todos os 33 gestos. Veja todos na aba Itens por área.";
}

module.exports = { areas, items, softlocks, itemAreas, collection };
