# Supervision et coût de l'IA

## Ce que l'API mesure

L'API expose ses métriques au format Prometheus sur `/metriques` (protégé par `METRIQUES_JETON` en production).

| Métrique                                    | Ce qu'elle compte                                     |
| ------------------------------------------- | ----------------------------------------------------- |
| `http_requetes_total{methode, route, code}` | Les requêtes reçues                                   |
| `http_duree_secondes`                       | Leur durée (histogramme)                              |
| `ia_appels_total{resultat}`                 | Les appels au modèle de langage, réussis ou en erreur |
| `ia_duree_secondes`                         | Leur durée                                            |
| `ia_jetons_total{sens}`                     | Les jetons consommés, en entrée et en sortie          |
| `process_*`, `nodejs_*`                     | Mémoire, processeur, boucle d'événements de Node      |

Le code est dans [api/src/supervision/metriques.ts](../api/src/supervision/metriques.ts).

## Lancer Prometheus et Grafana en local

```bash
docker compose -f docker-compose.yml -f docker-compose.supervision.yml up --build
```

- Prometheus : http://localhost:9090 (onglet Status › Targets : la cible `ateliers-api` doit être UP).
- Grafana : http://localhost:3001, tableau de bord **Les Ateliers · API**, déjà configuré.

## L'alerte sur le taux d'erreur

Dans Grafana : **Alerting › Alert rules › New alert rule**.

1. Requête (source Prometheus) :
   ```promql
   100 * sum(rate(http_requetes_total{code=~"5.."}[5m])) / clamp_min(sum(rate(http_requetes_total[5m])), 0.001)
   ```
2. Condition : **au-dessus de 5** (en %).
3. Évaluation : toutes les minutes, **pendant 5 minutes** (on évite d'alerter pour une seule erreur passagère).
4. Libellé : `gravite = critique` ; résumé : « Plus de 5 % d'erreurs serveur sur l'API des ateliers ».
5. Point de contact : l'adresse de l'équipe.

Pour tester : arrêter la base (`docker compose stop db`), envoyer quelques requêtes sur `/ateliers`, attendre 5 minutes.

## Estimer le coût mensuel de l'IA

Avec Ollama sur le poste, il n'y a pas de facture par appel (mais la machine tourne). Avec une offre en ligne, le prix dépend des jetons consommés.

1. **Mesurer** : sur Grafana, relever les jetons consommés pour un nombre connu de propositions FALC, et en déduire la moyenne par proposition (entrée et sortie séparément).
2. **Estimer le volume** : nombre d'ateliers créés par mois × nombre moyen de propositions demandées par atelier.
3. **Relever les tarifs** publiés par le fournisseur choisi, à la date du calcul (prix par million de jetons en entrée et en sortie), et les **quotas** de l'offre gratuite (requêtes et jetons par minute et par jour).
4. **Calculer** :

```
coût mensuel = propositions par mois × (jetons d'entrée moyens × prix entrée + jetons de sortie moyens × prix sortie) / 1 000 000
```

5. **Comparer aux quotas gratuits** : si le volume tient dans les quotas, le coût est nul ; sinon, indiquer à partir de quel volume on paie.

Le tableau de bord affiche le cumul des jetons : on peut refaire le calcul chaque mois avec les vrais chiffres.
