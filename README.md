# 自由書法 · Calligraphie libre

Le site du manifeste de 山山 sur la calligraphie libre, en chinois et en français, sur une page. En ligne sur https://calligraphie-libre.netlify.app ; domaine prévu : calligraphie-libre.fr.

![Le paragraphe 7 : 龍騰虎躍 en régulière, dans les neuf cases du 九宮格, puis les mêmes caractères écrits librement par 戈](docs/images/une-image-et-mille.png)

## Commandes

| Commande            | Ce qu'elle fait                                                          |
| ------------------- | ------------------------------------------------------------------------ |
| `pnpm install`      | installe les dépendances                                                 |
| `pnpm dev`          | sert le site en local                                                    |
| `pnpm check`        | compare le manifeste à son original, vérifie la police, puis les types   |
| `pnpm build`        | lance `check`, bâtit le site dans `dist`, puis lance `test`              |
| `pnpm test`         | vérifie que `dist/index.html` porte les 18 paragraphes au caractère près |
| `pnpm check:pr <n>` | vérifie que la PR porte ses captures, sans place vide                    |
| `pnpm fonts`        | tire de nouveau les polices de `src/fonts`                               |

## Le texte

`content/manifeste.yaml` est la copie du fichier du même nom dans `bei-shan-lin-shui`, qui fait autorité ; seul le champ `source` diffère, sans chemin personnel. On ne le corrige pas ici, même une coquille : on corrige l'original, puis on le recopie. Quand les deux dépôts sont côte à côte, `pnpm check` échoue si le reste diffère. Netlify bâtit sans le dépôt voisin.

La traduction montrée est celle de 山山, revue par 戈泽宇. Ce que la relecture change est dans `REVISIONS`, dans `src/manifesto.ts` ; le fichier garde la traduction d'origine.

山山 signe avec le second 山 retourné : tout 山山 affiché passe par `src/components/Shanshan.astro`.

Les mots que la page reprend du manifeste (noms des styles, mots appuyés, planches) sont dans `src/passages.ts`. Le build échoue si l'un d'eux ne se lit pas dans le paragraphe cité.

## Les polices

Le chinois est en TW-Kai, réduite aux caractères du site. Un caractère chinois nouveau dans `src/site.ts` ou dans le manifeste demande de relancer `pnpm fonts`, avec `bei-shan-lin-shui` à côté. Le français est en Geist Mono, normale et demi-grasse. Les deux sont sous licence OFL 1.1, dont le texte est dans `public/licences`.

## Les animations

Les durées et les courbes sont dans `src/styles/global.css`, d'après _Animation at Work_ de Rachel Nabors. Un élément marqué `data-appear` paraît une fois, en entrant à l'écran ; `--order` le fait attendre son tour. Au changement de langue, le texte qui reste glisse à sa place et l'autre s'efface (View Transitions). Avec « réduire les animations », il ne reste que des fondus.

## Le titre

自由書法 est calligraphié par 戈 : 自由 en un seul caractère (合文), 書, puis 法 avec 水 entier. `scripts/title.py` relève la colonne de droite de la photo `scripts/title.heic`, sans la redessiner, dans `src/title.json`. Les trois formes gardent une seule échelle. En ligne, leurs corps s'alignent par le milieu et le trait vertical de 自由 sort par le haut (`rise`). Le titre n'est plus du texte : `aria-label` le dit, et `pnpm test` le vérifie.

## L'ouverture

La page s'ouvre vue de loin, du titre à la première phrase du paragraphe 9, avec 自由書法 à la verticale ; sur un téléphone, elle part de 30 %, pour que le titre se lise. Le premier défilement l'agrandit jusqu'à 100 % et couche le titre d'un quart de tour ; ensuite, la page défile normalement. Le trajet du titre est calculé d'après l'encre de la calligraphie dans `src/opening.ts`, la mise en page et ses animations sont dans `src/components/Opening.astro`, et l'échelle de départ, qui dépend de la fenêtre, dans `src/components/OpeningScroll.astro`. Une ancre ou un rechargement plus bas mènent droit à 100 %. Sans JavaScript, sans animations liées au défilement ou avec « réduire les animations », il n'y a pas d'ouverture.

## Le texte grossi par l'appareil

Un téléphone peut grossir tous les textes. `src/components/TextScale.astro` mesure ce grossissement dans `--text-scale` ; tout texte calé sur une largeur (`cqi`, `cqw`) doit diviser son corps par cette valeur, sinon il sort de l'écran. Le texte de lecture reste grossi.

## Les six styles

Un seul caractère, 道, dans les cinq styles puis en libre. Sauf pour le sigillaire, déjà vectoriel, `scripts/styles.py` relève chaque forme sur un recadrage de `scripts/dao`, sans la redessiner, dans `src/assets/styles`. Les cinq premières ont la même surface, le sigillaire un peu moins, car il est haut ; la sixième sort du quadrillage.

| Fichier | Style | Source | Licence |
| --- | --- | --- | --- |
| `zhuan.svg` | sigillaire | la forme du 說文解字, tracé de Wikimedia Commons, `道-seal.svg` ; seul le cadre change | domaine public |
| `li.svg` | scribes | 俞和 (Yuan), 篆隸千文, « 朝問道 », au pinceau : National Palace Museum, Taipei (故書000175), par Wikimedia Commons, page 5 du PDF | CC BY 4.0 |
| `zheng.svg`, `xing.svg`, `cao.svg`, `ziyou.svg` | régulière, courante, cursive, libre | écrits par 山山, photographiés | |

Le script écarte ce qui n'est pas le trait, comme le crayon de la régulière. Le papier est mesuré autour de chaque point : un seuil unique percerait les bouts pâles du 道 libre. `uv run … scripts/styles.py <dossier>` y écrit une planche par forme, contour posé sur la source.

Les estampages de stèles (嶧山碑, 史晨碑) ont été essayés puis écartés : à cette taille, l'usure de la pierre brouille le trait.

## Une image et mille

Le paragraphe 7 (`src/components/Images.astro`) est réglé au carreau jusqu'à sa virgule : la phrase, puis 龍騰虎躍 en régulière. Ensuite viennent huit lignes de 龍騰虎躍, écrites par 戈. Les autres écritures font le champ du bas de page (`src/components/Field.astro`).

Chaque écriture vient d'un scan de `bei-shan-lin-shui` : `scripts/writings.py` la détoure sans la redessiner, et note sa pièce et son cadre dans `src/writings.json`. Les formes régulières, marquées `regular`, ne paraissent pas du côté libre. `pnpm test` échoue si une écriture paraît deux fois. La route `/planche` (`src/pages/planche.astro`) montre toutes les écritures relevées, régulières comprises, avec leur pièce. Les essais du paragraphe sont dans `prototypes`, bâtis à part.

## Les mots appuyés et les planches

Les mots appuyés sont déclarés par paires, chinois et français, dans `STRESSES` (`src/passages.ts`). Le chinois s'appuie par des points sous les caractères (着重号), car TW-Kai n'a qu'une graisse ; le français par la demi-grasse.

Le paragraphe 9 se lit en quatre planches sur un même axe (`src/components/Plates.astro`), un effet par planche. L'eau s'ouvre sur le colophon ; le champ des écritures et les licences ferment la page.
