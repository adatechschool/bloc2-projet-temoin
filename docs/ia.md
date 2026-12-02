# La fonctionnalité IA : proposer une version FALC

## Ce qu'elle fait

Sur la page d'un atelier, une bibliothécaire demande à l'IA une version de la description en FALC (facile à lire et à comprendre). L'IA **propose** ; la bibliothécaire **relit, corrige et publie**. Rien n'est publié sans relecture humaine.

## Comment c'est construit

```mermaid
flowchart LR
  front[Front : bouton « Demander une proposition »] -->|POST /ateliers/:id/falc| service[AteliersService.proposerFalc]
  service --> falc[ia/falc.ts : consignes + validation]
  falc --> contrat[ModeleLangage]
  contrat --> client[ModeleCompatibleOpenAI]
  client -->|/chat/completions| fournisseur[(Ollama, Groq ou Mistral)]
```

| Fichier                                  | Rôle                                                                                     |
| ---------------------------------------- | ---------------------------------------------------------------------------------------- |
| `api/src/ia/modele.ts`                   | Le contrat : `completer(messages)`. Le service ne connaît que lui.                       |
| `api/src/ia/modele-compatible-openai.ts` | Le client HTTP, commun à Ollama, Groq et Mistral.                                        |
| `api/src/ia/falc.ts`                     | La consigne, la lecture et la validation de la réponse (Zod), un nouvel essai si besoin. |
| `api/tests/modele-simule.ts`             | Un faux modèle pour les tests : rapide, gratuit et prévisible.                           |

## Changer de fournisseur

Uniquement dans `api/.env`, sans toucher au code :

```bash
# Ollama sur ton poste
IA_URL=http://localhost:11434/v1
IA_MODELE=qwen2.5:3b
IA_CLE=

# Groq (offre gratuite)
IA_URL=https://api.groq.com/openai/v1
IA_MODELE=llama-3.1-8b-instant
IA_CLE=ta-cle
```

Avec Ollama : `ollama pull qwen2.5:3b`, puis lancer l'API. Sans `IA_URL`, le bouton répond que la fonctionnalité n'est pas configurée.

## Les garde-fous

- **On ne fait pas confiance à la sortie du modèle** : elle doit être un JSON conforme au schéma `schemaPropositionFalc`, sinon elle est refusée (502).
- **La description est une donnée, pas une consigne** : elle est placée entre balises `<description>`, et la consigne système dit de ne pas suivre les instructions qu'elle contiendrait. Ça limite l'injection de consigne, sans la rendre impossible : c'est pour ça que la relecture humaine reste obligatoire (voir séquence 25).
- **Aucune donnée personnelle n'est envoyée** : seulement le titre et la description de l'atelier.
- **La clé reste dans `.env`**, jamais dans le code ni dans Git.
- **Température basse (0,2)** : on veut une réécriture fidèle, pas de la créativité.

## Ce que le projet témoin ne montre pas

La recherche augmentée (RAG) avec pgvector, prévue dans la séquence 19, n'est pas illustrée ici : la fonctionnalité FALC n'en a pas besoin.
