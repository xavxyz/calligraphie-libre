# 自由書法 · Calligraphie libre

Le site du manifeste de 山山 sur la calligraphie libre, en chinois et en français, sur une page. Domaine prévu : calligraphie-libre.fr.

## Commandes

| Commande       | Ce qu'elle fait                                                          |
| -------------- | ------------------------------------------------------------------------ |
| `pnpm install` | installe les dépendances                                                 |
| `pnpm dev`     | sert le site en local                                                    |
| `pnpm check`   | compare le manifeste à son original, vérifie la police, puis les types   |
| `pnpm build`   | lance `check`, bâtit le site dans `dist`, puis lance `test`              |
| `pnpm test`    | vérifie que `dist/index.html` porte les 18 paragraphes au caractère près |
| `pnpm fonts`   | tire de nouveau les polices de `src/fonts`                               |

## Le texte

`content/manifeste.yaml` est la copie du fichier du même nom dans `bei-shan-lin-shui`, qui fait autorité ; seul le champ `source` diffère, sans chemin personnel. On ne le corrige pas ici, même une coquille : on corrige l'original, puis on le recopie. Quand les deux dépôts sont côte à côte, `pnpm check` échoue si le reste diffère. Netlify bâtit sans le dépôt voisin.

Les mots que la page reprend du manifeste (noms des styles, épigraphe) sont dans `src/passages.ts`. Le build échoue si l'un d'eux ne se lit pas dans le paragraphe cité.

## Les polices

Le chinois est en TW-Kai, réduite aux caractères du site. Un caractère chinois nouveau dans `src/site.ts` ou dans le manifeste demande de relancer `pnpm fonts`, avec `bei-shan-lin-shui` à côté. Le français est en Geist Mono. Les deux sont sous licence OFL 1.1, dont le texte est dans `public/licences`.

## La pièce

`src/assets/long-teng-hu-yue.jpg` est le scan de 龍騰虎躍, de 戈, copié de `bei-shan-lin-shui`. Il se montre entier.
