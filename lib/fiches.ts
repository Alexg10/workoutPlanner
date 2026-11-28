// General knowledge cards, each readable in 30 to 45 seconds, followed by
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
    text: "En 1799, des soldats de l'expédition de Bonaparte découvrent en Égypte, près de la ville de Rosette, une stèle gravée. Le même décret, daté de 196 avant notre ère, y figure en trois écritures : les hiéroglyphes, le démotique, une écriture égyptienne courante, et le grec. Comme les savants lisent le grec, la pierre offre une clé. En 1822, Jean-François Champollion comprend que les hiéroglyphes mêlent des signes qui notent des sons et des signes qui notent des idées. Il peut enfin les déchiffrer. Prise par les Britanniques en 1801, la pierre est aujourd'hui exposée au British Museum, à Londres.",
    questions: [
      ["Qui a déchiffré les hiéroglyphes grâce à la pierre de Rosette ?", "Champollion, en 1822"],
      ["Combien d'écritures figurent sur la stèle ?", "Trois : hiéroglyphes, démotique et grec"],
      ["Dans quel musée la pierre est-elle exposée ?", "Au British Museum, à Londres"],
    ],
  },
  {
    topic: "Sciences",
    title: "La pénicilline",
    text: "En 1928, à Londres, le médecin écossais Alexander Fleming rentre de vacances et trouve une de ses cultures de staphylocoques contaminée par une moisissure. Autour d'elle, les bactéries ont disparu. La moisissure, du genre Penicillium, produit une substance qui les tue : il la nomme pénicilline. Difficile à purifier, elle reste longtemps peu utilisée. Vers 1940, Howard Florey et Ernst Chain réussissent à la produire en quantité suffisante pour soigner des malades. Elle sauve de nombreux soldats pendant la Seconde Guerre mondiale. Les trois chercheurs reçoivent le prix Nobel de médecine en 1945. C'est le début de l'ère des antibiotiques, inefficaces contre les virus.",
    questions: [
      ["Qui a découvert la pénicilline en 1928 ?", "Alexander Fleming"],
      ["Quel type d'organisme produit la pénicilline ?", "Une moisissure, du genre Penicillium"],
      ["Les antibiotiques agissent-ils contre les virus ?", "Non, ils visent les bactéries"],
    ],
  },
  {
    topic: "Géographie",
    title: "Le canal de Panama",
    text: "Long d'environ 80 kilomètres, le canal de Panama relie l'océan Atlantique à l'océan Pacifique. Il évite aux navires de contourner l'Amérique du Sud par le cap Horn. Les Français, menés par Ferdinand de Lesseps, commencent les travaux dans les années 1880, mais les maladies et les difficultés techniques les font échouer. Les États-Unis reprennent le chantier et ouvrent le canal en 1914. Des écluses élèvent les bateaux d'environ 26 mètres jusqu'au lac artificiel de Gatún, puis les redescendent de l'autre côté. Le Panama en a le contrôle complet depuis la fin de l'année 1999. Un nouveau jeu d'écluses, plus large, a ouvert en 2016.",
    questions: [
      ["Quels deux océans le canal de Panama relie-t-il ?", "L'Atlantique et le Pacifique"],
      ["En quelle année le canal a-t-il ouvert ?", "1914"],
      ["Comment les navires franchissent-ils le relief ?", "Grâce à des écluses qui les élèvent jusqu'au lac Gatún"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Le sommeil",
    text: "Une nuit se compose de cycles d'environ 90 minutes, qui se répètent quatre à six fois. Chaque cycle passe par un sommeil léger, puis un sommeil profond, et enfin le sommeil paradoxal, où le cerveau est très actif et où se produisent les rêves les plus marquants, tandis que les muscles sont presque paralysés. Le sommeil profond domine en début de nuit : il favorise la récupération physique et la sécrétion de l'hormone de croissance. Le sommeil paradoxal s'allonge vers le matin. Les deux participent à la mémorisation. Pour un adulte, on recommande généralement au moins sept heures par nuit. Pour un sportif, le sommeil fait partie de l'entraînement.",
    questions: [
      ["Combien de temps dure environ un cycle de sommeil ?", "Environ 90 minutes"],
      ["Pendant quelle phase les muscles sont-ils presque paralysés ?", "Le sommeil paradoxal"],
      ["Quand le sommeil profond domine-t-il ?", "En début de nuit"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "L'impressionnisme",
    text: "En 1874, à Paris, des peintres refusés ou mal accueillis par le Salon officiel organisent leur propre exposition. Parmi eux : Monet, Renoir, Degas, Pissarro, Sisley et Berthe Morisot. Un critique, Louis Leroy, se moque du tableau de Monet « Impression, soleil levant » et parle d'« impressionnistes ». Le groupe adopte le nom. Ces artistes peignent souvent en plein air, aidés par la peinture en tubes. Ils travaillent par petites touches visibles et cherchent à saisir la lumière d'un instant plutôt que les détails. Les paysages, les loisirs et la vie moderne remplacent les grands sujets historiques ou mythologiques.",
    questions: [
      ["Quel tableau a donné son nom au mouvement ?", "Impression, soleil levant, de Monet"],
      ["En quelle année a lieu la première exposition du groupe ?", "1874"],
      ["Quelle invention a facilité la peinture en plein air ?", "La peinture en tubes"],
    ],
  },
  {
    topic: "Nature",
    title: "Les abeilles",
    text: "Une colonie d'abeilles domestiques compte des dizaines de milliers d'individus en été : une reine, des ouvrières, toutes femelles, et quelques centaines ou milliers de mâles, les faux-bourdons. La reine peut pondre jusqu'à environ 2 000 œufs par jour. Les ouvrières changent de métier avec l'âge : nettoyeuses, nourrices, bâtisseuses, gardiennes puis butineuses. Pour indiquer une source de nourriture, une butineuse exécute une danse en huit. L'angle de la danse indique la direction par rapport au soleil, et sa durée la distance. Karl von Frisch a décrypté ce langage et reçu le prix Nobel en 1973. En butinant, les abeilles pollinisent de nombreuses plantes.",
    questions: [
      ["Comment une abeille indique-t-elle une source de nourriture ?", "Par une danse en huit"],
      ["De quel sexe sont les ouvrières ?", "Femelle"],
      ["Qui a décrypté la danse des abeilles ?", "Karl von Frisch"],
    ],
  },
  {
    topic: "Histoire",
    title: "La route de la soie",
    text: "La route de la soie n'est pas une seule route, mais un réseau de pistes et de voies maritimes reliant la Chine à la Méditerranée, actif à partir du IIe siècle avant notre ère. La soie, dont la Chine garde longtemps le secret, y voyage vers l'ouest, avec le thé, la porcelaine et les épices. Chevaux, verre, or et argent vont dans l'autre sens. Rares sont les marchands qui font tout le trajet : les biens passent de main en main. Les religions, comme le bouddhisme, et les techniques, comme le papier, circulent aussi. La peste noire a sans doute emprunté ces voies. Le nom « route de la soie » date du XIXe siècle.",
    questions: [
      ["La route de la soie était-elle une route unique ?", "Non, un réseau de voies terrestres et maritimes"],
      ["Quelle technique chinoise s'est diffusée par ce réseau ?", "La fabrication du papier"],
      ["De quel siècle date le nom « route de la soie » ?", "Du XIXe siècle"],
    ],
  },
  {
    topic: "Sciences",
    title: "Les trous noirs",
    text: "Un trou noir est une région de l'espace où la gravité est si forte que rien, pas même la lumière, ne peut s'en échapper. Sa frontière s'appelle l'horizon des événements. Beaucoup naissent de l'effondrement d'une étoile très massive en fin de vie. Il en existe aussi de géants, des millions ou des milliards de fois plus massifs que le Soleil, au centre des galaxies. Celui de la nôtre s'appelle Sagittarius A*. Invisibles par nature, on les détecte par leur effet sur les étoiles et le gaz voisins, ou par les ondes gravitationnelles. En 2019, des astronomes ont publié la première image de l'ombre d'un trou noir, dans la galaxie M87.",
    questions: [
      ["Comment s'appelle la frontière d'un trou noir ?", "L'horizon des événements"],
      ["Quel trou noir géant occupe le centre de notre galaxie ?", "Sagittarius A*"],
      ["En quelle année a été publiée la première image d'un trou noir ?", "2019"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Islande",
    text: "L'Islande est une île de l'Atlantique Nord, située juste sous le cercle polaire. Elle chevauche la dorsale médio-atlantique, là où les plaques nord-américaine et eurasienne s'écartent de quelques centimètres par an. D'où ses volcans et ses geysers : le mot « geyser » vient d'ailleurs de Geysir, un site islandais. La chaleur du sous-sol chauffe la grande majorité des habitations, et presque toute l'électricité vient de l'eau et de la géothermie. Le pays compte moins de 500 000 habitants, dont la plupart vivent dans la région de Reykjavik, la capitale. Son parlement, l'Althing, fondé vers 930, est l'un des plus anciens du monde.",
    questions: [
      ["Quelles plaques tectoniques s'écartent sous l'Islande ?", "La nord-américaine et l'eurasienne"],
      ["Quel mot français vient d'un site islandais ?", "Geyser, de Geysir"],
      ["Comment s'appelle le parlement islandais ?", "L'Althing"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Comment un muscle grossit",
    text: "Un muscle est fait de fibres, remplies de filaments d'actine et de myosine qui glissent les uns sur les autres pour le contracter. L'entraînement avec des charges soumet ces fibres à une forte tension. Pendant la récupération, le corps fabrique de nouvelles protéines : les fibres s'épaississent, c'est l'hypertrophie. Au début, les progrès de force viennent surtout du système nerveux, qui apprend à recruter plus de fibres en même temps. Pour continuer à progresser, il faut augmenter peu à peu la charge, les répétitions ou le nombre de séries : c'est la surcharge progressive. Un apport suffisant en protéines et un bon sommeil sont nécessaires.",
    questions: [
      ["Quels deux filaments permettent la contraction ?", "L'actine et la myosine"],
      ["D'où viennent surtout les premiers gains de force ?", "Du système nerveux"],
      ["Comment appelle-t-on l'augmentation graduelle de l'effort ?", "La surcharge progressive"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Le vol de la Joconde",
    text: "Le 21 août 1911, la Joconde disparaît du Louvre. L'enquête piétine ; le poète Guillaume Apollinaire est même arrêté quelques jours, et Picasso interrogé. Le voleur est en réalité Vincenzo Peruggia, un vitrier italien qui avait travaillé au musée. Il avait emporté le panneau caché sous sa blouse et le gardait chez lui, à Paris. En 1913, il tente de le vendre à un antiquaire de Florence, qui alerte la police. Peruggia affirme avoir voulu rendre l'œuvre à l'Italie. Le tableau revient au Louvre début 1914. L'affaire, suivie par la presse du monde entier, a beaucoup contribué à la célébrité du portrait.",
    questions: [
      ["En quelle année la Joconde a-t-elle été volée ?", "1911"],
      ["Quel poète a été arrêté à tort ?", "Guillaume Apollinaire"],
      ["Dans quelle ville le voleur a-t-il été pris ?", "À Florence"],
    ],
  },
  {
    topic: "Nature",
    title: "La migration des monarques",
    text: "Chaque automne, des millions de papillons monarques quittent l'est du Canada et des États-Unis pour hiverner dans les montagnes du centre du Mexique, parfois à plus de 4 000 kilomètres. Ils s'y regroupent sur des sapins, en grappes si denses que les branches ploient. Au printemps, ils repartent vers le nord, mais aucun individu n'effectue seul le cycle complet : plusieurs générations se succèdent. Pour s'orienter, ils se servent notamment de la position du soleil et d'une horloge interne. Leurs chenilles se nourrissent uniquement d'asclépiades, des plantes qui les rendent toxiques pour beaucoup de prédateurs. La raréfaction de ces plantes les menace.",
    questions: [
      ["Dans quel pays les monarques de l'Est passent-ils l'hiver ?", "Au Mexique"],
      ["De quelle plante leurs chenilles se nourrissent-elles ?", "L'asclépiade"],
      ["Un même papillon fait-il tout le cycle aller-retour ?", "Non, plusieurs générations se relaient"],
    ],
  },
  {
    topic: "Histoire",
    title: "Les premiers Jeux olympiques",
    text: "Selon la tradition, les premiers Jeux olympiques se tiennent en 776 avant notre ère à Olympie, en Grèce, en l'honneur de Zeus. Ils reviennent tous les quatre ans, et une trêve protège les voyageurs qui s'y rendent. Seuls des hommes libres grecs concourent. Les épreuves comprennent la course, la lutte, le pugilat, le pentathlon et les courses de chars. Les vainqueurs reçoivent une couronne d'olivier. Les Jeux disparaissent vers la fin du IVe siècle. Le Français Pierre de Coubertin les relance : les premiers Jeux modernes ont lieu à Athènes en 1896. Les femmes y participent à partir de 1900, à Paris.",
    questions: [
      ["En l'honneur de quel dieu les Jeux antiques avaient-ils lieu ?", "Zeus"],
      ["Que recevaient les vainqueurs ?", "Une couronne d'olivier"],
      ["Où ont eu lieu les premiers Jeux modernes ?", "À Athènes, en 1896"],
    ],
  },
  {
    topic: "Sciences",
    title: "Pourquoi le ciel est bleu",
    text: "La lumière du Soleil paraît blanche, mais elle mélange toutes les couleurs, chacune correspondant à une longueur d'onde. En traversant l'atmosphère, elle rencontre des molécules d'air bien plus petites que ces longueurs d'onde. Elles dispersent la lumière dans toutes les directions, et beaucoup plus les courtes longueurs d'onde : c'est la diffusion de Rayleigh. Le bleu nous arrive donc de tout le ciel. Le violet est encore plus diffusé, mais il y en a moins dans la lumière solaire et notre œil y est peu sensible. Au coucher du soleil, la lumière traverse une plus grande épaisseur d'air : le bleu se perd en route, il reste les rouges et les orangés.",
    questions: [
      ["Comment s'appelle le phénomène qui rend le ciel bleu ?", "La diffusion de Rayleigh"],
      ["Quelles longueurs d'onde sont les plus diffusées ?", "Les plus courtes"],
      ["Pourquoi le soleil couchant paraît-il rouge ?", "La lumière traverse plus d'air et perd son bleu"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Amazone",
    text: "L'Amazone prend sa source dans les Andes péruviennes et traverse le Brésil jusqu'à l'Atlantique, sur plus de 6 000 kilomètres. C'est de très loin le fleuve le plus puissant du monde : son débit dépasse celui des sept fleuves suivants réunis et représente près d'un cinquième de l'eau douce que les fleuves apportent aux océans. Sa longueur, comparée à celle du Nil, reste débattue. Son bassin abrite la plus grande forêt tropicale de la planète, partagée entre neuf pays, dont la France par la Guyane. On y trouve une biodiversité exceptionnelle. La déforestation, liée surtout à l'élevage et à l'agriculture, la menace.",
    questions: [
      ["Dans quelle chaîne de montagnes l'Amazone prend-il sa source ?", "Les Andes"],
      ["Dans quel océan se jette-t-il ?", "L'Atlantique"],
      ["Quelle part de la forêt amazonienne concerne la France ?", "La Guyane"],
    ],
  },
  {
    topic: "Corps humain",
    title: "Le microbiote intestinal",
    text: "Notre intestin héberge des milliers de milliards de micro-organismes, surtout des bactéries, concentrés dans le côlon. Leur nombre est du même ordre que celui de nos propres cellules. Cet ensemble, le microbiote, digère des fibres que nous ne pouvons pas décomposer seuls et produit ainsi des acides gras qui nourrissent les cellules de la paroi. Il fabrique certaines vitamines, comme la vitamine K, participe à l'éducation du système immunitaire et gêne l'installation de microbes nuisibles. Chaque personne a une composition qui lui est propre. Une alimentation variée et riche en fibres favorise sa diversité, tandis que les antibiotiques peuvent la perturber.",
    questions: [
      ["Dans quelle partie de l'intestin le microbiote est-il surtout concentré ?", "Le côlon"],
      ["Citez une vitamine produite par ces bactéries.", "La vitamine K"],
      ["Quel type d'aliment favorise sa diversité ?", "Les fibres"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Les haïkus",
    text: "Le haïku est un poème japonais très bref. Traditionnellement, il compte 17 unités sonores, appelées mores, réparties en trois segments de 5, 7 et 5. En français, on parle souvent de syllabes. Il contient en principe un mot de saison, le kigo, et une césure qui crée un contraste ou une pause. Plutôt que d'expliquer une émotion, il la suggère par une image saisie sur le vif : une grenouille qui plonge dans un vieil étang, par exemple, chez Matsuo Bashō, maître du genre au XVIIe siècle. Le nom « haïku » s'est imposé à la fin du XIXe siècle grâce au poète Masaoka Shiki. Le genre s'écrit aujourd'hui dans de nombreuses langues.",
    questions: [
      ["Quel est le découpage traditionnel d'un haïku ?", "5, 7 et 5"],
      ["Comment appelle-t-on le mot de saison ?", "Le kigo"],
      ["Quel maître du XVIIe siècle a écrit le poème de la grenouille ?", "Bashō"],
    ],
  },
  {
    topic: "Nature",
    title: "Le tardigrade",
    text: "Le tardigrade, ou ourson d'eau, mesure en général moins d'un millimètre. Il a huit pattes munies de griffes et vit dans les mousses, les sols, l'eau douce et les océans. Sa célébrité vient de sa résistance. Quand l'eau manque, beaucoup d'espèces se contractent en une petite boule déshydratée et ralentissent leur métabolisme au point qu'il devient presque indétectable : c'est la cryptobiose. Dans cet état, elles supportent des froids et des chaleurs extrêmes, de fortes doses de rayonnement et de hautes pressions. En 2007, certains ont même survécu à une exposition au vide spatial. Réhydratés, ils reprennent leur activité.",
    questions: [
      ["Quel est le surnom du tardigrade ?", "L'ourson d'eau"],
      ["Comment s'appelle son état de vie ralentie ?", "La cryptobiose"],
      ["Combien de pattes a-t-il ?", "Huit"],
    ],
  },
  {
    topic: "Histoire",
    title: "La Hanse",
    text: "Du Moyen Âge au XVIIe siècle, la Hanse réunit des marchands puis des villes d'Europe du Nord pour protéger leur commerce. Lübeck en est le cœur, aux côtés de Hambourg, Brême, Dantzig ou Riga. À son apogée, au XIVe siècle, le réseau compte plus d'une centaine de villes et tient des comptoirs jusqu'à Londres, Bruges, Bergen et Novgorod. On y échange du sel, du poisson séché, des céréales, du bois, des fourrures et des draps, transportés sur de gros bateaux appelés cogues. La Hanse n'est pas un État : elle n'a ni souverain ni armée permanente. La concurrence des grandes puissances maritimes provoque son déclin.",
    questions: [
      ["Quelle ville était au cœur de la Hanse ?", "Lübeck"],
      ["Comment s'appelaient ses gros bateaux de commerce ?", "Des cogues"],
      ["La Hanse était-elle un État ?", "Non, un réseau de marchands et de villes"],
    ],
  },
  {
    topic: "Sciences",
    title: "La tectonique des plaques",
    text: "En 1912, l'Allemand Alfred Wegener propose que les continents formaient autrefois un seul bloc, la Pangée, puis ont dérivé. Il s'appuie sur la forme des côtes et sur des fossiles identiques de part et d'autre des océans. Faute d'explication convaincante sur le moteur du mouvement, on le rejette. Dans les années 1960, l'étude des fonds océaniques lui donne raison sur l'essentiel. La surface de la Terre est découpée en plaques rigides qui se déplacent de quelques centimètres par an. Elles s'écartent aux dorsales, plongent les unes sous les autres aux zones de subduction ou coulissent. Séismes et volcans se concentrent à leurs frontières.",
    questions: [
      ["Qui a proposé la dérive des continents ?", "Alfred Wegener, en 1912"],
      ["Comment s'appelait le supercontinent ?", "La Pangée"],
      ["Comment appelle-t-on la plongée d'une plaque sous une autre ?", "La subduction"],
    ],
  },
  {
    topic: "Géographie",
    title: "La mer Morte",
    text: "La mer Morte est un lac salé situé entre Israël, la Jordanie et la Cisjordanie. Ses rives sont le point le plus bas des terres émergées, à plus de 400 mètres sous le niveau de la mer. Alimentée surtout par le Jourdain, elle n'a pas d'exutoire : l'eau s'évapore et les sels restent. Sa salinité est près de dix fois supérieure à celle des océans, ce qui permet d'y flotter sans effort. Presque rien n'y vit, hormis des micro-organismes. Son niveau baisse d'environ un mètre par an, principalement parce que l'eau du Jourdain est détournée pour la consommation et l'irrigation, et que l'industrie des minéraux en prélève aussi.",
    questions: [
      ["Quel fleuve alimente principalement la mer Morte ?", "Le Jourdain"],
      ["Pourquoi y flotte-t-on facilement ?", "Son eau est extrêmement salée"],
      ["Son niveau monte-t-il ou baisse-t-il ?", "Il baisse, d'environ un mètre par an"],
    ],
  },
  {
    topic: "Corps humain",
    title: "L'énergie de l'effort",
    text: "Pour se contracter, un muscle consomme une molécule, l'ATP, dont il n'a que quelques secondes de réserve. Trois systèmes la reconstituent. La créatine phosphate agit immédiatement et domine les efforts très brefs et intenses, comme une série lourde. La glycolyse, qui dégrade le glucose sans utiliser d'oxygène, prend le relais pour des efforts de quelques dizaines de secondes et produit du lactate. La voie aérobie, qui utilise l'oxygène, est plus lente mais très durable : elle brûle glucides et graisses. Les trois fonctionnent toujours ensemble, dans des proportions variables. Le repos entre les séries sert notamment à recharger la créatine phosphate.",
    questions: [
      ["Quelle molécule le muscle consomme-t-il pour se contracter ?", "L'ATP"],
      ["Quel système domine pendant une série lourde et brève ?", "La créatine phosphate"],
      ["Quelle voie permet les efforts les plus longs ?", "La voie aérobie"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "Frida Kahlo",
    text: "Née en 1907 à Coyoacán, près de Mexico, Frida Kahlo contracte la polio enfant. À 18 ans, un accident d'autobus la blesse gravement ; elle en souffrira toute sa vie. Immobilisée, elle se met à peindre, avec un miroir installé au-dessus de son lit. Les autoportraits forment une grande part de son œuvre : elle y montre sa douleur, son corps et son identité mexicaine, en puisant dans l'art populaire. Elle épouse à deux reprises le muraliste Diego Rivera. André Breton la rattache au surréalisme, mais elle disait peindre sa propre réalité. Morte en 1954, elle est devenue une icône. Sa maison, la Casa Azul, est un musée.",
    questions: [
      ["Quel événement a poussé Frida Kahlo à peindre ?", "Un grave accident d'autobus"],
      ["Quel peintre a-t-elle épousé deux fois ?", "Diego Rivera"],
      ["Comment s'appelle sa maison devenue musée ?", "La Casa Azul"],
    ],
  },
  {
    topic: "Nature",
    title: "Les forêts de corail",
    text: "Un corail est une colonie de petits animaux, les polypes, parents des méduses. Beaucoup fabriquent un squelette de calcaire dont l'accumulation forme les récifs. Ils abritent dans leurs tissus des algues microscopiques, les zooxanthelles, qui leur fournissent une grande partie de leur nourriture grâce à la photosynthèse, et leur donnent leurs couleurs. Quand l'eau devient trop chaude, le corail expulse ces algues et blanchit. Il peut survivre si la chaleur ne dure pas, sinon il meurt. Les récifs couvrent moins de 1 % des fonds marins mais hébergent environ un quart des espèces marines connues. La Grande Barrière d'Australie est le plus vaste.",
    questions: [
      ["Le corail est-il un végétal ?", "Non, une colonie d'animaux, les polypes"],
      ["Comment s'appellent les algues qui vivent dans ses tissus ?", "Les zooxanthelles"],
      ["Qu'est-ce qui provoque le blanchissement ?", "Une eau trop chaude"],
    ],
  },
  {
    topic: "Histoire",
    title: "L'abolition de l'esclavage en France",
    text: "La Convention abolit une première fois l'esclavage dans les colonies françaises en février 1794, après la grande révolte de Saint-Domingue commencée en 1791. Bonaparte le rétablit en 1802. Saint-Domingue résiste et devient indépendante en 1804 sous le nom d'Haïti ; Toussaint Louverture, figure majeure du soulèvement, est mort prisonnier en France en 1803. L'abolition définitive est signée le 27 avril 1848, sous la Deuxième République, à l'initiative notamment de Victor Schœlcher. Environ 250 000 personnes sont alors libérées. Les anciens propriétaires sont indemnisés, pas les anciens esclaves. En 2001, la loi Taubira reconnaît la traite et l'esclavage comme crimes contre l'humanité.",
    questions: [
      ["En quelle année a lieu l'abolition définitive ?", "1848"],
      ["Qui en est l'une des principales figures ?", "Victor Schœlcher"],
      ["Quel nom prend Saint-Domingue à son indépendance ?", "Haïti"],
    ],
  },
  {
    topic: "Sciences",
    title: "Les vaccins",
    text: "En 1796, le médecin anglais Edward Jenner inocule à un enfant la vaccine, une maladie bénigne des vaches, et constate qu'il est ensuite protégé de la variole. Le mot « vaccin » vient du latin vacca, la vache. Au XIXe siècle, Louis Pasteur étend le principe et met au point en 1885 un traitement contre la rage. Un vaccin présente au système immunitaire un agent atténué, inactivé, ou seulement une partie de celui-ci, parfois les instructions pour la fabriquer, comme avec l'ARN messager. Le corps garde la mémoire de la rencontre et réagit plus vite ensuite. Grâce à la vaccination, la variole a été déclarée éradiquée en 1980.",
    questions: [
      ["D'où vient le mot « vaccin » ?", "Du latin vacca, la vache"],
      ["Contre quelle maladie Pasteur a-t-il agi en 1885 ?", "La rage"],
      ["Quelle maladie a été déclarée éradiquée en 1980 ?", "La variole"],
    ],
  },
  {
    topic: "Géographie",
    title: "L'Antarctique",
    text: "L'Antarctique est le continent le plus au sud, presque entièrement recouvert d'une calotte de glace épaisse d'environ deux kilomètres en moyenne. Elle contient la majeure partie de l'eau douce de la planète. C'est aussi le continent le plus froid et le plus venteux : on y a mesuré environ -89 °C à la station Vostok en 1983. Il y tombe si peu de précipitations que c'est un désert. Aucun peuple n'y a vécu durablement ; seuls des scientifiques s'y relaient. Le traité sur l'Antarctique, signé en 1959, le réserve aux activités pacifiques et à la recherche. Un protocole de 1991 y interdit l'exploitation minière.",
    questions: [
      ["Quelle est l'épaisseur moyenne de sa glace ?", "Environ 2 kilomètres"],
      ["En quelle année le traité sur l'Antarctique a-t-il été signé ?", "1959"],
      ["Pourquoi parle-t-on d'un désert ?", "Il y tombe très peu de précipitations"],
    ],
  },
  {
    topic: "Corps humain",
    title: "La mémoire",
    text: "La mémoire n'est pas un tiroir unique. La mémoire de travail retient quelques éléments pendant un court instant, le temps de composer un numéro. La mémoire à long terme conserve les souvenirs personnels, les connaissances générales et les savoir-faire, comme faire du vélo. L'hippocampe, une structure en forme d'hippocampe de mer logée dans le lobe temporal, est essentiel pour former de nouveaux souvenirs. Chaque rappel reconstruit le souvenir, qui peut donc se déformer. Deux méthodes aident beaucoup à apprendre : se tester plutôt que relire, et espacer les révisions dans le temps. Répondre à une question après une fiche, c'est exactement cela.",
    questions: [
      ["Quelle structure est essentielle pour former de nouveaux souvenirs ?", "L'hippocampe"],
      ["Quelle mémoire retient quelques éléments un court instant ?", "La mémoire de travail"],
      ["Citez une méthode efficace pour apprendre.", "Se tester, ou espacer les révisions"],
    ],
  },
  {
    topic: "Arts et lettres",
    title: "La tour Eiffel",
    text: "Construite pour l'Exposition universelle de 1889, centenaire de la Révolution, la tour est réalisée par l'entreprise de Gustave Eiffel, d'après un projet porté par ses ingénieurs Maurice Koechlin et Émile Nouguier avec l'architecte Stephen Sauvestre. Le chantier dure un peu plus de deux ans. Ses quelque 18 000 pièces de fer sont assemblées par des rivets. Des artistes protestent contre ce qu'ils jugent une monstruosité. Elle ne devait rester que vingt ans, mais son utilité pour les transmissions radio la sauve. Haute de 300 mètres à l'origine, elle dépasse aujourd'hui 330 mètres avec ses antennes. La chaleur dilate le métal et la fait grandir de quelques centimètres.",
    questions: [
      ["Pour quel événement la tour a-t-elle été construite ?", "L'Exposition universelle de 1889"],
      ["Qu'est-ce qui l'a sauvée de la démolition ?", "Son utilité pour les transmissions radio"],
      ["Quel métal la compose ?", "Le fer"],
    ],
  },
  {
    topic: "Nature",
    title: "Les champignons",
    text: "Les champignons ne sont ni des plantes ni des animaux : ils forment un règne à part, plus proche des animaux. Ils ne font pas de photosynthèse et se nourrissent en digérant la matière à l'extérieur de leur corps, puis en l'absorbant. Ce que l'on cueille n'est que l'organe qui produit les spores. L'essentiel est un réseau de filaments, le mycélium, caché dans le sol ou le bois. Beaucoup s'associent aux racines des arbres, formant des mycorhizes : le champignon apporte eau et minéraux, l'arbre fournit des sucres. D'autres décomposent le bois mort. Les levures, qui font lever le pain, sont aussi des champignons.",
    questions: [
      ["Comment s'appelle le réseau de filaments d'un champignon ?", "Le mycélium"],
      ["Comment nomme-t-on l'association avec les racines ?", "Une mycorhize"],
      ["Quel champignon fait lever le pain ?", "La levure"],
    ],
  },
];
