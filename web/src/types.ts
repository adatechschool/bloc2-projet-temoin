/** Les données telles que l'API les renvoie (les dates arrivent en texte ISO). */
export interface Atelier {
  id: number;
  titre: string;
  description: string;
  debut: string;
  dureeMinutes: number;
  places: number;
  lieu: string;
  placesRestantes: number;
}

export interface Inscription {
  atelierId: number;
  personneId: number;
  statut: 'confirmee' | 'en_attente';
  inscritLe: string;
}

export interface ErreursChamps {
  [champ: string]: string[] | undefined;
}
