import type { Atelier } from '../domain/atelier.js';
import type { AteliersRepository } from './ateliers.repository.js';

/** Stockage en mémoire : utile pour tester les services sans base de données. */
export class AteliersEnMemoire implements AteliersRepository {
  constructor(private readonly ateliers: Atelier[]) {}

  async lister(): Promise<Atelier[]> {
    return [...this.ateliers].sort((a, b) => a.debut.getTime() - b.debut.getTime());
  }

  async trouverParId(id: number): Promise<Atelier | undefined> {
    return this.ateliers.find((atelier) => atelier.id === id);
  }
}

export const ateliersDeDemonstration: Atelier[] = [
  {
    id: 1,
    titre: 'Premiers pas sur un ordinateur',
    description: 'Allumer, utiliser la souris et le clavier, ouvrir un navigateur.',
    debut: new Date('2027-02-03T13:00:00Z'),
    dureeMinutes: 90,
    places: 8,
    lieu: 'Espace numérique',
    placesRestantes: 7,
  },
  {
    id: 2,
    titre: "Atelier d'écriture : raconter son quartier",
    description: 'Écrire un court texte à partir de photos du quartier.',
    debut: new Date('2027-02-06T09:30:00Z'),
    dureeMinutes: 120,
    places: 12,
    lieu: 'Salle Hubertine-Auclert',
    placesRestantes: 12,
  },
];
