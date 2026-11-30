// General knowledge cards, three sentences each, followed by
// questions about what was just read.

export type Fiche = {
  topic: string;
  title: string;
  text: string;
  /** [question, answer] */
  questions: [string, string][];
};

export const FICHES: Fiche[] = [
  {
    topic: "Histoire",
    title: "La pierre de Rosette",
    text: "En 1799, l'expédition de Bonaparte découvre en Égypte une stèle gravée en hiéroglyphes, en démotique et en grec. Comme on sait lire le grec, elle permet à Champollion de déchiffrer les hiéroglyphes en 1822. Elle est aujourd'hui exposée au British Museum, à Londres.",
    questions: [
      ["Qui a déchiffré les hiéroglyphes grâce à cette pierre ?", "Champollion, en 1822"],
      ["Combien d'écritures figurent sur la stèle ?", "Trois : hiéroglyphes, démotique et grec"],
      ["Dans quel musée est-elle exposée ?", "Au British Museum, à Londres"],
    ],
  },
  {
    topic: "Sciences",
    title: "La pénicilline",
    text: "En 1928, Alexander Fleming remarque qu'une moisissure, le Penicillium, tue les bactéries d'une de ses cultures. Vers 1940, Florey et Chain réussissent à produire la pénicilline en quantité pour soigner des malades. Cet antibiotique, sans effet sur les virus, leur vaut à tous trois le prix Nobel en 1945.",
    questions: [
      ["Qui a découvert la pénicilline en 1928 ?", "Alexander Fleming"],
      ["Quel type d'organisme la produit ?", "Une moisissure, le Penicillium"],
      ["Agit-elle contre les virus ?", "Non, seulement contre des bactéries"],
    ],
  },
  {
    topic: "Géographie",
    title: "Le canal de Panama",
    text: "Long d'environ 80 km, le canal de Panama relie l'Atlantique au Pacifique. Commencé par les Français puis achevé par les États-Unis, il ouvre en 1914. Des écluses élèvent les navires jusqu'au lac Gatún avant de les redescendre.",
    questions: [
      ["Quels deux océans relie-t-il ?", "L'Atlantique et le Pacifique"],
      ["En quelle année a-t-il ouvert ?", "1914"],
      ["Comment les navires franchissent-ils le relief ?", "Par des écluses jusqu'au lac Gatún"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Le sommeil",
    text: "Une nuit enchaîne des cycles d'environ 90 minutes, mêlant sommeil léger, profond et paradoxal. Le sommeil profond, qui domine en début de nuit, favorise la récupération physique. Pendant le sommeil paradoxal, riche en rêves, les muscles sont presque paralysés.",
    questions: [
      ["Combien de temps dure environ un cycle ?", "Environ 90 minutes"],
      ["Quand le sommeil profond domine-t-il ?", "En début de nuit"],
      ["Pendant quelle phase les muscles sont-ils presque paralysés ?", "Le sommeil paradoxal"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "L'impressionnisme",
    text: "En 1874, Monet, Renoir, Degas ou Berthe Morisot exposent à Paris en marge du Salon officiel. Un critique se moque du tableau « Impression, soleil levant » et les surnomme « impressionnistes ». Souvent en plein air, aidés par la peinture en tubes, ils cherchent à saisir la lumière d'un instant.",
    questions: [
      ["En quelle année a lieu leur première exposition ?", "1874"],
      ["Quel tableau a donné son nom au mouvement ?", "Impression, soleil levant, de Monet"],
      ["Quelle invention les aide à peindre dehors ?", "La peinture en tubes"],
    ],
  },
  {
    topic: "Nature",
    title: "Les abeilles",
    text: "Dans une ruche, les ouvrières, toutes femelles, changent de métier avec l'âge. Pour indiquer une source de nourriture, la butineuse exécute une danse en huit qui donne direction et distance. Karl von Frisch a décrypté ce langage et reçu le prix Nobel en 1973.",
    questions: [
      ["De quel sexe sont les ouvrières ?", "Femelle"],
      ["Comment une abeille indique-t-elle de la nourriture ?", "Par une danse en huit"],
      ["Qui a décrypté ce langage ?", "Karl von Frisch"],
    ],
  },
  {
    topic: "Histoire",
    title: "La route de la soie",
    text: "La route de la soie est un réseau de voies terrestres et maritimes reliant la Chine à la Méditerranée. La soie, le thé et la porcelaine partent vers l'ouest, tandis que chevaux, verre et argent vont vers l'est. Des religions et des techniques, comme le papier, ont aussi voyagé par ces chemins.",
    questions: [
      ["La route de la soie était-elle une route unique ?", "Non, un réseau de voies"],
      ["Quelles régions reliait-elle ?", "La Chine et la Méditerranée"],
      ["Citez une technique qui a voyagé par ce réseau.", "La fabrication du papier"],
    ],
  },
  {
    topic: "Sciences",
    title: "Les trous noirs",
    text: "Un trou noir est une région où la gravité est si forte que même la lumière ne peut s'en échapper, au-delà d'une frontière appelée horizon des événements. Au centre de notre galaxie se trouve un trou noir géant, Sagittarius A*. La première image de l'ombre d'un trou noir a été publiée en 2019.",
    questions: [
      ["Comment s'appelle la frontière d'un trou noir ?", "L'horizon des événements"],
      ["Quel trou noir géant occupe le centre de notre galaxie ?", "Sagittarius A*"],
      ["En quelle année a été publiée la première image ?", "2019"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Islande",
    text: "L'Islande est située là où les plaques nord-américaine et eurasienne s'écartent, d'où ses nombreux volcans. Le mot « geyser » vient d'ailleurs de Geysir, un site islandais. Son parlement, l'Althing, fondé vers 930, est l'un des plus anciens du monde.",
    questions: [
      ["Quelles plaques s'écartent sous l'Islande ?", "La nord-américaine et l'eurasienne"],
      ["Quel mot français vient d'un site islandais ?", "Geyser"],
      ["Comment s'appelle le parlement islandais ?", "L'Althing"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Comment un muscle grossit",
    text: "Un muscle se contracte grâce à des filaments d'actine et de myosine qui glissent les uns sur les autres. Les premiers gains de force viennent surtout du système nerveux, puis les fibres s'épaississent : c'est l'hypertrophie. Pour continuer à progresser, il faut augmenter peu à peu l'effort, ce qu'on appelle la surcharge progressive.",
    questions: [
      ["Quels deux filaments permettent la contraction ?", "L'actine et la myosine"],
      ["D'où viennent surtout les premiers gains de force ?", "Du système nerveux"],
      ["Comment appelle-t-on l'augmentation graduelle de l'effort ?", "La surcharge progressive"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Le vol de la Joconde",
    text: "En 1911, la Joconde disparaît du Louvre, et le poète Apollinaire est même arrêté à tort. Le voleur, Vincenzo Peruggia, un ancien ouvrier du musée, la cache chez lui pendant deux ans. Il se fait prendre à Florence en tentant de la vendre.",
    questions: [
      ["En quelle année la Joconde a-t-elle été volée ?", "1911"],
      ["Quel poète a été arrêté à tort ?", "Apollinaire"],
      ["Dans quelle ville le voleur a-t-il été pris ?", "À Florence"],
    ],
  },
  {
    topic: "Nature",
    title: "La migration des monarques",
    text: "Chaque automne, des millions de papillons monarques quittent le nord-est de l'Amérique pour hiverner au Mexique. Au retour, plusieurs générations se succèdent pour boucler le voyage. Leurs chenilles se nourrissent uniquement d'asclépiades, des plantes qui les rendent toxiques pour les prédateurs.",
    questions: [
      ["Où passent-ils l'hiver ?", "Au Mexique"],
      ["Un même papillon fait-il tout l'aller-retour ?", "Non, plusieurs générations se relaient"],
      ["De quelle plante se nourrissent les chenilles ?", "L'asclépiade"],
    ],
  },
  {
    topic: "Histoire",
    title: "Les premiers Jeux olympiques",
    text: "Selon la tradition, les premiers Jeux se tiennent en 776 avant notre ère à Olympie, en l'honneur de Zeus. Les vainqueurs y reçoivent une couronne d'olivier. Relancés par Pierre de Coubertin, les premiers Jeux modernes ont lieu à Athènes en 1896.",
    questions: [
      ["En l'honneur de quel dieu avaient-ils lieu ?", "Zeus"],
      ["Que recevaient les vainqueurs ?", "Une couronne d'olivier"],
      ["Où ont eu lieu les premiers Jeux modernes ?", "À Athènes, en 1896"],
    ],
  },
  {
    topic: "Sciences",
    title: "Pourquoi le ciel est bleu",
    text: "La lumière du Soleil mélange toutes les couleurs, que les molécules d'air dispersent inégalement. Les courtes longueurs d'onde, comme le bleu, sont les plus dispersées : c'est la diffusion de Rayleigh. Au coucher du soleil, la lumière traverse plus d'air, perd son bleu et paraît rouge.",
    questions: [
      ["Comment s'appelle ce phénomène ?", "La diffusion de Rayleigh"],
      ["Quelles longueurs d'onde sont les plus dispersées ?", "Les plus courtes"],
      ["Pourquoi le soleil couchant paraît-il rouge ?", "La lumière traverse plus d'air et perd son bleu"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Amazone",
    text: "L'Amazone prend sa source dans les Andes et traverse le Brésil jusqu'à l'Atlantique. C'est de très loin le fleuve au plus grand débit du monde. La forêt qui l'entoure s'étend sur plusieurs pays, dont la France par la Guyane.",
    questions: [
      ["Dans quelles montagnes prend-il sa source ?", "Les Andes"],
      ["Dans quel océan se jette-t-il ?", "L'Atlantique"],
      ["Par quel territoire la France a-t-elle une part de la forêt ?", "La Guyane"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Le microbiote intestinal",
    text: "Des milliers de milliards de micro-organismes vivent dans notre intestin, surtout dans le côlon. Ils digèrent des fibres, fabriquent certaines vitamines comme la vitamine K et soutiennent l'immunité. Une alimentation variée et riche en fibres favorise leur diversité.",
    questions: [
      ["Où sont-ils surtout concentrés ?", "Dans le côlon"],
      ["Citez une vitamine qu'ils produisent.", "La vitamine K"],
      ["Qu'est-ce qui favorise leur diversité ?", "Une alimentation variée, riche en fibres"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Les haïkus",
    text: "Le haïku est un poème japonais très bref, traditionnellement découpé en 5, 7 et 5 sons. Il contient en principe un mot de saison, le kigo, et suggère une émotion par une image. Bashō en est le grand maître au XVIIe siècle.",
    questions: [
      ["Quel est son découpage traditionnel ?", "5, 7 et 5"],
      ["Comment appelle-t-on le mot de saison ?", "Le kigo"],
      ["Quel est le grand maître du XVIIe siècle ?", "Bashō"],
    ],
  },
  {
    topic: "Nature",
    title: "Le tardigrade",
    text: "Surnommé l'ourson d'eau, le tardigrade mesure en général moins d'un millimètre et possède huit pattes. Privé d'eau, il peut ralentir sa vie à l'extrême : c'est la cryptobiose. Certains ont ainsi survécu à une exposition au vide spatial.",
    questions: [
      ["Quel est son surnom ?", "L'ourson d'eau"],
      ["Combien de pattes a-t-il ?", "Huit"],
      ["Comment s'appelle son état de vie ralentie ?", "La cryptobiose"],
    ],
  },
  {
    topic: "Histoire",
    title: "La Hanse",
    text: "Au Moyen Âge, la Hanse réunit des marchands et des villes d'Europe du Nord pour protéger leur commerce. Lübeck en est le cœur, et ses marchandises voyagent sur de gros bateaux appelés cogues. Ce puissant réseau n'a pourtant jamais été un État.",
    questions: [
      ["Quelle ville était au cœur de la Hanse ?", "Lübeck"],
      ["Comment s'appelaient ses bateaux ?", "Des cogues"],
      ["La Hanse était-elle un État ?", "Non, un réseau de marchands et de villes"],
    ],
  },
  {
    topic: "Sciences",
    title: "La tectonique des plaques",
    text: "En 1912, Alfred Wegener propose que les continents formaient jadis un seul bloc, la Pangée. On sait aujourd'hui que la surface terrestre est découpée en plaques qui bougent de quelques centimètres par an. Quand l'une plonge sous une autre, on parle de subduction.",
    questions: [
      ["Qui a proposé la dérive des continents ?", "Alfred Wegener"],
      ["Comment s'appelait le supercontinent ?", "La Pangée"],
      ["Comment appelle-t-on la plongée d'une plaque sous une autre ?", "La subduction"],
    ],
  },
  {
    topic: "Géographie",
    title: "La mer Morte",
    text: "La mer Morte est un lac si salé qu'on y flotte sans effort. Ses rives, à plus de 400 mètres sous le niveau de la mer, sont le point le plus bas des terres émergées. Son niveau baisse car l'eau du Jourdain, qui l'alimente, est en grande partie détournée.",
    questions: [
      ["Pourquoi y flotte-t-on facilement ?", "Son eau est extrêmement salée"],
      ["Quel fleuve l'alimente ?", "Le Jourdain"],
      ["Son niveau monte-t-il ou baisse-t-il ?", "Il baisse"],
    ],
  },
  {
    topic: "Corps humain",
    title: "L'énergie de l'effort",
    text: "Pour se contracter, un muscle consomme une molécule, l'ATP, qu'il doit sans cesse reconstituer. La créatine phosphate s'en charge lors des efforts brefs et intenses, comme une série lourde. Pour les efforts longs, c'est la voie aérobie, qui utilise l'oxygène, qui domine.",
    questions: [
      ["Quelle molécule le muscle consomme-t-il ?", "L'ATP"],
      ["Quel système domine pendant une série lourde ?", "La créatine phosphate"],
      ["Quelle voie domine lors des efforts longs ?", "La voie aérobie"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Frida Kahlo",
    text: "Gravement blessée à 18 ans dans un accident d'autobus, la Mexicaine Frida Kahlo se met à peindre depuis son lit. Elle réalise de nombreux autoportraits et épouse à deux reprises le peintre Diego Rivera. Sa maison, la Casa Azul, est devenue un musée.",
    questions: [
      ["Quel événement l'a poussée à peindre ?", "Un grave accident d'autobus"],
      ["Quel peintre a-t-elle épousé deux fois ?", "Diego Rivera"],
      ["Comment s'appelle sa maison-musée ?", "La Casa Azul"],
    ],
  },
  {
    topic: "Nature",
    title: "Les forêts de corail",
    text: "Un corail est une colonie de petits animaux, les polypes. Des algues microscopiques, les zooxanthelles, vivent dans leurs tissus et les nourrissent. Quand l'eau devient trop chaude, le corail les expulse et blanchit.",
    questions: [
      ["Le corail est-il un végétal ?", "Non, une colonie d'animaux, les polypes"],
      ["Comment s'appellent les algues qu'il abrite ?", "Les zooxanthelles"],
      ["Qu'est-ce qui provoque le blanchissement ?", "Une eau trop chaude"],
    ],
  },
  {
    topic: "Histoire",
    title: "L'abolition de l'esclavage en France",
    text: "Aboli en 1794, l'esclavage est rétabli par Bonaparte en 1802. L'abolition définitive est signée en 1848, à l'initiative notamment de Victor Schœlcher. Entre-temps, Saint-Domingue a conquis son indépendance en 1804 sous le nom d'Haïti.",
    questions: [
      ["En quelle année a lieu l'abolition définitive ?", "1848"],
      ["Qui en est l'une des principales figures ?", "Victor Schœlcher"],
      ["Quel nom prend Saint-Domingue à son indépendance ?", "Haïti"],
    ],
  },
  {
    topic: "Sciences",
    title: "Les vaccins",
    text: "En 1796, Edward Jenner protège un enfant de la variole en lui inoculant la vaccine, une maladie des vaches, d'où le mot « vaccin ». En 1885, Louis Pasteur met au point un traitement contre la rage. Grâce à la vaccination, la variole est déclarée éradiquée en 1980.",
    questions: [
      ["De quel animal vient le mot « vaccin » ?", "De la vache (vacca en latin)"],
      ["Contre quelle maladie Pasteur a-t-il agi en 1885 ?", "La rage"],
      ["Quelle maladie a été éradiquée en 1980 ?", "La variole"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Antarctique",
    text: "L'Antarctique est recouvert d'une calotte de glace d'environ deux kilomètres d'épaisseur en moyenne. Il y tombe si peu de précipitations que ce continent glacial est un désert. Un traité signé en 1959 le réserve à la paix et à la recherche.",
    questions: [
      ["Quelle est l'épaisseur moyenne de sa glace ?", "Environ 2 kilomètres"],
      ["Pourquoi est-ce un désert ?", "Il y tombe très peu de précipitations"],
      ["En quelle année le traité a-t-il été signé ?", "1959"],
    ],
  },
  {
    topic: "Corps humain",
    title: "La mémoire",
    text: "La mémoire de travail retient quelques éléments un court instant, tandis que la mémoire à long terme conserve souvenirs et savoir-faire. L'hippocampe, dans le cerveau, est essentiel pour former de nouveaux souvenirs. Se tester et espacer les révisions aide beaucoup à apprendre.",
    questions: [
      ["Quelle mémoire retient quelques éléments un court instant ?", "La mémoire de travail"],
      ["Quelle structure forme les nouveaux souvenirs ?", "L'hippocampe"],
      ["Citez une méthode efficace pour apprendre.", "Se tester, ou espacer les révisions"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "La tour Eiffel",
    text: "Construite par l'entreprise de Gustave Eiffel pour l'Exposition universelle de 1889, la tour ne devait durer que vingt ans. Son utilité pour les transmissions radio l'a sauvée. Faite de fer, elle grandit de quelques centimètres sous l'effet de la chaleur.",
    questions: [
      ["Pour quel événement a-t-elle été construite ?", "L'Exposition universelle de 1889"],
      ["Qu'est-ce qui l'a sauvée ?", "Son utilité pour la radio"],
      ["Quel métal la compose ?", "Le fer"],
    ],
  },
  {
    topic: "Nature",
    title: "Les champignons",
    text: "Ni plantes ni animaux, les champignons forment un règne à part. L'essentiel de leur corps est un réseau de filaments caché, le mycélium. Beaucoup s'associent aux racines des arbres, formant des mycorhizes utiles aux deux partenaires.",
    questions: [
      ["Les champignons sont-ils des plantes ?", "Non, ils forment un règne à part"],
      ["Comment s'appelle leur réseau de filaments ?", "Le mycélium"],
      ["Comment nomme-t-on leur association avec les racines ?", "Une mycorhize"],
    ],
  },
];
