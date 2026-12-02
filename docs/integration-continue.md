# Intégration continue

Le fichier [.github/workflows/ci.yml](../.github/workflows/ci.yml) se lance à chaque demande de fusion et à chaque push sur `main`.

| Étape (job)   | Ce qu'elle vérifie                                                          | Si elle échoue                                       |
| ------------- | --------------------------------------------------------------------------- | ---------------------------------------------------- |
| Style et lint | Prettier puis ESLint                                                        | `npm run format` puis `npm run lint` en local        |
| Tests         | Tests unitaires et d'intégration, sur une base PostgreSQL lancée par GitHub | `npm test -w api` en local, avec `DATABASE_URL_TEST` |
| Construction  | Compilation de l'API et construction du front                               | `npm run build` en local                             |
| Images Docker | Les deux Dockerfiles se construisent                                        | `docker build -f api/Dockerfile .` en local          |

Les images ne sont construites que si le style et les tests passent (`needs`).

## Lire un échec

1. Dans l'onglet **Actions** du dépôt (ou en bas de la demande de fusion), ouvrir l'exécution en rouge.
2. Ouvrir l'étape en échec et descendre jusqu'à la **première** ligne d'erreur : les suivantes en découlent souvent.
3. Reproduire en local avec la même commande, corriger, pousser.

## Les secrets

Les tests n'ont besoin d'aucun secret : ils utilisent une base jetable et un secret de test. Quand la chaîne devra déployer (séquence 27), les secrets (clé de l'hébergeur, `JWT_SECRET` de production) iront dans **Settings › Secrets and variables › Actions**, jamais dans le code ni dans ce fichier. Dans le workflow, on les lit avec `${{ secrets.NOM }}`.
