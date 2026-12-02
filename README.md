# Les Ateliers · projet témoin du Bloc 2

Projet témoin du tronc commun Bloc 2 d'Ada Tech School. C'est l'application d'exemple que les formateurices montrent en cours : elle utilise la même pile technique que Lovelace Factory, mais sur un autre sujet, pour montrer **comment faire** sans donner la solution du projet fil rouge.

## Le sujet

Une médiathèque propose des ateliers gratuits (initiation au numérique, atelier d'écriture, réparation de vélos…). Chaque atelier a un nombre de places limité.

- Le **public** consulte les ateliers, s'inscrit et se désinscrit.
- Quand un atelier est complet, l'inscription passe **en liste d'attente**. Si quelqu'un se désinscrit, la première personne en attente récupère sa place.
- Les **bibliothécaires** créent et modifient les ateliers.
- Une **fonctionnalité IA** propose une version de la description en FALC (facile à lire et à comprendre), que la bibliothécaire relit avant de la publier.

## Suivre la construction séquence par séquence

Chaque étape du tronc commun a un **tag** Git. Pour voir le code tel qu'il est à la fin d'une séquence :

```bash
git fetch --tags
git switch --detach s08   # le code à la fin de la séquence 8
git switch main           # revenir à la dernière version
```

| Tag   | Séquence                                      | Ce qui apparaît                                             |
| ----- | --------------------------------------------- | ----------------------------------------------------------- |
| `s07` | Environnement TypeScript et collaboration Git | TypeScript strict, ESLint, Prettier, un premier test Vitest |

## Démarrer

Prérequis : Node 22 (voir `.nvmrc`).

```bash
npm install        # installe les dépendances de tout le dépôt
npm test           # lance les tests
npm run lint       # vérifie le style et les erreurs courantes
npm run format     # remet le code en forme avec Prettier
```

## Organisation du dépôt

```
api/          l'interface de programmation (Node, Express, TypeScript)
  src/domain/ les règles métier, sans base ni réseau
  tests/      les tests Vitest
```

Les règles de travail en équipe (branches, messages de commit, demandes de fusion) sont dans [CONTRIBUTING.md](CONTRIBUTING.md).
