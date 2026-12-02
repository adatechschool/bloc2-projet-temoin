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

| Tag   | Séquence                                      | Ce qui apparaît                                                                                                                                                                              |
| ----- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `s07` | Environnement TypeScript et collaboration Git | TypeScript strict, ESLint, Prettier, un premier test Vitest                                                                                                                                  |
| `s08` | Architecture en couches et API                | API Express en trois couches (routes, contrôleurs, services), stockage en mémoire, [schéma](docs/architecture.md) et [ADR 0001](docs/adr/0001-architecture-en-couches.md)                    |
| `s10` | Modéliser la base de données                  | [MCD, MLD et règles de gestion](docs/donnees.md), script de création SQL et données de démonstration                                                                                         |
| `s11` | Requêter les données                          | Couche d'accès aux données PostgreSQL avec requêtes paramétrées, migrations, [requêtes avancées](api/db/requetes-avancees.sql), [relationnel ou documents](docs/relationnel-ou-documents.md) |
| `s13` | Composants métier côté serveur                | CRUD des ateliers, inscriptions avec liste d'attente (verrou de transaction), validation Zod, gestionnaire d'erreurs centralisé                                                              |
| `s14` | Interface React                               | Écrans branchés sur l'API (liste, détail, inscription, création), états chargement / erreur / vide, formulaire accessible                                                                    |

## Démarrer

Prérequis : Node 22 (voir `.nvmrc`) et PostgreSQL.

```bash
npm install        # installe les dépendances de tout le dépôt
cp api/.env.example api/.env    # puis adapter DATABASE_URL
createdb ateliers
npm run db:migrer -w api        # crée les tables
npm run db:demo -w api          # ajoute des données fictives
npm test           # lance les tests
npm run lint       # vérifie le style et les erreurs courantes
npm run format     # remet le code en forme avec Prettier
npm run dev -w api # lance l'API sur http://localhost:3000
npm run dev -w web # lance le front sur http://localhost:5173 (dans un autre terminal)
```

Essayer l'API :

```bash
curl http://localhost:3000/ateliers
curl http://localhost:3000/ateliers/3

# Créer un atelier
curl -X POST http://localhost:3000/ateliers -H 'Content-Type: application/json' \
  -d '{"titre":"Fabriquer un herbier","description":"Sécher et classer des plantes.","debut":"2027-03-10T14:00:00+01:00","dureeMinutes":90,"places":1,"lieu":"Jardin","creePar":1}'

# Inscrire la personne 2 à l'atelier 5, puis la désinscrire
curl -X POST http://localhost:3000/ateliers/5/inscriptions -H 'Content-Type: application/json' -d '{"personneId":2}'
curl -X DELETE http://localhost:3000/ateliers/5/inscriptions/2
```

| Méthode | Route                                    | Effet                                                 | Codes              |
| ------- | ---------------------------------------- | ----------------------------------------------------- | ------------------ |
| GET     | `/ateliers`                              | Liste des ateliers                                    | 200                |
| POST    | `/ateliers`                              | Crée un atelier                                       | 201, 400           |
| GET     | `/ateliers/:id`                          | Un atelier                                            | 200, 404           |
| PATCH   | `/ateliers/:id`                          | Modifie un atelier                                    | 200, 400, 404, 422 |
| DELETE  | `/ateliers/:id`                          | Supprime un atelier                                   | 204, 404           |
| GET     | `/ateliers/:id/inscriptions`             | Inscriptions d'un atelier                             | 200, 404           |
| POST    | `/ateliers/:id/inscriptions`             | Inscrit (confirmée ou en liste d'attente)             | 201, 404, 409, 422 |
| DELETE  | `/ateliers/:id/inscriptions/:personneId` | Désinscrit et libère la place pour la liste d'attente | 200, 404           |

## Organisation du dépôt

```
api/                 l'interface de programmation (Node, Express, TypeScript)
  src/routes/        couche présentation : les URL
  src/controllers/   couche présentation : HTTP vers service
  src/services/      couche métier : les règles de la médiathèque
  src/domain/        types et fonctions métier, sans base ni réseau
  src/validation/    schémas Zod des données entrantes
  src/middlewares/   gestionnaire d'erreurs centralisé
  src/repositories/  couche d'accès aux données
  db/migrations/     les scripts SQL de création et d'évolution de la base
  tests/             les tests Vitest
web/                 le front (React, TypeScript, Vite)
  src/pages/         un composant par écran
  src/components/    composants réutilisables (champ de formulaire accessible, états)
  src/api.ts         les appels à l'API, typés
docs/                architecture et décisions d'architecture (ADR)
```

Les règles de travail en équipe (branches, messages de commit, demandes de fusion) sont dans [CONTRIBUTING.md](CONTRIBUTING.md).
