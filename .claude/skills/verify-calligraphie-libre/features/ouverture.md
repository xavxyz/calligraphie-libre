# Ouverture

La page s'ouvre entière, vue de loin, son titre en colonne. Le défilement la fait grandir jusqu'à 100 % pendant que le titre se couche en ligne.

## Sub-features

- `ouverture-loin` montre la page du titre à la thèse du paragraphe 9.
- `ouverture-arrivee` arrive exactement à 100 %.
- `ouverture-sans-mouvement` ouvre la page à 100 % quand le système réduit les animations.

## How to get to it (user POV)

- Ouvrir `/` sans ancre, puis défiler.
- Ouvrir `/` avec « réduire les animations » activé dans le système.

## Driving it with verify

Preconditions: celles de l'index.

- **Ouvrir et défiler.** `node --run verify -- drive ouverture`. À `vue-de-loin`, l'image `自由書法` est visible et l'échelle est sous 0,5. À `arrivée`, elle vaut 1.
- **Sans mouvement.** Pas de parcours. `node --run verify -- compare <commit>` photographie cet état (vues `-fixe`) et montre s'il change.

## Gotchas

- Une ancre ou un rechargement plus bas saute l'ouverture : partir de `/`.
- L'échelle de départ dépend de la fenêtre : environ 0,10 en 1440 px, 0,30 au moins sur un téléphone.
- L'effet demande `animation-timeline: scroll()`. Un navigateur sans cette prise en charge ouvre à 100 %, et c'est voulu.
