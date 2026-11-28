---
version: 1
slug: "app-app-session-id-execute-session-tsx"
primary_target: "app/(app)/session/[id]/execute-session.tsx"
related_targets: []
---

# Séance en cours (et fondations de l'app)

Mode : Operate. Plateforme : web mobile (PWA). Code-led.
Portée : lot 1 (fondations) puis lot 2 (séance) ; accueil, autres écrans et traduction ensuite.
Utilisateur : le propriétaire, à la salle, une main, entre deux séries. Tâche : valider une série.
Contraintes : mêmes règles de séance et même base ; français ; noms d'exercices en anglais ; aucune donnée inventée.
Ouvert : fidélité de la body map SVG, à valider par l'utilisateur après le lot 1.

## Direction contract

THESIS: Chaque information est un gros bloc de couleur à rôle fixe qu'on touche du pouce ; on refuse le tableau de séries à petits champs.

OWN-WORLD: Fond charbon #17171a ; blocs arrondis 32px ; orange = exercice, jaune = charge, lavande = répétitions, vert = terminé, blanc = action ; encre sombre sur couleur ; Urbanist ; pilules ; disque noir dans le bouton principal.

STORY: Je vois quoi faire, j'ajuste si besoin, je valide, je me repose, je recommence.

FIRST VIEWPORT: 390x844. Barre de pilules (quitter, position et chrono, terminer) ; exercices en pilules ; bloc orange nom + body map jaune ; pastilles de séries ; deux blocs charge et répétitions à chiffres géants avec - / + ; bouton blanc « Valider la série » fixé en bas.

FORM: Mosaïque, choisie par l'utilisateur (carte « pick »), avec les chiffres géants de la carte « specimen ». seed:177982bdca4f1797.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
