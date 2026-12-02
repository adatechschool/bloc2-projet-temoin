# Relationnel ou documents ?

La même inscription, stockée de deux façons.

## En relationnel (PostgreSQL)

Trois tables reliées par des clés étrangères (voir [donnees.md](donnees.md)). L'inscription de Camille est une ligne de `inscriptions` :

| atelier_id | personne_id | statut     | inscrit_le       |
| ---------- | ----------- | ---------- | ---------------- |
| 3          | 4           | en_attente | 2027-01-21 18:30 |

## En documents (MongoDB)

On regroupe tout ce qu'on lit ensemble dans un seul document :

```json
{
  "_id": "atelier-3",
  "titre": "Réparer son vélo",
  "places": 2,
  "inscriptions": [
    { "nom": "Louis Martin", "email": "louis@exemple.example", "statut": "confirmee" },
    { "nom": "Awa Diallo", "email": "awa@exemple.example", "statut": "confirmee" },
    { "nom": "Camille Roux", "email": "camille@exemple.example", "statut": "en_attente" }
  ]
}
```

Pour essayer, MongoDB dans Docker :

```bash
docker run -d --name mongo-test -p 27017:27017 mongo:8
docker exec -it mongo-test mongosh
```

## Comparaison

| Question                                | Relationnel           | Documents                                         |
| --------------------------------------- | --------------------- | ------------------------------------------------- |
| Afficher un atelier et ses inscrits     | Une jointure          | Une seule lecture                                 |
| Lister tous les ateliers d'une personne | Une requête simple    | Parcourir tous les documents                      |
| Camille change d'adresse mail           | Une ligne modifiée    | Une modification par atelier où elle est inscrite |
| Empêcher une double inscription         | Clé primaire composée | À vérifier dans le code                           |

**Notre choix** : relationnel. Nos données sont très liées (personnes, ateliers, inscriptions) et les règles d'intégrité comptent plus que la vitesse de lecture d'un seul atelier.
