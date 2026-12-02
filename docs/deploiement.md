# Déploiement

## Où tourne quoi

| Élément                    | Hébergeur (offre gratuite) | Préproduction          | Production          |
| -------------------------- | -------------------------- | ---------------------- | ------------------- |
| Base PostgreSQL            | Neon                       | branche Neon `preprod` | branche Neon `main` |
| API (image Docker)         | Render, service web        | `ateliers-api-preprod` | `ateliers-api`      |
| Front (fichiers statiques) | Render, site statique      | `ateliers-web-preprod` | `ateliers-web`      |

Tout est décrit dans [render.yaml](../render.yaml). Koyeb est une alternative équivalente : même image Docker, mêmes variables.

## Le chemin d'une modification

```mermaid
flowchart LR
  pr[Demande de fusion] -->|CI au vert, relecture| main[Branche main]
  main -->|CI au vert| preprod[Préproduction]
  preprod -->|recette validée| production[Branche production]
  production -->|CI au vert| prod[Production]
```

1. On fusionne une demande de fusion dans `main` : la CI tourne, puis Render déploie la **préproduction** (`autoDeployTrigger: checksPass`).
2. On fait la recette sur la préproduction.
3. Quand elle est validée, on fusionne `main` dans `production` : la CI tourne, puis Render déploie la **production**.

```bash
git switch production
git merge --ff-only main
git push
```

Les migrations s'appliquent toutes seules au démarrage du conteneur de l'API (`node dist/db/migrer.js`).

## Mise en place (une seule fois)

1. **Neon** : créer un projet, puis une branche `preprod`. Copier l'URL de connexion de chaque branche (avec `?sslmode=require`).
2. **Render** : New › Blueprint › choisir le dépôt. Render lit `render.yaml` et demande les valeurs marquées `sync: false` :
   - `DATABASE_URL` : l'URL Neon de la bonne branche ;
   - `CORS_ORIGINES` : l'adresse du front du même environnement ;
   - `VITE_API_URL` : l'adresse de l'API du même environnement ;
   - `IA_CLE` : la clé Groq (facultative).
     `JWT_SECRET` est généré par Render, différent pour chaque environnement.
3. Créer la branche `production` sur GitHub depuis `main`.
4. Charger les données de démonstration en préproduction seulement : `psql "URL_NEON_PREPROD" -f api/db/donnees-demo.sql`.

## Vérifier un déploiement

```bash
curl https://ateliers-api-preprod.onrender.com/sante     # {"statut":"ok"}
curl https://ateliers-api-preprod.onrender.com/ateliers
```

Puis, sur le front : se connecter, s'inscrire à un atelier, se désinscrire.

## Revenir à la version précédente

Un déploiement casse la production ? Dans l'ordre :

1. **Render** : ouvrir le service, onglet **Events**, choisir le dernier déploiement qui fonctionnait, **Rollback**. Effet en une à deux minutes. Vérifier avec `/sante`.
2. **Git** : annuler la modification fautive sur `production` et sur `main`, pour que le prochain déploiement ne la remette pas.

```bash
git switch main
git revert <commit-fautif>
git push                         # passe par la CI et la préproduction
git switch production && git merge --ff-only main && git push
```

3. **Base de données** : un retour arrière du code ne défait pas une migration. Les migrations doivent donc rester compatibles avec la version précédente du code (ajouter une colonne, oui ; en supprimer une utilisée par l'ancien code, non). En dernier recours, Neon permet de restaurer une branche à un instant passé.

4. Rédiger le post-mortem (séquence 29).
