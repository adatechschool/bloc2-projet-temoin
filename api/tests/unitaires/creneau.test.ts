import { describe, expect, it } from 'vitest';
import { calculerFin, estCommence, formaterCreneau } from '../../src/domain/creneau.js';

describe('calculerFin', () => {
  it('ajoute la durée en minutes au début', () => {
    const debut = new Date('2027-02-03T13:00:00Z');
    expect(calculerFin(debut, 90).toISOString()).toBe('2027-02-03T14:30:00.000Z');
  });

  it('refuse une durée nulle ou négative', () => {
    const debut = new Date('2027-02-03T13:00:00Z');
    expect(() => calculerFin(debut, 0)).toThrow(RangeError);
    expect(() => calculerFin(debut, -30)).toThrow(RangeError);
  });
});

describe('estCommence', () => {
  it("renvoie vrai quand l'atelier a déjà débuté", () => {
    const debut = new Date('2027-02-03T13:00:00Z');
    expect(estCommence(debut, new Date('2027-02-03T13:05:00Z'))).toBe(true);
    expect(estCommence(debut, new Date('2027-02-03T12:55:00Z'))).toBe(false);
  });
});

describe('formaterCreneau', () => {
  it("affiche le jour et l'horaire à l'heure de Paris", () => {
    const debut = new Date('2027-02-03T13:00:00Z'); // 14 h à Paris en hiver
    expect(formaterCreneau(debut, 90)).toBe('mercredi 3 février 2027, 14 h 00 – 15 h 30');
  });
});
