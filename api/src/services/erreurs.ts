/**
 * Erreurs métier. Le service les lance, le gestionnaire d'erreurs
 * (middlewares/erreurs.ts) les traduit en codes HTTP.
 */

/** La ressource demandée n'existe pas. → 404 */
export class ErreurIntrouvable extends Error {
  readonly name = 'ErreurIntrouvable';
}

/** L'action entre en conflit avec l'état actuel (double inscription…). → 409 */
export class ErreurConflit extends Error {
  readonly name = 'ErreurConflit';
}

/** L'action viole une règle de gestion (atelier déjà commencé…). → 422 */
export class ErreurRegleMetier extends Error {
  readonly name = 'ErreurRegleMetier';
}

/** Identité non prouvée : pas de jeton, jeton invalide, mauvais mot de passe. → 401 */
export class ErreurAuthentification extends Error {
  readonly name = 'ErreurAuthentification';
}

/** Identité connue, mais pas le droit de faire cette action. → 403 */
export class ErreurInterdit extends Error {
  readonly name = 'ErreurInterdit';
}

/** Le modèle de langage est indisponible ou a répondu de façon inutilisable. → 502 */
export class ErreurIA extends Error {
  readonly name = 'ErreurIA';
}
