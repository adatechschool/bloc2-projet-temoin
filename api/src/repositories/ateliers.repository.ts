import type { Atelier, ModificationAtelier, NouvelAtelier } from '../domain/atelier.js';

/**
 * Couche d'accès aux données : le contrat.
 * Le service ne connaît que cette interface, pas la façon dont les données sont stockées.
 */
export interface AteliersRepository {
  lister(): Promise<Atelier[]>;
  trouverParId(id: number): Promise<Atelier | undefined>;
  creer(atelier: NouvelAtelier): Promise<Atelier>;
  modifier(id: number, modification: ModificationAtelier): Promise<Atelier | undefined>;
  supprimer(id: number): Promise<boolean>;
}
