# Audit d'accessibilité

Audit du front avec une partie automatique (axe-core, règles WCAG 2.1 A et AA) et une partie manuelle (clavier, lecteur d'écran), sur les écrans : liste des ateliers, détail, connexion (avec et sans erreurs), création d'atelier (avec erreurs), panneau FALC.

## Résultat de l'outil automatique

axe-core : **aucune anomalie** détectée sur les cinq écrans. Un outil automatique ne repère qu'une partie des problèmes : la vérification manuelle ci-dessous reste indispensable.

## Vérifications manuelles

| Critère RGAA                   | Ce qu'on vérifie                        | Mise en œuvre                                                       | État                                                                          |
| ------------------------------ | --------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| 3.2 Contrastes                 | Texte lisible sur le fond               | Couleurs choisies pour un contraste d'au moins 4,5:1 (`styles.css`) | Conforme                                                                      |
| 3.1 Information par la couleur | « Complet » compris sans voir le rouge  | Le texte dit « Complet · inscription en liste d'attente »           | Conforme                                                                      |
| 8.3 Langue                     | Le lecteur d'écran prononce en français | `<html lang="fr">`                                                  | Conforme                                                                      |
| 8.6 Titre de page              | L'onglet dit où on est                  | `document.title` mis à jour par `TitrePage`                         | Corrigé pendant l'audit                                                       |
| 10.7 Focus visible             | On voit toujours où est le focus        | `:focus-visible` avec contour de 3 px                               | Conforme                                                                      |
| 11.1 Étiquettes                | Chaque champ a une étiquette            | `<label htmlFor>` dans `Champ`                                      | Conforme                                                                      |
| 11.10 Erreurs de saisie        | Erreurs annoncées et reliées au champ   | `aria-invalid`, `aria-describedby`, résumé qui reçoit le focus      | Conforme                                                                      |
| 12.7 Lien d'évitement          | Aller au contenu sans traverser le menu | Lien « Aller au contenu », premier élément atteint avec Tab         | Corrigé pendant l'audit (le focus partait sur le titre au premier chargement) |
| 12.8 Ordre de tabulation       | Ordre logique                           | Ordre du code, aucun `tabindex` positif                             | Conforme                                                                      |
| 7.5 Messages de statut         | Inscription confirmée annoncée          | Zone `aria-live="polite"`                                           | Conforme                                                                      |
| 7.1 Composants                 | Boutons et liens bien choisis           | « Se déconnecter » est un `<button>` (action), pas un lien          | Conforme                                                                      |

## Relancer l'audit

- Automatique : extension axe DevTools ou Lighthouse (onglet Accessibilité), sur chaque écran et dans chaque état (vide, erreur, chargement).
- Manuel : parcourir l'application **au clavier seul** (Tab, Maj+Tab, Entrée, Espace), puis avec un lecteur d'écran (NVDA sous Windows, VoiceOver sous macOS).
