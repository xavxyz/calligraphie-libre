# Reprise

Un lien vers un paragraphe y mène directement, sans l'ouverture. Un rechargement garde la place du lecteur.

## Sub-features

- `reprise-ancre` pose le paragraphe demandé en haut de l'écran.
- `reprise-rechargement` revient à la même position.

## How to get to it (user POV)

- Suivre un lien vers `/#p7`.
- Recharger la page au milieu de la lecture.
- Revenir en arrière depuis une autre page.

## Driving it with verify

Preconditions: celles de l'index.

- **Ancre.** `node --run verify -- drive reprise`. À l'étape `ancre`, le paragraphe 7 est à moins de 300 px du haut.
- **Rechargement.** Le parcours descend au paragraphe 5 à la molette et recharge. Le défilement est le même à 2 px près entre `avant-rechargement` et `après-rechargement`.
- **Retour en arrière.** Pas de parcours : le dire dans le rapport si le changement y touche.

## Gotchas

- La position n'est gardée qu'après l'ouverture : recharger plus haut rouvre la page vue de loin, et c'est voulu.
- Passer de `/#p7` à `/` dans le même onglet ne recharge pas la page. Le parcours ajoute `?sans-ancre` pour repartir de zéro.
