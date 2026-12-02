import express, { type Express } from 'express';
import { AteliersController } from './controllers/ateliers.controller.js';
import { InscriptionsController } from './controllers/inscriptions.controller.js';
import { gestionnaireErreurs, routeInconnue } from './middlewares/erreurs.js';
import type { AteliersRepository } from './repositories/ateliers.repository.js';
import type { InscriptionsRepository } from './repositories/inscriptions.repository.js';
import { routesAteliers } from './routes/ateliers.routes.js';
import { AteliersService } from './services/ateliers.service.js';
import { InscriptionsService } from './services/inscriptions.service.js';

export interface Dependances {
  ateliers: AteliersRepository;
  inscriptions: InscriptionsRepository;
  /** Horloge injectable : les tests peuvent fixer « maintenant ». */
  maintenant?: () => Date;
}

/** Assemble les trois couches à partir des dépôts de données fournis. */
export function creerApp({ ateliers, inscriptions, maintenant }: Dependances): Express {
  const app = express();
  app.use(express.json());

  app.get('/sante', (_req, res) => {
    res.json({ statut: 'ok' });
  });

  const ateliersService = new AteliersService(ateliers);
  const inscriptionsService = new InscriptionsService(ateliersService, inscriptions, maintenant);
  app.use(
    '/ateliers',
    routesAteliers(
      new AteliersController(ateliersService),
      new InscriptionsController(inscriptionsService),
    ),
  );

  app.use(routeInconnue);
  app.use(gestionnaireErreurs);
  return app;
}
