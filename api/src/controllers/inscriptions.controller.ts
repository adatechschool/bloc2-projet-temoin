import type { Request, Response } from 'express';
import type { InscriptionsService } from '../services/inscriptions.service.js';
import {
  schemaNouvelleInscription,
  schemaParamsAtelier,
  schemaParamsInscription,
} from '../validation/schemas.js';

export class InscriptionsController {
  constructor(private readonly service: InscriptionsService) {}

  lister = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.lister(id));
  };

  inscrire = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    const { personneId } = schemaNouvelleInscription.parse(req.body);
    res.status(201).json(await this.service.inscrire(id, personneId));
  };

  desinscrire = async (req: Request, res: Response): Promise<void> => {
    const { id, personneId } = schemaParamsInscription.parse(req.params);
    res.json(await this.service.desinscrire(id, personneId));
  };
}
