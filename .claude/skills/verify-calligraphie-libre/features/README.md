# Carte de vérification

Ce dossier est la source tenue à jour pour vérifier ce que voit le lecteur. Lire cet index, puis la fiche du parcours touché.

## Préconditions communes

- `node --run verify -- launch` a répondu `Prêt`, et `doctor` répond `Sain`.
- Chaque parcours ouvre un navigateur neuf : aucune langue choisie, aucune position gardée.
- Ne conduire que l'instance lancée depuis ce dossier de travail.

## Conventions

- Préférer les rôles et les noms accessibles, puis les ancres `#p1` à `#p9`, aux classes.
- Attendre la fin des apparitions avec `settle`, jamais un délai fixe.
- Un parcours couvre les deux largeurs, 1440 et 390 px.

## Preuves et manques

- Une preuve nomme le parcours, la largeur et l'étape : c'est le nom de l'image.
- Dire quelle entrée n'a pas été conduite. Une entrée ne prouve pas les autres.
- Un parcours qui échoue se rapporte tel quel ; on ne l'affaiblit pas pour qu'il passe.

## Parcours

- [Ouverture](./ouverture.md) : la page vue de loin grandit jusqu'à 100 %.
- [Langue](./langue.md) : chinois, français ou les deux.
- [Manifeste](./manifeste.md) : la lecture entière, jusqu'au pied de page.
- [Reprise](./reprise.md) : arriver par une ancre, recharger sans perdre sa place.
- [Planche](./planche.md) : toutes les écritures relevées.
