import { creerApp } from '../src/app.js';
import {
  AteliersEnMemoire,
  InscriptionsEnMemoire,
  PersonnesEnMemoire,
  StockageEnMemoire,
} from '../src/repositories/ateliers.memoire.js';
import { AteliersService } from '../src/services/ateliers.service.js';
import { InscriptionsService } from '../src/services/inscriptions.service.js';

export const SECRET_TEST = 'secret-de-test-secret-de-test-secret-de-test';
export const AVANT_LES_ATELIERS = new Date('2027-01-15T10:00:00Z');

/** Un atelier valide, qu'on peut modifier champ par champ dans chaque test. */
export function atelierExemple(
  surcharge: Partial<Parameters<StockageEnMemoire['ajouterAtelier']>[0]> = {},
) {
  return {
    titre: 'Réparer son vélo',
    description: 'Changer une chambre à air.',
    debut: new Date('2027-02-13T09:00:00Z'),
    dureeMinutes: 120,
    places: 2,
    lieu: 'Parvis',
    ...surcharge,
  };
}

/** Services branchés sur un stockage en mémoire neuf. */
export function servicesEnMemoire(maintenant = () => AVANT_LES_ATELIERS) {
  const stockage = new StockageEnMemoire();
  const ateliers = new AteliersService(new AteliersEnMemoire(stockage));
  const inscriptions = new InscriptionsService(
    ateliers,
    new InscriptionsEnMemoire(stockage),
    maintenant,
  );
  return { stockage, ateliers, inscriptions };
}

export function appEnMemoire() {
  const stockage = new StockageEnMemoire();
  const personnes = new PersonnesEnMemoire();
  const app = creerApp({
    ateliers: new AteliersEnMemoire(stockage),
    inscriptions: new InscriptionsEnMemoire(stockage),
    personnes,
    secretJwt: SECRET_TEST,
    maintenant: () => AVANT_LES_ATELIERS,
  });
  return { app, stockage, personnes };
}
