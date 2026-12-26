# Planche

La planche montre toutes les écritures relevées, groupées par caractère, chacune avec le nom de sa pièce.

## Sub-features

- `planche-compte` montre autant d'écritures que l'en-tête en annonce.
- `planche-retour` ramène à l'accueil.

## How to get to it (user POV)

- Ouvrir l'adresse `/planche/`.

## Driving it with verify

Preconditions: celles de l'index.

- **Compter.** `node --run verify -- drive planche`. Le nombre de figures égale celui de l'en-tête et chaque écriture a une largeur.
- **Revenir.** Le lien `Calligraphie libre` mène à `/`.

## Gotchas

- Une écriture dont le symbole manque dans `planche.svg` garde sa largeur mais reste blanche. `pnpm build` contrôle les symboles ; regarder aussi l'image.
