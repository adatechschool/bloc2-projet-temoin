# Travailler à plusieurs sur ce dépôt

## Branches

- `main` contient toujours une version qui fonctionne. On ne pousse jamais directement dessus.
- Une branche par user story ou par correction, créée depuis `main` à jour :

```bash
git switch main
git pull
git switch -c feat/inscription-liste-attente
```

Préfixes : `feat/` (fonctionnalité), `fix/` (correction), `docs/` (documentation), `test/` (tests), `chore/` (outillage).

## Commits

Un commit = un changement cohérent, avec un message qui dit ce qui change :

```
feat: inscrire une personne en liste d'attente quand l'atelier est complet
fix: refuser une durée d'atelier négative
test: couvrir la promotion depuis la liste d'attente
```

## Demandes de fusion (pull requests)

1. Pousse ta branche : `git push -u origin feat/ma-branche`.
2. Ouvre une demande de fusion vers `main` et relie la user story.
3. Une autre personne de l'équipe relit avant la fusion. Elle vérifie que les tests passent, que le code est compréhensible et que le README est à jour si besoin.

## Résoudre un conflit

```bash
git switch feat/ma-branche
git merge main            # Git signale les fichiers en conflit
# ouvre chaque fichier, garde le bon code entre <<<<<<< ======= >>>>>>>
git add fichier-corrige.ts
git commit                # termine la fusion
npm test                  # vérifie que rien n'est cassé
```

## Avant de pousser

```bash
npm run lint && npm test
```
