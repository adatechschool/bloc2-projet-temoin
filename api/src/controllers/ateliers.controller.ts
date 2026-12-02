import type { Request, Response } from 'express';
import { personneConnectee } from '../middlewares/auth.js';
import type { AteliersService } from '../services/ateliers.service.js';
import {
  schemaModificationAtelier,
  schemaNouvelAtelier,
  schemaParamsAtelier,
} from '../validation/schemas.js';

/**
 * Couche présentation : valide l'entrée, appelle le service, choisit le code HTTP.
 * Les erreurs remontent au gestionnaire d'erreurs (middlewares/erreurs.ts).
 */
export class AteliersController {
  constructor(private readonly service: AteliersService) {}

  lister = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.lister());
  };

  obtenir = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.obtenir(id));
  };

  creer = async (req: Request, res: Response): Promise<void> => {
    const atelier = await this.service.creer({
      ...schemaNouvelAtelier.parse(req.body),
      creePar: personneConnectee(req).id,
    });
    res.status(201).location(`/ateliers/${atelier.id}`).json(atelier);
  };

  modifier = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.modifier(id, schemaModificationAtelier.parse(req.body)));
  };

  proposerFalc = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    res.json(await this.service.proposerFalc(id));
  };

  supprimer = async (req: Request, res: Response): Promise<void> => {
    const { id } = schemaParamsAtelier.parse(req.params);
    await this.service.supprimer(id);
    res.status(204).end();
  };
}
