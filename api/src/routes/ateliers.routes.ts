import { type RequestHandler, Router } from 'express';
import type { AteliersController } from '../controllers/ateliers.controller.js';
import type { InscriptionsController } from '../controllers/inscriptions.controller.js';
import { exigerRole } from '../middlewares/auth.js';

/**
 * Les routes associent une URL, un verbe HTTP, les contrôles d'accès et une méthode du contrôleur.
 * Lire la liste des ateliers est public ; tout le reste demande d'être connectée.
 */
export function routesAteliers(
  ateliers: AteliersController,
  inscriptions: InscriptionsController,
  authentifie: RequestHandler,
): Router {
  const router = Router();
  const bibliothecaire = [authentifie, exigerRole('bibliothecaire')];

  router.get('/', ateliers.lister);
  router.get('/:id', ateliers.obtenir);
  router.post('/', ...bibliothecaire, ateliers.creer);
  router.patch('/:id', ...bibliothecaire, ateliers.modifier);
  router.delete('/:id', ...bibliothecaire, ateliers.supprimer);
  router.post('/:id/falc', ...bibliothecaire, ateliers.proposerFalc);

  router.get('/:id/inscriptions', ...bibliothecaire, inscriptions.lister);
  router.post('/:id/inscriptions', authentifie, inscriptions.inscrire);
  router.delete('/:id/inscriptions/moi', authentifie, inscriptions.desinscrireMoi);
  router.delete('/:id/inscriptions/:personneId', ...bibliothecaire, inscriptions.desinscrire);
  return router;
}
