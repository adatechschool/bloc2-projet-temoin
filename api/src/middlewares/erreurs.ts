import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError, z } from 'zod';
import {
  ErreurAuthentification,
  ErreurConflit,
  ErreurIA,
  ErreurInterdit,
  ErreurIntrouvable,
  ErreurRegleMetier,
} from '../services/erreurs.js';

/**
 * Gestionnaire d'erreurs centralisé : un seul endroit traduit les erreurs en réponses HTTP.
 * Express 5 lui transmet aussi les erreurs des fonctions async.
 */
export const gestionnaireErreurs: ErrorRequestHandler = (erreur, _req, res, _next) => {
  if (erreur instanceof ZodError) {
    res.status(400).json({ erreur: 'Données invalides.', details: z.flattenError(erreur) });
    return;
  }
  if (erreur instanceof ErreurAuthentification) {
    res.status(401).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof ErreurInterdit) {
    res.status(403).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof ErreurIntrouvable) {
    res.status(404).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof ErreurConflit) {
    res.status(409).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof ErreurRegleMetier) {
    res.status(422).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof ErreurIA) {
    // Le détail technique (cause) reste dans les journaux du serveur.
    console.error(erreur);
    res.status(502).json({ erreur: erreur.message });
    return;
  }
  if (erreur instanceof SyntaxError && 'body' in erreur) {
    res.status(400).json({ erreur: 'Le corps de la requête n’est pas du JSON valide.' });
    return;
  }
  if ((erreur as { type?: string }).type === 'entity.too.large') {
    res.status(413).json({ erreur: 'La requête est trop volumineuse.' });
    return;
  }
  // Erreur inattendue : on la journalise, mais on ne montre aucun détail technique au client.
  console.error(erreur);
  res.status(500).json({ erreur: 'Erreur interne. Réessaie plus tard.' });
};

export const routeInconnue: RequestHandler = (req, res) => {
  res.status(404).json({ erreur: `Route inconnue : ${req.method} ${req.path}` });
};
