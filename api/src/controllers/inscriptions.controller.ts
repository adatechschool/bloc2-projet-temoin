import type { Request, Response } from 'express';
import { personneConnectee } from '../middlewares/auth.js';
import type { InscriptionsService } from '../services/inscriptions.service.js';
import { schemaParamsAtelier, schemaParamsInscription } from '../validation/schemas.js';

export class InscriptionsController {
  constructor(private readonly service: InscriptionsService) {}

  /** Bibliothécaire : toutes les inscriptions d'un atelier. */
  lister = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.lister(id));
  };

  /** Personne connectée : ses propres inscriptions. */
  mesInscriptions = async (req: Request, res: Response): Promise<void> => {
    res.json(await this.service.mesInscriptions(personneConnectee(req).id));
  };

  /** La personne connectée s'inscrit elle-même : impossible d'inscrire quelqu'un d'autre. */
  inscrire = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.status(201).json(await this.service.inscrire(id, personneConnectee(req).id));
  };

  desinscrireMoi = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.desinscrire(id, personneConnectee(req).id));
  };

  /** Bibliothécaire : désinscrire une personne (absence prévenue, par exemple). */
  desinscrire = async (req: Request, res: Response): Promise<void> => {
    const { id, personneId } = schemaParamsInscription.parse(req.params);
    res.json(await this.service.desinscrire(id, personneId));
  };
}
