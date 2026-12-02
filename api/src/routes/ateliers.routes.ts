import { Router } from 'express';
import type { AteliersController } from '../controllers/ateliers.controller.js';

/** Les routes ne font qu'associer une URL et un verbe HTTP à une méthode du contrôleur. */
export function routesAteliers(controller: AteliersController): Router {
  const router = Router();
  router.get('/', controller.lister);
  router.get('/:id', controller.obtenir);
  return router;
}
