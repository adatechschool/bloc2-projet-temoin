# Plan de tests

## Deux niveaux de tests

| Niveau      | Dossier                  | Ce qu'il vérifie                                                                           | Base de données              | Durée                  |
| ----------- | ------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------- | ---------------------- |
| Unitaire    | `api/tests/unitaires/`   | Les règles métier (domain, services) et les contrôles d'accès, avec un stockage en mémoire | Non                          | Quelques millisecondes |
| Intégration | `api/tests/integration/` | L'API complète branchée sur PostgreSQL : SQL, contraintes, transactions                    | Oui, une base de test dédiée | Une à deux secondes    |

## Ce qui est couvert

| Règle ou risque                                                     | Test                                                   | Niveau      |
| ------------------------------------------------------------------- | ------------------------------------------------------ | ----------- |
| Inscription confirmée tant qu'il reste des places                   | `inscriptions.service.test.ts`                         | Unitaire    |
| Liste d'attente quand l'atelier est complet                         | `inscriptions.service.test.ts`                         | Unitaire    |
| Double inscription refusée                                          | `inscriptions.service.test.ts`                         | Unitaire    |
| Pas d'inscription à un atelier commencé                             | `inscriptions.service.test.ts`                         | Unitaire    |
| La place libérée revient à la première personne en attente          | `inscriptions.service.test.ts`, `api.postgres.test.ts` | Les deux    |
| On ne descend pas sous le nombre d'inscriptions confirmées          | `ateliers.service.test.ts`                             | Unitaire    |
| Mot de passe jamais stocké en clair                                 | `auth.service.test.ts`                                 | Unitaire    |
| Même message d'erreur pour adresse inconnue et mauvais mot de passe | `auth.service.test.ts`                                 | Unitaire    |
| Jeton falsifié refusé                                               | `auth.service.test.ts`                                 | Unitaire    |
| 401 sans connexion, 403 sans le bon rôle                            | `ateliers.api.test.ts`                                 | Unitaire    |
| Deux personnes ne prennent pas la dernière place en même temps      | `api.postgres.test.ts`                                 | Intégration |
| Suppression d'un atelier : inscriptions supprimées                  | `api.postgres.test.ts`                                 | Intégration |

## Lancer les tests

```bash
npm test -w api                    # tous les tests
npm run test:couverture -w api     # avec le rapport de couverture (api/coverage/index.html)
```

Les tests d'intégration ont besoin de `DATABASE_URL_TEST` dans `api/.env`. **Cette base est vidée à chaque test** : elle ne doit jamais être une vraie base. Sans cette variable, les tests d'intégration sont ignorés et signalés comme tels.

```bash
createdb ateliers_test
```

## Écrire un test : la structure « préparer, agir, vérifier »

```ts
it("met en liste d'attente quand l'atelier est complet", async () => {
  // Préparer
  const { stockage, inscriptions } = servicesEnMemoire();
  const atelier = stockage.ajouterAtelier(atelierExemple({ places: 1 }));
  await inscriptions.inscrire(atelier.id, 10);

  // Agir
  const enAttente = await inscriptions.inscrire(atelier.id, 11);

  // Vérifier
  expect(enAttente.statut).toBe('en_attente');
});
```
