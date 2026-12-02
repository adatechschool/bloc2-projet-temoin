import type { Request, Response } from 'express';
import type { AteliersService } from '../services/ateliers.service.js';
import { ErreurIntrouvable } from '../services/erreurs.js';

/**
 * Couche présentation : traduit HTTP en appels au service, et le résultat en réponse HTTP.
 * Aucune règle métier ici.
 */
export class AteliersController {
  constructor(private readonly service: AteliersService) {}

  lister = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.service.lister());
  };

  obtenir = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ erreur: "L'identifiant doit être un entier positif." });
      return;
    }
    try {
      res.json(await this.service.obtenir(id));
    } catch (erreur) {
      if (erreur instanceof ErreurIntrouvable) {
        res.status(404).json({ erreur: erreur.message });
        return;
      }
      throw erreur;
    }
  };
}
