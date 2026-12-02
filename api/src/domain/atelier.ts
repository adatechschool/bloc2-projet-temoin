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
