/** Les données telles que l'API les renvoie (les dates arrivent en texte ISO). */
export interface Atelier {
  id: number;
  titre: string;
  description: string;
  descriptionFalc: string | null;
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

export interface Personne {
  id: number;
  nom: string;
  email: string;
  role: 'public' | 'bibliothecaire';
}

export interface Session {
  jeton: string;
  personne: Personne;
}

export interface PropositionFalc {
  descriptionFalc: string;
  motsDifficiles: string[];
}
