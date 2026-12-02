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
