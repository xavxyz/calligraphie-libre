---
name: verify-calligraphie-libre
description: Conduit le site Calligraphie libre (page web Astro) dans un vrai Chrome et en garde les preuves. À employer après un changement de src, content ou public, pour prouver qu'un parcours marche, pour savoir si un changement se voit, ou pour faire les captures d'une PR.
---

# Vérifier Calligraphie libre

Le site est statique : l'accueil `/` et la planche `/planche/`. Toutes les commandes se lancent à la racine du dépôt et passent par `scripts/verify.ts`. Il faut Google Chrome ; `VERIFY_CHROME=<chemin>` en désigne un autre.

## Lancer

```sh
pnpm install --frozen-lockfile
node --run verify -- launch
```

Prêt quand la commande écrit `Prêt : http://127.0.0.1:<port>`. Elle bâtit les sources telles quelles dans `.verify/dist` et les sert sur un port libre. Il n'y a ni données, ni compte, ni variable d'environnement.

Une instance par dossier de travail ; deux worktrees peuvent tourner côte à côte. `launch` refuse de doubler une instance vivante.

## Diagnostiquer

```sh
node --run verify -- doctor
```

Il répond `Sain : …` si le serveur est le nôtre, si les sources n'ont pas changé depuis le build et si Chrome s'ouvre. Sinon il dit quoi faire. Après toute modification des sources : `stop`, puis `launch`.

## Conduire

```sh
node --run verify -- drive <ouverture|langue|manifeste|reprise|planche>
```

Chaque parcours se joue en 1440 et en 390 px, à la molette, à la souris et au clavier. Il échoue aussi sur une erreur JavaScript ou une réponse 4xx. Lire la fiche du parcours dans [features/](features/README.md) avant de le lancer. Plusieurs parcours différents peuvent tourner en même temps.

Pour un comportement nouveau, ajouter son parcours à `JOURNEYS` dans `scripts/verify.ts` et sa fiche dans `features/`.

## Savoir si un changement se voit

```sh
node --run verify -- compare            # depuis origin/main
node --run verify -- compare <commit>
```

La commande n'a pas besoin de `launch`. Elle bâtit l'ancêtre commun avec la base et le dossier de travail, puis compare environ 175 vues : trois largeurs, trois langues, avec et sans animation, à chaque arrêt du défilement.

- `Rien de visible ne change` : la PR n'a pas besoin de capture.
- Sinon, les images `<vue>-avant.png` et `<vue>-apres.png` sont dans `.verify/compare`. Les **regarder**, choisir celles qui montrent le changement, puis les joindre : `gh pr edit <n> --attach '.verify/compare/<vue>-apres.png#Ce que montre la capture'`.

Elle ne voit pas le survol, le focus, le fondu d'un changement de langue, ni ce qui se passe entre deux arrêts du défilement. Si le changement est là, faire la capture même quand `compare` ne trouve rien.

## Preuves

- `drive` écrit `.verify/preuves/<parcours>/` : une image par étape et `rapport.json` (sources, mesures, réussite ou échec). Relancer un parcours remplace ses preuves.
- Ouvrir les images avant de conclure : un parcours vérifie des états, pas la beauté du rendu.
- Passer par les gestes du lecteur, jamais par une classe ou un attribut posé à la main. Montrer le geste et l'état qui en résulte.
- `pnpm build` prouve le texte et les polices, pas le rendu. Les deux sont nécessaires.

## Nettoyer

```sh
node --run verify -- stop
```

Arrête le serveur lancé par `launch` et efface `.verify/dist`. Les preuves restent dans `.verify/preuves`, `.verify/compare` et `.verify/pr-<n>` (images de `check:pr`), hors de git. Ne jamais arrêter un processus par son nom.
