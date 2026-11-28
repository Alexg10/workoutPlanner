// French Wikipedia articles a fiche can be written from. Chosen by hand:
// random articles are mostly too narrow to be worth reading.

const TITLES: Record<string, string> = {
  Histoire:
    "Empire romain|Charlemagne|Guerre de Cent Ans|Jeanne d'Arc|Renaissance|Christophe Colomb|Empire ottoman|Révolution française|Napoléon Ier|Révolution industrielle|Première Guerre mondiale|Seconde Guerre mondiale|Guerre froide|Nelson Mandela|Gandhi|Cléopâtre VII|Alexandre le Grand|Jules César|Vikings|Empire mongol|Civilisation maya|Aztèques|Égypte antique|Démocratie athénienne|Peste noire|Samouraï|Ordre du Temple|Commune de Paris|Programme Apollo|Louis XIV|Simone Veil|Apartheid",
  Sciences:
    "Isaac Newton|Charles Darwin|Marie Curie|Galilée (savant)|Tableau périodique des éléments|Photon|Big Bang|Voie lactée|Mars (planète)|Lune|Aurore polaire|Arc-en-ciel|Électricité|Magnétisme|Vitesse de la lumière|Atome|Radioactivité|Effet de serre|Internet|Intelligence artificielle|Pi|Zéro|Nombre premier|Louis Pasteur|Ada Lovelace|Alan Turing|Exoplanète|Station spatiale internationale|Supernova|Laser|Horloge atomique|Éclipse solaire",
  Géographie:
    "Himalaya|Everest|Nil|Sahara|Grand Canyon|Japon|Brésil|Norvège|Nouvelle-Zélande|Madagascar|Venise|Istanbul|Tokyo|Mont Blanc|Loire|Méditerranée|Fosse des Mariannes|Chutes d'Iguazú|Mont Fuji|Pétra|Machu Picchu|Angkor|Grande Muraille|Désert d'Atacama|Galápagos|Mongolie|Pérou|Corse|Canal de Suez|Kilimandjaro|Lac Titicaca|Groenland",
  "Corps humain":
    "Cerveau humain|Cœur|Poumon|Foie|Rein|Os|Muscle|Système immunitaire|Hémoglobine|Hormone|Neurone|Œil humain|Oreille|Peau|Sang|Digestion|Vitamine C|Vitamine D|Protéine|Glucide|Lipide|Soif|Dopamine|Mélatonine|Endorphine|Groupe sanguin|Réflexe|Tendon|Cartilage|Insuline",
  "Arts et lettres":
    "Léonard de Vinci|Michel-Ange|Vincent van Gogh|Claude Monet|Pablo Picasso|Victor Hugo|Molière|William Shakespeare|Jules Verne|Albert Camus|Simone de Beauvoir|Wolfgang Amadeus Mozart|Ludwig van Beethoven|Jean-Sébastien Bach|Jazz|Opéra|Cubisme|Surréalisme|Art nouveau|Architecture gothique|Hokusai|Charlie Chaplin|Frères Lumière|Bande dessinée|L'Odyssée|Don Quichotte|Cathédrale Notre-Dame de Paris|Château de Versailles|Antoni Gaudí|George Sand",
  Nature:
    "Éléphant|Baleine bleue|Pieuvre|Dauphin|Loup gris|Manchot empereur|Caméléon|Chauve-souris|Requin|Fourmi|Colibri|Axolotl|Ornithorynque|Panda géant|Séquoia géant|Baobab|Bambou|Plante carnivore|Mangrove|Volcan|Séisme|Tsunami|Cyclone tropical|Foudre|Glacier|Photosynthèse|Biodiversité|Migration des oiseaux|Bioluminescence|Hibernation|Méduse (animal)|Forêt tropicale",
};

export const WIKI_ARTICLES = Object.entries(TITLES).flatMap(([topic, titles]) =>
  titles.split("|").map((title) => ({ topic, title }))
);
