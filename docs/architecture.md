# Architecture

L'API est organisée en trois couches. Chaque couche ne parle qu'à celle du dessous.

```mermaid
flowchart TB
  client[Navigateur ou curl] -->|HTTP| routes
  subgraph Présentation
    routes[routes/] --> controllers[controllers/]
  end
  subgraph Métier
    services[services/] --> domain[domain/]
  end
  subgraph Accès aux données
    repositories[repositories/]
  end
  controllers --> services
  services --> repositories
  repositories --> stockage[(Stockage : mémoire, puis PostgreSQL)]
```

| Couche            | Dossier                   | Ce qu'elle fait                                                      | Ce qu'elle ne fait jamais                 |
| ----------------- | ------------------------- | -------------------------------------------------------------------- | ----------------------------------------- |
| Présentation      | `routes/`, `controllers/` | Lire la requête HTTP, appeler le service, choisir le code de réponse | Décider d'une règle métier, écrire du SQL |
| Métier            | `services/`, `domain/`    | Appliquer les règles de la médiathèque                               | Connaître `req`, `res` ou SQL             |
| Accès aux données | `repositories/`           | Lire et écrire les données                                           | Décider d'une règle métier                |

Le choix de cette organisation est expliqué dans [l'ADR 0001](adr/0001-architecture-en-couches.md).
