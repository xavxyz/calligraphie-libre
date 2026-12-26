## Agent skills

### Issue tracker

Les issues vivent dans les issues GitHub de `xavxyz/calligraphie-libre`, via `gh`. Voir `docs/agents/issue-tracker.md`.

### Labels de triage

Les cinq labels par défaut : `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. Voir `docs/agents/triage-labels.md`.

### Vérification

Pour voir la page dans un vrai Chrome, ou savoir si un changement se voit : le skill `verify-calligraphie-libre`.

### Docs de domaine

Single-context : `GLOSSARY.md` et `docs/adr/` à la racine. Voir `docs/agents/domain.md`.

## Règles et ce qui les fait tenir

Quand une correction de Xavier se répète, on ajoute ici la règle avec le contrôle qui la fait tenir.

| Règle | Contrôle |
| --- | --- |
| Une PR dont le changement se voit porte ses captures, jointes par l'agent avec `gh pr edit <n> --attach` (gh ≥ 2.101), jamais laissées à glisser à la main | `node --run check:pr -- <n>`, lancé aussi par `.github/workflows/pr.yml` : sans image, il compare le rendu avant et après |
| Avant d'écrire « je ne peux pas », lire l'aide de l'outil (`--help`) et essayer | aucun : c'est un jugement |
