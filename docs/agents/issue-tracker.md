# Issue tracker : GitHub

Les issues et les specs de ce dépôt vivent dans ses issues GitHub. Toutes les opérations passent par le CLI `gh`.

## Conventions

- **Créer une issue** : `gh issue create --title "..." --body "..."`. Utiliser un heredoc pour un corps de plusieurs lignes.
- **Lire une issue** : `gh issue view <number> --json number,title,body,labels,comments`.
- **Lister les issues** : `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'`, avec les filtres `--label` et `--state` voulus.
- **Rattacher une issue à un parent (sub-issue)** : `gh issue create --parent <parent> ...`, ou ensuite `gh issue edit <parent> --add-sub-issue <child>` (`gh` 2.94+). Avec un `gh` plus ancien : `gh api --method POST repos/<owner>/<repo>/issues/<parent>/sub_issues -F sub_issue_id=<child-db-id>` (database id, comme dans **Blocage** ci-dessous). Sans sub-issues, mettre `Part of #<parent>` en tête du corps de l'enfant.
- **Blocage** : les **dépendances natives** de GitHub sont la représentation de référence, visible dans l'interface. Ajouter un lien avec `gh issue create --blocked-by <n>,<n> ...` ou `gh issue edit <child> --add-blocked-by <blocker>` (`gh` 2.94+). Avec un `gh` plus ancien : `gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, où `<blocker-db-id>` est le **database id** numérique du bloqueur (`gh api repos/<owner>/<repo>/issues/<n> --jq .id`, _pas_ le `#number` ni le `node_id`). Si les dépendances ne sont pas disponibles, mettre une ligne `Blocked by: #<n>, #<n>` en tête du corps de l'enfant. Un ticket est débloqué quand tous ses bloqueurs sont fermés.
- **Compter les bloqueurs ouverts** : `gh api repos/<owner>/<repo>/issues/<n> --jq .issue_dependencies_summary.blocked_by` (bloqueurs ouverts seulement ; 0 veut dire qu'on peut commencer). `gh issue view <n> --json blockedBy` liste aussi les bloqueurs fermés, il faut donc filtrer : `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Commenter une issue** : `gh issue comment <number> --body "..."`
- **Poser / retirer un label** : `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Fermer** : publier l'explication avec `gh issue comment <number> --body "..."`, puis `gh issue close <number>`. Sur une issue déjà fermée, `gh issue close --comment` perd le commentaire et sort quand même en 0.

Le dépôt se déduit de `git remote -v` ; `gh` le fait seul dans un clone.

N'ouvrir d'issues que dans le dépôt de l'utilisateur. Ne jamais en ouvrir dans `mattpocock/skills` (le dépôt d'où viennent ces skills), sauf si l'utilisateur en est propriétaire. Dans un fork, `gh` peut viser le parent par défaut : avant le premier `gh issue create` d'une session, vérifier la cible avec `gh repo view --json nameWithOwner` et la faire confirmer par l'utilisateur si ce n'est pas son dépôt.

## Pull requests comme surface de triage

**PRs as a request surface: no.** _(Passer à `yes` si ce dépôt traite les PR externes comme des demandes ; `/triage` lit ce drapeau.)_

À `yes`, les PR suivent les mêmes labels et états que les issues, avec les équivalents `gh pr` :

- **Lire une PR** : `gh pr view <number>`, puis `gh pr view <number> --comments` (hors TTY, `--comments` n'affiche que les commentaires, pas le corps), et `gh pr diff <number>` pour le diff.
- **Lister les PR externes à trier** : `gh api --paginate 'repos/{owner}/{repo}/pulls?state=open' --jq '.[] | select(.author_association | IN("OWNER","MEMBER","COLLABORATOR") | not) | {number, title, author: .user.login, author_association, labels: [.labels[].name]}'`.
- **Commenter / étiqueter / fermer** : `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

Issues et PR partagent la même numérotation, un `#42` seul peut donc être l'une ou l'autre : essayer `gh pr view 42`, puis `gh issue view 42`.

## Quand un skill dit « publish to the issue tracker »

Créer une issue GitHub.

## Quand un skill dit « fetch the relevant ticket »

La lire comme indiqué dans **Lire une issue** ci-dessus.

## Opérations Wayfinder

Utilisées par `/wayfinder`. La **carte** (map) est une issue unique dont les tickets sont les issues **enfants**.

- **Carte** : une issue unique labellisée `wayfinder:map`, dont le corps porte les sections Notes / Decisions-so-far / Fog. `gh issue create --label wayfinder:map`.
- **Ticket enfant** : une issue liée à la carte comme sub-issue GitHub (voir **Rattacher une issue à un parent**). Si les sub-issues ne sont pas activées, ajouter l'enfant à une liste de tâches dans le corps de la carte et mettre `Part of #<map>` en tête du corps de l'enfant. Labels : `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Une fois pris, le ticket est assigné à la personne qui le mène.
- **Blocage** : voir **Blocage** dans les Conventions.
- **Requête de frontière** : lister les sub-issues ouvertes de la carte sans assigné ni bloqueur ouvert, dans l'ordre de la carte ; la première l'emporte. `gh api --paginate repos/{owner}/{repo}/issues/<map>/sub_issues --jq '.[] | select(.state == "open" and (.assignees | length) == 0 and .issue_dependencies_summary.blocked_by == 0) | "#\(.number) \(.title)"'`. Sans sub-issues, lire les enfants dans la liste de tâches de la carte, et écarter ceux qui ont un assigné ou une issue ouverte dans leur ligne `Blocked by`.
- **Prendre** : `gh issue edit <n> --add-assignee @me`, première écriture de la session.
- **Résoudre** : `gh issue comment <n> --body "<answer>"`, puis `gh issue close <n>`, puis ajouter un renvoi (résumé + lien) aux Decisions-so-far de la carte.
