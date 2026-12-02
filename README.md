# Les Ateliers · projet témoin du Bloc 2

Projet témoin du tronc commun Bloc 2 d'Ada Tech School. C'est l'application d'exemple que les formateurices montrent en cours : elle utilise la même pile technique que Lovelace Factory, mais sur un autre sujet, pour montrer **comment faire** sans donner la solution du projet fil rouge.

## Le sujet

Une médiathèque propose des ateliers gratuits (initiation au numérique, atelier d'écriture, réparation de vélos…). Chaque atelier a un nombre de places limité.

- Le **public** consulte les ateliers, s'inscrit et se désinscrit.
- Quand un atelier est complet, l'inscription passe **en liste d'attente**. Si quelqu'un se désinscrit, la première personne en attente récupère sa place.
- Les **bibliothécaires** créent et modifient les ateliers.
- Une **fonctionnalité IA** propose une version de la description en FALC (facile à lire et à comprendre), que la bibliothécaire relit avant de la publier.

## Suivre la construction séquence par séquence

Chaque étape du tronc commun a sa **branche** `sequence/sXX`. Pour voir le code tel qu'il est à la fin d'une séquence :

```bash
git fetch
git switch sequence/s08   # le code à la fin de la séquence 8
git switch main           # revenir à la dernière version
```

Ces branches sont des repères figés : on ne pousse jamais dessus. Les évolutions du projet témoin se font sur `main`.

| Branche        | Séquence                                      | Ce qui apparaît                                                                                                                                                                              |
| -------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sequence/s07` | Environnement TypeScript et collaboration Git | TypeScript strict, ESLint, Prettier, un premier test Vitest                                                                                                                                  |
| `sequence/s08` | Architecture en couches et API                | API Express en trois couches (routes, contrôleurs, services), stockage en mémoire, [schéma](docs/architecture.md) et [ADR 0001](docs/adr/0001-architecture-en-couches.md)                    |
| `sequence/s10` | Modéliser la base de données                  | [MCD, MLD et règles de gestion](docs/donnees.md), script de création SQL et données de démonstration                                                                                         |
| `sequence/s11` | Requêter les données                          | Couche d'accès aux données PostgreSQL avec requêtes paramétrées, migrations, [requêtes avancées](api/db/requetes-avancees.sql), [relationnel ou documents](docs/relationnel-ou-documents.md) |
| `sequence/s13` | Composants métier côté serveur                | CRUD des ateliers, inscriptions avec liste d'attente (verrou de transaction), validation Zod, gestionnaire d'erreurs centralisé                                                              |
| `sequence/s14` | Interface React                               | Écrans branchés sur l'API (liste, détail, inscription, création), états chargement / erreur / vide, formulaire accessible                                                                    |
| `sequence/s16` | Authentification et autorisation              | Création de compte et connexion (bcrypt, JWT), rôles public et bibliothécaire, routes protégées, session côté front                                                                          |
| `sequence/s17` | Tester                                        | [Plan de tests](docs/plan-de-tests.md), tests unitaires des services, tests d'intégration sur PostgreSQL (dont un test de concurrence), couverture                                           |
| `sequence/s19` | Intégrer l'IA                                 | [Proposition de version FALC](docs/ia.md) par un modèle de langage (Ollama, Groq ou Mistral via `.env`), sortie JSON validée, tests avec un modèle simulé                                    |
| `sequence/s22` | Rendre le projet installable                  | Un Dockerfile par service, Docker Compose (base, API, front), migrations au démarrage, `.env.example` documenté                                                                              |
| `sequence/s24` | Automatiser                                   | [Intégration continue](docs/integration-continue.md) GitHub Actions : style, lint, tests sur PostgreSQL, construction, images Docker                                                         |
| `sequence/s25` | Sécuriser l'application                       | [Rapport de risques OWASP](docs/securite.md), en-têtes de sécurité, limite d'essais de connexion, taille des requêtes, tests d'injection de consigne                                         |
| `sequence/s27` | Mettre en production                          | [Déploiement](docs/deploiement.md) sur Render et Neon (préproduction puis production), CORS, procédure de retour arrière                                                                     |
| `sequence/s28` | Superviser et maîtriser les coûts             | [Supervision](docs/supervision.md) : métriques Prometheus (requêtes, erreurs, appels et jetons IA), tableau de bord Grafana, alerte sur le taux d'erreur, méthode de calcul du coût de l'IA  |
| `sequence/s31` | Consolider                                    | [Audit d'accessibilité](docs/accessibilite.md) (axe-core et vérifications manuelles RGAA), titres de page, lien d'évitement corrigé                                                          |

## Lancer avec Docker (le plus simple)

Prérequis : Docker et Docker Compose.

```bash
cp .env.example .env            # puis changer POSTGRES_PASSWORD et JWT_SECRET
docker compose up --build       # base, API et front ; les migrations s'appliquent au démarrage
docker compose exec api node dist/db/charger-demo.js   # facultatif : données fictives
```

L'application est sur http://localhost:8080. Pour tout arrêter : `docker compose down` (ajouter `-v` pour effacer aussi la base).

| Variable                                            | Rôle                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------- |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Accès à la base, utilisés par le conteneur `db` et par l'API        |
| `JWT_SECRET`                                        | Secret de signature des jetons de connexion, au moins 32 caractères |
| `IA_URL`, `IA_MODELE`, `IA_CLE`                     | Le modèle de langage (facultatif), voir [docs/ia.md](docs/ia.md)    |

## Démarrer sans Docker (pour développer)

Prérequis : Node 22 (voir `.nvmrc`) et PostgreSQL.

```bash
npm install        # installe les dépendances de tout le dépôt
cp api/.env.example api/.env    # puis adapter DATABASE_URL
createdb ateliers
createdb ateliers_test          # base vidée par les tests d'intégration
npm run db:migrer -w api        # crée les tables
npm run db:demo -w api          # ajoute des données fictives
npm test           # lance les tests
npm run lint       # vérifie le style et les erreurs courantes
npm run format     # remet le code en forme avec Prettier
npm run dev -w api # lance l'API sur http://localhost:3000
npm run dev -w web # lance le front sur http://localhost:5173 (dans un autre terminal)
```

Comptes de démonstration (tous fictifs), mot de passe `demo-ateliers-2027` :

| Compte                                                                    | Rôle           |
| ------------------------------------------------------------------------- | -------------- |
| `nadia@mediatheque.example`                                               | bibliothécaire |
| `louis@exemple.example`, `awa@exemple.example`, `camille@exemple.example` | public         |

Essayer l'API :

```bash
# Se connecter et garder le jeton
JETON=$(curl -s -X POST http://localhost:3000/auth/connexion -H 'Content-Type: application/json' \
  -d '{"email":"louis@exemple.example","motDePasse":"demo-ateliers-2027"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).jeton")

# S'inscrire à l'atelier 1, voir ses inscriptions, se désinscrire
curl -X POST http://localhost:3000/ateliers/1/inscriptions -H "Authorization: Bearer $JETON"
curl http://localhost:3000/moi/inscriptions -H "Authorization: Bearer $JETON"
curl -X DELETE http://localhost:3000/ateliers/1/inscriptions/moi -H "Authorization: Bearer $JETON"
```

| Méthode             | Route                                    | Accès          | Effet                                                  |
| ------------------- | ---------------------------------------- | -------------- | ------------------------------------------------------ |
| POST                | `/auth/compte`                           | tout le monde  | Crée un compte public et renvoie un jeton              |
| POST                | `/auth/connexion`                        | tout le monde  | Renvoie un jeton                                       |
| GET                 | `/moi`                                   | connectée      | La personne connectée                                  |
| GET                 | `/moi/inscriptions`                      | connectée      | Ses inscriptions                                       |
| GET                 | `/ateliers`, `/ateliers/:id`             | tout le monde  | Liste et détail des ateliers                           |
| POST, PATCH, DELETE | `/ateliers`, `/ateliers/:id`             | bibliothécaire | Créer, modifier, supprimer un atelier                  |
| GET                 | `/ateliers/:id/inscriptions`             | bibliothécaire | Inscriptions d'un atelier                              |
| POST                | `/ateliers/:id/inscriptions`             | connectée      | S'inscrire (confirmée ou liste d'attente)              |
| DELETE              | `/ateliers/:id/inscriptions/moi`         | connectée      | Se désinscrire ; la place revient à la liste d'attente |
| DELETE              | `/ateliers/:id/inscriptions/:personneId` | bibliothécaire | Désinscrire une personne                               |

Codes d'erreur : 400 données invalides · 401 non connectée · 403 pas le droit · 404 introuvable · 409 conflit (déjà inscrite) · 422 règle métier (atelier commencé).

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
  tests/unitaires/   tests sans base de données
  tests/integration/ tests sur une vraie base PostgreSQL
web/                 le front (React, TypeScript, Vite)
  src/pages/         un composant par écran
  src/components/    composants réutilisables (champ de formulaire accessible, états)
  src/api.ts         les appels à l'API, typés
docs/                architecture et décisions d'architecture (ADR)
```

Les règles de travail en équipe (branches, messages de commit, demandes de fusion) sont dans [CONTRIBUTING.md](CONTRIBUTING.md).
