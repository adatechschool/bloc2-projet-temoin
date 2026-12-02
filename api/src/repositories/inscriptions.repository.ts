import type { Inscription, StatutInscription } from '../domain/inscription.js';

/**
 * Opérations disponibles pendant qu'on « tient » un atelier.
 * Tant que le travail n'est pas fini, personne d'autre ne peut modifier
 * les inscriptions de cet atelier : deux personnes ne peuvent pas prendre la dernière place.
 */
export interface InscriptionsVerrouillees {
  trouver(personneId: number): Promise<Inscription | undefined>;
  compterConfirmees(): Promise<number>;
  ajouter(personneId: number, statut: StatutInscription): Promise<Inscription>;
  retirer(personneId: number): Promise<void>;
  premiereEnAttente(): Promise<Inscription | undefined>;
  confirmer(personneId: number): Promise<void>;
}

export interface InscriptionsRepository {
  listerPourAtelier(atelierId: number): Promise<Inscription[]>;
  listerPourPersonne(personneId: number): Promise<Inscription[]>;
  /** Exécute `travail` en verrouillant l'atelier, dans une transaction. */
  avecAtelierVerrouille<T>(
    atelierId: number,
    travail: (inscriptions: InscriptionsVerrouillees) => Promise<T>,
  ): Promise<T>;
}
