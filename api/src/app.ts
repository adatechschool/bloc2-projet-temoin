import express, { type Express } from 'express';
import { AteliersController } from './controllers/ateliers.controller.js';
import { AuthController } from './controllers/auth.controller.js';
import { InscriptionsController } from './controllers/inscriptions.controller.js';
import { authentifier } from './middlewares/auth.js';
import type { ModeleLangage } from './ia/modele.js';
import { gestionnaireErreurs, routeInconnue } from './middlewares/erreurs.js';
import type { AteliersRepository } from './repositories/ateliers.repository.js';
import type { InscriptionsRepository } from './repositories/inscriptions.repository.js';
import type { PersonnesRepository } from './repositories/personnes.repository.js';
import { routesAteliers } from './routes/ateliers.routes.js';
import { routesAuth, routesMoi } from './routes/auth.routes.js';
import { AteliersService } from './services/ateliers.service.js';
import { AuthService } from './services/auth.service.js';
import { InscriptionsService } from './services/inscriptions.service.js';

export interface Dependances {
  ateliers: AteliersRepository;
  inscriptions: InscriptionsRepository;
  personnes: PersonnesRepository;
  /** Secret de signature des jetons (variable JWT_SECRET). */
  secretJwt: string;
  /** Modèle de langage (facultatif : sans lui, la proposition FALC est désactivée). */
  modele?: ModeleLangage;
  /** Horloge injectable : les tests peuvent fixer « maintenant ». */
  maintenant?: () => Date;
}

/** Assemble les trois couches à partir des dépôts de données fournis. */
export function creerApp(deps: Dependances): Express {
  const app = express();
  app.use(express.json());

  app.get('/sante', (_req, res) => {
    res.json({ statut: 'ok' });
  });

  const authService = new AuthService(deps.personnes, deps.secretJwt);
  const ateliersService = new AteliersService(deps.ateliers, deps.modele);
  const inscriptionsService = new InscriptionsService(
    ateliersService,
    deps.inscriptions,
    deps.maintenant,
  );

  const authController = new AuthController(authService, deps.personnes);
  const inscriptionsController = new InscriptionsController(inscriptionsService);
  const authentifie = authentifier(authService);

  app.use('/auth', routesAuth(authController));
  app.use('/moi', routesMoi(authController, inscriptionsController, authentifie));
  app.use(
    '/ateliers',
    routesAteliers(new AteliersController(ateliersService), inscriptionsController, authentifie),
  );

  app.use(routeInconnue);
  app.use(gestionnaireErreurs);
  return app;
}
