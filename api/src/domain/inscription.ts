export type StatutInscription = 'confirmee' | 'en_attente';

export interface Inscription {
  atelierId: number;
  personneId: number;
  statut: StatutInscription;
  inscritLe: Date;
}

/**
 * Règle de gestion n° 5 : une nouvelle inscription est confirmée s'il reste une place,
 * sinon elle part en liste d'attente.
 */
export function statutPourNouvelleInscription(
  places: number,
  confirmees: number,
): StatutInscription {
  return confirmees < places ? 'confirmee' : 'en_attente';
}
