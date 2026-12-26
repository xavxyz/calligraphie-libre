# Langue

La pastille en haut de page montre le manifeste en chinois, en français, ou dans les deux langues. Le passage en cours de lecture reste à sa place et le choix est gardé.

## Sub-features

- `langue-souris` change de langue d'un clic.
- `langue-place` garde le passage lu à la même hauteur.
- `langue-memoire` retrouve le choix après un rechargement.
- `langue-clavier` change de langue avec les flèches.

## How to get to it (user POV)

- Cliquer sur `中`, `🤝` ou `FR` dans la pastille.
- Atteindre la pastille au clavier, puis presser les flèches.

## Driving it with verify

Preconditions: celles de l'index.

- **Tout le parcours.** `node --run verify -- drive langue`. Il part de `/#p3`.
- **Souris.** Après le clic sur `FR`, le chinois du paragraphe 3 est caché et le paragraphe a bougé de moins de 2 px (étape `français`).
- **Mémoire.** Après rechargement, la radio `Français` est cochée (étape `après-rechargement`).
- **Clavier.** Deux flèches gauches mènent au chinois seul (étape `chinois-au-clavier`).

## Gotchas

- Les radios portent les noms `Chinois`, `Chinois et français`, `Français` ; le texte visible est `中`, `🤝`, `FR`.
- La langue change dans une transition de vue : attendre que l'autre texte soit caché avant de mesurer.
- Le fondu lui-même n'est pas vérifié, seulement l'état d'arrivée.
