# Docs de domaine

Comment les skills d'ingénierie doivent lire la documentation de domaine de ce dépôt quand ils explorent le code.

## À lire avant d'explorer

- **`GLOSSARY.md`** à la racine du dépôt.
- **`docs/adr/`** : lire les ADR qui touchent la zone sur laquelle on va travailler.

Si l'un d'eux n'existe pas, **continuer sans rien dire**. Ne pas signaler son absence, ne pas proposer de le créer d'avance. Le skill `/domain-modeling` (atteint par `/grill-with-docs` et `/improve-codebase-architecture`) les crée au besoin, quand un terme ou une décision est réellement tranché.

## Structure

Ce dépôt a un seul contexte (single-context) :

```
/
├── GLOSSARY.md
├── docs/adr/
│   └── NNNN-titre-de-la-decision.md
└── src/
```

## Employer le vocabulaire du glossaire

Quand une sortie nomme un concept du domaine (titre d'issue, proposition de refactoring, hypothèse, nom de test), employer le terme tel que `GLOSSARY.md` le définit. Ne pas glisser vers les synonymes que le glossaire écarte.

Si le concept manque au glossaire, c'est un signal : soit le terme est inventé et le projet ne l'emploie pas (à reconsidérer), soit il y a un vrai manque (à noter pour `/domain-modeling`).

## Signaler les conflits avec un ADR

Si une sortie contredit un ADR existant, le dire explicitement plutôt que de passer outre en silence :

> _Contredit l'ADR-0007 (titre de la décision), mais mérite d'être rouvert parce que…_
