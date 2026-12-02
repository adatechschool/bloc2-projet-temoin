import type { Atelier } from '../domain/atelier.js';

/**
 * Couche d'accès aux données : le contrat.
 * Le service ne connaît que cette interface, pas la façon dont les données sont stockées.
 * On peut donc remplacer le stockage en mémoire par PostgreSQL sans toucher au service.
 */
export interface AteliersRepository {
  lister(): Promise<Atelier[]>;
  trouverParId(id: number): Promise<Atelier | undefined>;
}
