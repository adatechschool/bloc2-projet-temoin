import type { Request, Response } from 'express';
import { personneConnectee } from '../middlewares/auth.js';
import type { PersonnesRepository } from '../repositories/personnes.repository.js';
import type { AuthService } from '../services/auth.service.js';
import { ErreurAuthentification } from '../services/erreurs.js';
import { schemaConnexion, schemaCreationCompte } from '../validation/schemas.js';

export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly personnes: PersonnesRepository,
  ) {}

  creerCompte = async (req: Request, res: Response): Promise<void> => {
    const { nom, email, motDePasse } = schemaCreationCompte.parse(req.body);
    res.status(201).json(await this.auth.creerCompte(nom, email, motDePasse));
  };

  connecter = async (req: Request, res: Response): Promise<void> => {
    const { email, motDePasse } = schemaConnexion.parse(req.body);
    res.json(await this.auth.connecter(email, motDePasse));
  };

  moi = async (req: Request, res: Response): Promise<void> => {
    const personne = await this.personnes.trouverParId(personneConnectee(req).id);
    if (!personne) throw new ErreurAuthentification('Compte introuvable : reconnecte-toi.');
    res.json(personne);
  };
}
