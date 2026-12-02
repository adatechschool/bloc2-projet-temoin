import { describe, expect, it } from 'vitest';
import { statutPourNouvelleInscription } from '../../src/domain/inscription.js';

describe('statutPourNouvelleInscription', () => {
  it("confirme tant qu'il reste une place", () => {
    expect(statutPourNouvelleInscription(3, 0)).toBe('confirmee');
    expect(statutPourNouvelleInscription(3, 2)).toBe('confirmee');
  });

  it("met en liste d'attente quand l'atelier est complet", () => {
    expect(statutPourNouvelleInscription(3, 3)).toBe('en_attente');
  });
});
