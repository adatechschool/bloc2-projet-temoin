import type { Atelier } from '../domain/atelier.js';
import type { AteliersRepository } from '../repositories/ateliers.repository.js';
import { ErreurIntrouvable } from './erreurs.js';

/**
 * Couche métier : les règles de la médiathèque.
 * Elle ne connaît ni Express (pas de req, pas de res) ni SQL.
 */
export class AteliersService {
  constructor(private readonly repository: AteliersRepository) {}

  lister(): Promise<Atelier[]> {
    return this.repository.lister();
  }

  async obtenir(id: number): Promise<Atelier> {
    const atelier = await this.repository.trouverParId(id);
    if (!atelier) {
      throw new ErreurIntrouvable(`Aucun atelier avec l'identifiant ${id}.`);
    }
    return atelier;
  }
}
