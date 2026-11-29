// Cada sistema é um objeto simples. Para adicionar um sistema novo, copie um bloco e edite.
// mod:     expressão do modificador a partir do valor do atributo (v)
// pericia: expressão do total da perícia: n = nível, t = treinado (0/1), m = modificador
// base:    valor inicial dos atributos
const sk = l => l.map(([n, a]) => ({ n, a }));
const A6 = ["FOR", "DES", "CON", "INT", "SAB", "CAR"].map(k => ({ k }));

const SYSTEMS = {
  dnd5e: {
    nome: "D&D 5e", mod: "Math.floor((v-10)/2)", pericia: "m+t*(2+Math.floor((n-1)/4))", base: 10,
    atributos: A6,
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "CA", v: 10 }, { n: "Deslocamento", v: 9 }],
    pericias: sk([["Acrobacia","DES"],["Adestrar Animais","SAB"],["Arcanismo","INT"],["Atletismo","FOR"],["Atuação","CAR"],["Enganação","CAR"],["Furtividade","DES"],["História","INT"],["Intimidação","CAR"],["Intuição","SAB"],["Investigação","INT"],["Medicina","SAB"],["Natureza","INT"],["Percepção","SAB"],["Persuasão","CAR"],["Prestidigitação","DES"],["Religião","INT"],["Sobrevivência","SAB"]])
  },
  t20: {
    nome: "Tormenta20", mod: "v", pericia: "m+Math.floor(n/2)+t*(n<7?2:n<15?4:6)", base: 0,
    atributos: A6,
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "PM", v: 3, m: 3 }, { n: "Defesa", v: 10 }],
    pericias: sk([["Acrobacia","DES"],["Adestramento","CAR"],["Atletismo","FOR"],["Atuação","CAR"],["Cavalgar","DES"],["Conhecimento","INT"],["Cura","SAB"],["Diplomacia","CAR"],["Enganação","CAR"],["Fortitude","CON"],["Furtividade","DES"],["Guerra","INT"],["Iniciativa","DES"],["Intimidação","CAR"],["Intuição","SAB"],["Investigação","INT"],["Jogatina","CAR"],["Ladinagem","DES"],["Luta","FOR"],["Misticismo","INT"],["Nobreza","INT"],["Ofício","INT"],["Percepção","SAB"],["Pilotagem","DES"],["Pontaria","DES"],["Reflexos","DES"],["Religião","SAB"],["Sobrevivência","SAB"],["Vontade","SAB"]])
  },
  // Modelo para sistemas próprios: na tela de criar mesa este JSON pode ser editado livremente.
  livre: {
    nome: "Homebrew (editável)", mod: "Math.floor((v-10)/2)", pericia: "m+t*2", base: 10,
    atributos: [{ k: "FOR" }, { k: "AGI" }, { k: "MEN" }, { k: "ESP" }],
    recursos: [{ n: "PV", v: 10, m: 10 }, { n: "Mana", v: 5, m: 5 }],
    pericias: [{ n: "Combate", a: "FOR" }, { n: "Furtividade", a: "AGI" }, { n: "Conhecimento", a: "MEN" }, { n: "Vontade", a: "ESP" }]
  }
};
