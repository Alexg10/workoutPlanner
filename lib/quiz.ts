// What is shown during rest: each fiche is followed by its questions and one
// unrelated question. This built-in content also works offline.

import { FICHES, type Fiche } from "@/lib/fiches";

type Entry = [question: string, answer: string, detail: string];

const TOPICS: Record<string, Entry[]> = {
  Histoire: [
    ["En quelle année le mur de Berlin est-il tombé ?", "1989", "Il avait été construit en 1961 et a séparé la ville pendant 28 ans."],
    ["Qui fut la première femme à recevoir un prix Nobel ?", "Marie Curie", "Prix de physique en 1903, puis de chimie en 1911."],
    ["Quelle ville a été ensevelie par le Vésuve en 79 avec Herculanum ?", "Pompéi", "Les cendres ont conservé rues, maisons et fresques."],
    ["En quelle année l'être humain a-t-il marché sur la Lune pour la première fois ?", "1969", "Neil Armstrong, mission Apollo 11, en juillet."],
    ["Quel roi de France était surnommé le Roi-Soleil ?", "Louis XIV", "Son règne a duré 72 ans, de 1643 à 1715."],
    ["En quelle année les Françaises ont-elles obtenu le droit de vote ?", "1944", "Elles ont voté pour la première fois en 1945."],
    ["Quelle civilisation a construit le Machu Picchu ?", "Les Incas", "La cité a été bâtie au XVe siècle, dans l'actuel Pérou."],
    ["Qui a mis au point l'imprimerie à caractères mobiles en Europe ?", "Gutenberg", "Vers 1450, à Mayence."],
    ["Quel texte la France adopte-t-elle le 26 août 1789 ?", "La Déclaration des droits de l'homme et du citoyen", "Elle figure toujours dans le bloc de constitutionnalité."],
    ["Quelle expédition a bouclé le premier tour du monde en 1522 ?", "Celle de Magellan", "Magellan est mort en route ; Elcano a ramené le navire."],
  ],
  Géographie: [
    ["Quelle est la capitale de l'Australie ?", "Canberra", "Ni Sydney ni Melbourne : la ville a été créée comme compromis."],
    ["Quel est le plus grand océan du monde ?", "Le Pacifique", "Il couvre environ un tiers de la surface de la Terre."],
    ["Quel pays compte le plus de fuseaux horaires, outre-mer compris ?", "La France", "Grâce à ses territoires répartis sur tout le globe."],
    ["Quel est le plus petit État du monde ?", "Le Vatican", "Moins d'un demi-kilomètre carré."],
    ["Quelle est la capitale du Canada ?", "Ottawa", "Toronto est la ville la plus peuplée."],
    ["Quel détroit sépare l'Espagne du Maroc ?", "Le détroit de Gibraltar", "Environ 14 km au point le plus étroit."],
    ["Quel est le plus haut sommet d'Afrique ?", "Le Kilimandjaro", "Un volcan de Tanzanie, à près de 5 900 m."],
    ["Quel fleuve traverse Londres ?", "La Tamise", "Les marées s'y font sentir jusqu'en amont de la ville."],
    ["Quel est le plus grand désert chaud du monde ?", "Le Sahara", "L'Antarctique, désert froid, est encore plus vaste."],
    ["Quel est le lac le plus profond du monde ?", "Le lac Baïkal", "Plus de 1 600 m, en Sibérie."],
  ],
  Sciences: [
    ["Quel est le symbole chimique de l'or ?", "Au", "Du latin aurum."],
    ["Quelle planète est la plus proche du Soleil ?", "Mercure", "Vénus est pourtant plus chaude, à cause de son effet de serre."],
    ["Quel gaz est le plus abondant dans l'air ?", "L'azote", "Environ 78 %, contre 21 % pour l'oxygène."],
    ["Combien de temps la lumière du Soleil met-elle à nous parvenir ?", "Environ 8 minutes", "Pour parcourir près de 150 millions de kilomètres."],
    ["À quelle température Celsius et Fahrenheit sont-ils égaux ?", "-40 degrés", "Le seul point commun des deux échelles."],
    ["Quel scientifique a formulé la théorie de la relativité ?", "Albert Einstein", "Restreinte en 1905, générale en 1915."],
    ["Quelle est la plus grande planète du système solaire ?", "Jupiter", "Sa masse dépasse celle de toutes les autres planètes réunies."],
    ["Quelle molécule porte l'information génétique ?", "L'ADN", "Sa structure en double hélice a été décrite en 1953."],
    ["Qu'est-ce qu'une année-lumière mesure ?", "Une distance", "Environ 9 460 milliards de kilomètres."],
    ["Quel est le métal liquide à température ambiante le plus connu ?", "Le mercure", "Il se solidifie vers -39 °C."],
  ],
  "Corps humain": [
    ["Quel est le plus grand organe du corps humain ?", "La peau", "Près de 2 m² chez un adulte."],
    ["Combien d'os compte un squelette adulte ?", "206", "Un nourrisson en a davantage : certains fusionnent ensuite."],
    ["Quel muscle fait circuler le sang ?", "Le cœur", "Il bat environ 100 000 fois par jour."],
    ["Quel est l'os le plus long du corps ?", "Le fémur", "L'os de la cuisse."],
    ["Quelle molécule des globules rouges transporte l'oxygène ?", "L'hémoglobine", "Le fer qu'elle contient donne sa couleur au sang."],
    ["Où se trouve le plus petit os du corps ?", "Dans l'oreille", "L'étrier mesure environ 3 mm."],
    ["Quel organe produit l'insuline ?", "Le pancréas", "L'insuline fait baisser le taux de sucre dans le sang."],
    ["Quel tendon relie le mollet au talon ?", "Le tendon d'Achille", "C'est le plus épais et le plus résistant du corps."],
  ],
  "Arts et lettres": [
    ["Qui a peint La Joconde ?", "Léonard de Vinci", "Le tableau est exposé au Louvre."],
    ["Qui a écrit Les Misérables ?", "Victor Hugo", "Le roman est paru en 1862."],
    ["Qui a peint La Nuit étoilée ?", "Vincent van Gogh", "Peinte en 1889 à Saint-Rémy-de-Provence."],
    ["Quel compositeur a écrit sa Neuvième Symphonie alors qu'il était sourd ?", "Beethoven", "Son final reprend l'Ode à la joie."],
    ["Qui a écrit Le Petit Prince ?", "Antoine de Saint-Exupéry", "Publié en 1943 à New York."],
    ["Qui a sculpté Le Penseur ?", "Auguste Rodin", "La figure devait à l'origine orner La Porte de l'Enfer."],
    ["Quel dramaturge a écrit Le Malade imaginaire ?", "Molière", "Il s'est senti mal en le jouant et est mort le soir même."],
    ["Qui a peint Guernica ?", "Pablo Picasso", "En 1937, après le bombardement de la ville basque."],
  ],
  Nature: [
    ["Quel est le plus grand animal vivant ?", "La baleine bleue", "Elle peut dépasser 25 m et 100 tonnes."],
    ["Combien de cœurs possède une pieuvre ?", "Trois", "Deux irriguent les branchies, le troisième le reste du corps."],
    ["Quel est le seul mammifère capable d'un vol actif ?", "La chauve-souris", "Les écureuils volants ne font que planer."],
    ["Quel est l'animal terrestre le plus rapide au sprint ?", "Le guépard", "Environ 100 km/h sur de courtes distances."],
    ["Quel processus permet aux plantes de fabriquer leur sucre avec la lumière ?", "La photosynthèse", "Il absorbe du CO2 et libère de l'oxygène."],
    ["Quel mammifère pond des œufs et possède un bec ?", "L'ornithorynque", "Il vit en Australie ; l'échidné pond aussi des œufs."],
    ["Combien de pattes a une araignée ?", "Huit", "Les insectes en ont six."],
  ],
};

/** Stand-alone questions, alternating topics. */
const GENERAL: QuizCard[] = Array.from(
  { length: Math.max(...Object.values(TOPICS).map((entries) => entries.length)) },
  (_, i) =>
    Object.entries(TOPICS).flatMap(([topic, entries]) => {
      const entry = entries[i];
      return entry ? [{ topic, question: entry[0], answer: entry[1], detail: entry[2] }] : [];
    })
).flat();

export type QuizCard = {
  topic: string;
  question: string;
  answer: string;
  detail?: string;
  /** Title of the fiche the question is about */
  about?: string;
};

type FicheContent = Fiche & {
  /** Set when the fiche was written from a Wikipedia article */
  sourceUrl?: string;
};

export type LearnStep = ({ kind: "fiche" } & FicheContent) | ({ kind: "question" } & QuizCard);

export const QUESTIONS_PER_REST = 4;

/** A fiche, the questions about it, then one unrelated question. */
export function toBlock(fiche: FicheContent, generalIndex: number): LearnStep[] {
  return [
    { kind: "fiche", ...fiche },
    ...fiche.questions.map(([question, answer]): LearnStep => ({
      kind: "question",
      topic: fiche.topic,
      about: fiche.title,
      question,
      answer,
    })),
    { kind: "question", ...GENERAL[generalIndex % GENERAL.length] },
  ];
}

/** Built-in content, in order and starting over after the last fiche. */
export function localBlock(index: number): LearnStep[] {
  return toBlock(FICHES[index % FICHES.length], index);
}
