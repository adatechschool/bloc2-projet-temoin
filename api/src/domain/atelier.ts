/** Un atelier proposé par la médiathèque. */
export interface Atelier {
  id: number;
  titre: string;
  description: string;
  debut: Date;
  dureeMinutes: number;
  places: number;
  lieu: string;
  /** Places encore libres : places moins inscriptions confirmées. */
  placesRestantes: number;
}

/** Ce qu'il faut fournir pour créer un atelier. */
export interface NouvelAtelier {
  titre: string;
  description: string;
  debut: Date;
  dureeMinutes: number;
  places: number;
  lieu: string;
  creePar: number;
}

export type ModificationAtelier = Partial<Omit<NouvelAtelier, 'creePar'>>;
