import { estCommence } from '../domain/creneau.js';
import { type Inscription, statutPourNouvelleInscription } from '../domain/inscription.js';
import type { InscriptionsRepository } from '../repositories/inscriptions.repository.js';
import type { AteliersService } from './ateliers.service.js';
import { ErreurConflit, ErreurIntrouvable, ErreurRegleMetier } from './erreurs.js';

export interface ResultatDesinscription {
  /** La personne qui a récupéré la place libérée, s'il y en a une. */
  personnePromue: number | null;
}

export class InscriptionsService {
  constructor(
    private readonly ateliers: AteliersService,
    private readonly repository: InscriptionsRepository,
    private readonly maintenant: () => Date = () => new Date(),
  ) {}

  async lister(atelierId: number): Promise<Inscription[]> {
    await this.ateliers.obtenir(atelierId); // 404 si l'atelier n'existe pas
    return this.repository.listerPourAtelier(atelierId);
  }

  mesInscriptions(personneId: number): Promise<Inscription[]> {
    return this.repository.listerPourPersonne(personneId);
  }

  async inscrire(atelierId: number, personneId: number): Promise<Inscription> {
    const atelier = await this.ateliers.obtenir(atelierId);
    if (estCommence(atelier.debut, this.maintenant())) {
      throw new ErreurRegleMetier('Cet atelier a déjà commencé : les inscriptions sont fermées.');
    }

    return this.repository.avecAtelierVerrouille(atelierId, async (inscriptions) => {
      if (await inscriptions.trouver(personneId)) {
        throw new ErreurConflit('Cette personne est déjà inscrite à cet atelier.');
      }
      const confirmees = await inscriptions.compterConfirmees();
      const statut = statutPourNouvelleInscription(atelier.places, confirmees);
      return inscriptions.ajouter(personneId, statut);
    });
  }

  async desinscrire(atelierId: number, personneId: number): Promise<ResultatDesinscription> {
    await this.ateliers.obtenir(atelierId);

    return this.repository.avecAtelierVerrouille(atelierId, async (inscriptions) => {
      const inscription = await inscriptions.trouver(personneId);
      if (!inscription) {
        throw new ErreurIntrouvable("Cette personne n'est pas inscrite à cet atelier.");
      }
      await inscriptions.retirer(personneId);

      // Règle de gestion n° 6 : une place confirmée libérée revient
      // à la première personne de la liste d'attente.
      if (inscription.statut === 'confirmee') {
        const suivante = await inscriptions.premiereEnAttente();
        if (suivante) {
          await inscriptions.confirmer(suivante.personneId);
          return { personnePromue: suivante.personneId };
        }
      }
      return { personnePromue: null };
    });
  }
}
