# Modèle de données

## Règles de gestion retenues

1. Une personne a un rôle : `public` ou `bibliothecaire`.
2. Seule une bibliothécaire crée un atelier ; on garde qui l'a créé.
3. Un atelier a un nombre de places supérieur à 0 et une durée en minutes supérieure à 0.
4. Une personne s'inscrit au plus une fois au même atelier.
5. Une inscription est `confirmee` s'il reste une place, sinon `en_attente`.
6. La liste d'attente est servie dans l'ordre d'inscription (`inscrit_le`).

## Modèle conceptuel (MCD)

```mermaid
erDiagram
  PERSONNE ||--o{ INSCRIPTION : "s'inscrit (0,n)"
  ATELIER ||--o{ INSCRIPTION : "reçoit (0,n)"
  PERSONNE ||--o{ ATELIER : "crée (0,n)"
  PERSONNE {
    string nom
    string email
    string role
  }
  ATELIER {
    string titre
    string description
    datetime debut
    int duree_minutes
    int places
    string lieu
  }
  INSCRIPTION {
    string statut
    datetime inscrit_le
  }
```

L'inscription porte des données (statut, date) : c'est une association porteuse, qui devient une table.

## Modèle logique (MLD)

- **personnes** (<u>id</u>, nom, email, role, cree_le)
- **ateliers** (<u>id</u>, titre, description, debut, duree_minutes, places, lieu, #cree_par, cree_le)
- **inscriptions** (<u>#atelier_id, #personne_id</u>, statut, inscrit_le)

## Modèle physique

Le script de création est [api/db/migrations/001_creation.sql](../api/db/migrations/001_creation.sql). Les contraintes `CHECK`, `UNIQUE` et les clés étrangères font respecter les règles 1 à 4 par la base elle-même, même si le code a un bug.

Les règles 5 et 6 sont des règles métier : elles sont dans le service (séquence 13).

## Créer la base à la main

```bash
createdb ateliers
psql -d ateliers -f api/db/migrations/001_creation.sql
psql -d ateliers -f api/db/donnees-demo.sql
```
