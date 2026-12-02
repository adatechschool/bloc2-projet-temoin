import express, { type Express } from 'express';
import { AteliersController } from './controllers/ateliers.controller.js';
import type { AteliersRepository } from './repositories/ateliers.repository.js';
import { routesAteliers } from './routes/ateliers.routes.js';
import { AteliersService } from './services/ateliers.service.js';

/**
 * Assemble les trois couches. On reçoit le dépôt de données en paramètre :
 * les tests peuvent ainsi fournir leur propre stockage.
 */
export function creerApp(repository: AteliersRepository): Express {
  const app = express();
  app.use(express.json());

  app.get('/sante', (_req, res) => {
    res.json({ statut: 'ok' });
  });

  const controller = new AteliersController(new AteliersService(repository));
  app.use('/ateliers', routesAteliers(controller));

  return app;
}
