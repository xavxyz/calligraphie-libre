# Manifeste

Le lecteur descend les neuf paragraphes. Le 7 passe du carreau aux écritures libres, le 9 se lit en quatre planches : la thèse, l'aiguille, le puits et l'eau.

## Sub-features

- `manifeste-apparition` fait paraître chaque passage quand il entre à l'écran.
- `manifeste-images` montre au paragraphe 7 la phrase réglée, puis ses écritures.
- `manifeste-planches` anime l'aiguille et le puits avec le défilement.
- `manifeste-fin` mène à la signature et au pied de page.

## How to get to it (user POV)

- Ouvrir `/` et défiler jusqu'en bas.
- Ouvrir `/#p1` à `/#p9`.

## Driving it with verify

Preconditions: celles de l'index.

- **Lire jusqu'au bout.** `node --run verify -- drive manifeste`. La molette atteint tour à tour `paragraphe-1`, `une-image-et-mille`, `aiguille`, `puits`, `eau` et `pied-de-page`.
- **Rien d'oublié.** À la fin, les 9 paragraphes sont là et aucun passage n'attend encore de paraître.
- **Regarder.** Ouvrir les images `aiguille` et `puits` : le texte ondule, les tours s'emboîtent.

## Gotchas

- L'aiguille, le puits et les lignes du paragraphe 7 dépendent de la position : une image fixe n'en montre qu'un instant.
- `pnpm build` vérifie déjà le texte au caractère près ; ce parcours vérifie qu'on le voit.
- L'arrivée directe par une ancre est vérifiée pour `#p3` (langue) et `#p7` (reprise) seulement.
