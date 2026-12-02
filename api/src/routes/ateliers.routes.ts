import { Router } from 'express';
import type { AteliersController } from '../controllers/ateliers.controller.js';
import type { InscriptionsController } from '../controllers/inscriptions.controller.js';

/** Les routes ne font qu'associer une URL et un verbe HTTP à une méthode du contrôleur. */
export function routesAteliers(
  ateliers: AteliersController,
  inscriptions: InscriptionsController,
): Router {
  const router = Router();
  router.get('/', ateliers.lister);
  router.post('/', ateliers.creer);
  router.get('/:id', ateliers.obtenir);
  router.patch('/:id', ateliers.modifier);
  router.delete('/:id', ateliers.supprimer);

  router.get('/:id/inscriptions', inscriptions.lister);
  router.post('/:id/inscriptions', inscriptions.inscrire);
  router.delete('/:id/inscriptions/:personneId', inscriptions.desinscrire);
  return router;
}
