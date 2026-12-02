import cors from 'cors';
import express, { type Express } from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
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
import { Metriques } from './supervision/metriques.js';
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
  /**
   * Origines autorisées à appeler l'API depuis un navigateur (front hébergé ailleurs).
   * Vide : aucune (en local et avec Docker Compose, le front passe par un proxy, même origine).
   */
  originesAutorisees?: string[];
  /** Supervision Prometheus (facultative). */
  metriques?: Metriques;
  /** Jeton exigé pour lire /metriques (variable METRIQUES_JETON). */
  jetonMetriques?: string;
  /** Nombre d'essais de connexion autorisés par adresse IP et par quart d'heure. */
  essaisConnexion?: number;
}

/** Assemble les trois couches à partir des dépôts de données fournis. */
export function creerApp(deps: Dependances): Express {
  const app = express();
  // A05 · En-têtes de sécurité (et suppression de « X-Powered-By: Express »).
  app.use(helmet());
  // CORS : seules les origines listées (CORS_ORIGINES) peuvent appeler l'API depuis un navigateur.
  if (deps.originesAutorisees?.length) {
    app.use(cors({ origin: deps.originesAutorisees }));
  }
  // Derrière nginx ou l'hébergeur : on lit la vraie adresse IP dans X-Forwarded-For.
  app.set('trust proxy', 1);
  // A04 · Un corps de requête énorme ne doit pas saturer le serveur.
  app.use(express.json({ limit: '20kb' }));

  if (deps.metriques) {
    app.use(deps.metriques.mesurer);
    app.get('/metriques', deps.metriques.exposer(deps.jetonMetriques));
  }

  app.get('/sante', (_req, res) => {
    res.json({ statut: 'ok' });
  });

  const authService = new AuthService(deps.personnes, deps.secretJwt);
  const modele =
    deps.modele && deps.metriques ? deps.metriques.mesurerModele(deps.modele) : deps.modele;
  const ateliersService = new AteliersService(deps.ateliers, modele);
  const inscriptionsService = new InscriptionsService(
    ateliersService,
    deps.inscriptions,
    deps.maintenant,
  );

  const authController = new AuthController(authService, deps.personnes);
  const inscriptionsController = new InscriptionsController(inscriptionsService);
  const authentifie = authentifier(authService);

  // A07 · Limite les essais de mot de passe en série (attaque par force brute).
  const limiteConnexion = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: deps.essaisConnexion ?? 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { erreur: 'Trop de tentatives de connexion. Réessaie dans un quart d’heure.' },
  });
  const base = Metriques.noterBase;
  app.use('/auth', base, limiteConnexion, routesAuth(authController));
  app.use('/moi', base, routesMoi(authController, inscriptionsController, authentifie));
  app.use(
    '/ateliers',
    base,
    routesAteliers(new AteliersController(ateliersService), inscriptionsController, authentifie),
  );

  app.use(routeInconnue);
  app.use(gestionnaireErreurs);
  return app;
}
