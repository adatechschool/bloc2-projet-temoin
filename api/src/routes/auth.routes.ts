import { type RequestHandler, Router } from 'express';
import type { AuthController } from '../controllers/auth.controller.js';
import type { InscriptionsController } from '../controllers/inscriptions.controller.js';

export function routesAuth(controller: AuthController): Router {
  const router = Router();
  router.post('/compte', controller.creerCompte);
  router.post('/connexion', controller.connecter);
  return router;
}

/** Ce qui concerne la personne connectée. */
export function routesMoi(
  auth: AuthController,
  inscriptions: InscriptionsController,
  authentifie: RequestHandler,
): Router {
  const router = Router();
  router.use(authentifie);
  router.get('/', auth.moi);
  router.get('/inscriptions', inscriptions.mesInscriptions);
  return router;
}
