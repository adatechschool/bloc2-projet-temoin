import { describe, expect, it } from 'vitest';
import { ErreurIntrouvable, ErreurRegleMetier } from '../../src/services/erreurs.js';
import { atelierExemple, servicesEnMemoire } from '../aides.js';

describe('AteliersService · modifier', () => {
  it('refuse de passer sous le nombre de places déjà confirmées', async () => {
    const { stockage, ateliers, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple({ places: 3 }));
    await inscriptions.inscrire(atelier.id, 10);
    await inscriptions.inscrire(atelier.id, 11);

    await expect(ateliers.modifier(atelier.id, { places: 1 })).rejects.toThrow(ErreurRegleMetier);
    await expect(ateliers.modifier(atelier.id, { places: 2 })).resolves.toMatchObject({
      places: 2,
      placesRestantes: 0,
    });
  });

  it('signale un atelier inexistant', async () => {
    const { ateliers } = servicesEnMemoire();
    await expect(ateliers.modifier(999, { titre: 'Nouveau' })).rejects.toThrow(ErreurIntrouvable);
  });
});
