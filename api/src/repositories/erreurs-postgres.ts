import { ErreurConflit, ErreurIntrouvable } from '../services/erreurs.js';

/**
 * Traduit les erreurs de contraintes PostgreSQL en erreurs métier.
 * Codes : https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
export function traduireErreurPostgres(erreur: unknown): never {
  const code = (erreur as { code?: string }).code;
  if (code === '23503') {
    throw new ErreurIntrouvable("Une donnée liée n'existe pas (personne ou atelier inconnu).", {
      cause: erreur,
    });
  }
  if (code === '23505') {
    throw new ErreurConflit('Cet enregistrement existe déjà.', { cause: erreur });
  }
  throw erreur;
}
