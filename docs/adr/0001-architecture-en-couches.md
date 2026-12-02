# ADR 0001 · Organiser l'API en trois couches

- **Date** : séquence 8
- **Statut** : acceptée

## Contexte

L'API va grandir : base de données, authentification, fonctionnalité IA. Plusieurs personnes vont y travailler en même temps. Il faut que chacune sache où mettre son code et que les règles métier (liste d'attente, places limitées) se testent sans base de données.

## Options étudiées

1. **Tout dans les routes** : rapide au début, mais les règles métier se mélangent avec HTTP et SQL. Difficile à tester et à relire.
2. **Trois couches** (présentation, métier, accès aux données), le service recevant le dépôt de données en paramètre.
3. **Architecture hexagonale complète** : plus souple, mais trop de vocabulaire et de fichiers pour la taille du projet.

## Décision

Option 2. Le service dépend d'une interface (`AteliersRepository`), pas d'une base précise. On commence avec un stockage en mémoire, puis on branche PostgreSQL sans modifier le service.

## Conséquences

- Les règles métier se testent avec un stockage en mémoire, en quelques millisecondes.
- Un peu plus de fichiers qu'une API « tout dans les routes ».
- Règle de relecture : une demande de fusion qui écrit du SQL dans un contrôleur est refusée.
