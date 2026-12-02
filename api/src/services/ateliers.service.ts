import type { Atelier, ModificationAtelier, NouvelAtelier } from '../domain/atelier.js';
import { type PropositionFalc, proposerFalc } from '../ia/falc.js';
import type { ModeleLangage } from '../ia/modele.js';
import type { AteliersRepository } from '../repositories/ateliers.repository.js';
import { ErreurIntrouvable, ErreurRegleMetier } from './erreurs.js';

/**
 * Couche métier : les règles de la médiathèque.
 * Elle ne connaît ni Express (pas de req, pas de res) ni SQL.
 */
export class AteliersService {
  constructor(
    private readonly repository: AteliersRepository,
    private readonly modele?: ModeleLangage,
  ) {}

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

  creer(atelier: NouvelAtelier): Promise<Atelier> {
    return this.repository.creer(atelier);
  }

  async modifier(id: number, modification: ModificationAtelier): Promise<Atelier> {
    const actuel = await this.obtenir(id);
    const confirmees = actuel.places - actuel.placesRestantes;
    if (modification.places !== undefined && modification.places < confirmees) {
      throw new ErreurRegleMetier(
        `Impossible de passer à ${modification.places} places : ${confirmees} inscriptions sont déjà confirmées.`,
      );
    }
    const modifie = await this.repository.modifier(id, modification);
    if (!modifie) throw new ErreurIntrouvable(`Aucun atelier avec l'identifiant ${id}.`);
    return modifie;
  }

  /**
   * Demande au modèle une version FALC de la description.
   * Rien n'est enregistré : la bibliothécaire relit, corrige, puis publie avec `modifier`.
   */
  async proposerFalc(id: number): Promise<PropositionFalc> {
    if (!this.modele) {
      throw new ErreurRegleMetier(
        "Aucun modèle de langage n'est configuré (voir IA_URL dans .env).",
      );
    }
    const atelier = await this.obtenir(id);
    return proposerFalc(this.modele, atelier.titre, atelier.description);
  }

  async supprimer(id: number): Promise<void> {
    if (!(await this.repository.supprimer(id))) {
      throw new ErreurIntrouvable(`Aucun atelier avec l'identifiant ${id}.`);
    }
  }
}
