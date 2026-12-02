import { describe, expect, it } from 'vitest';
import { ErreurConflit, ErreurIntrouvable, ErreurRegleMetier } from '../../src/services/erreurs.js';
import { atelierExemple, servicesEnMemoire } from '../aides.js';

describe("InscriptionsService · s'inscrire", () => {
  it("confirme l'inscription tant qu'il reste des places", async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple({ places: 2 }));

    const premiere = await inscriptions.inscrire(atelier.id, 10);
    const deuxieme = await inscriptions.inscrire(atelier.id, 11);

    expect(premiere.statut).toBe('confirmee');
    expect(deuxieme.statut).toBe('confirmee');
  });

  it("met en liste d'attente quand l'atelier est complet", async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple({ places: 1 }));
    await inscriptions.inscrire(atelier.id, 10);

    const enAttente = await inscriptions.inscrire(atelier.id, 11);

    expect(enAttente.statut).toBe('en_attente');
  });

  it('refuse une double inscription', async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple());
    await inscriptions.inscrire(atelier.id, 10);

    await expect(inscriptions.inscrire(atelier.id, 10)).rejects.toThrow(ErreurConflit);
  });

  it('refuse une inscription à un atelier déjà commencé', async () => {
    const { stockage, inscriptions } = servicesEnMemoire(() => new Date('2027-02-13T09:30:00Z'));
    const atelier = stockage.ajouterAtelier(atelierExemple());

    await expect(inscriptions.inscrire(atelier.id, 10)).rejects.toThrow(ErreurRegleMetier);
  });

  it('signale un atelier inexistant', async () => {
    const { inscriptions } = servicesEnMemoire();
    await expect(inscriptions.inscrire(999, 10)).rejects.toThrow(ErreurIntrouvable);
  });
});

describe('InscriptionsService · se désinscrire', () => {
  it("donne la place libérée à la première personne de la liste d'attente", async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple({ places: 1 }));
    await inscriptions.inscrire(atelier.id, 10); // confirmée
    await inscriptions.inscrire(atelier.id, 11); // 1re en attente
    await inscriptions.inscrire(atelier.id, 12); // 2e en attente

    const resultat = await inscriptions.desinscrire(atelier.id, 10);

    expect(resultat.personnePromue).toBe(11);
    const statuts = (await inscriptions.lister(atelier.id)).map((i) => [i.personneId, i.statut]);
    expect(statuts).toEqual([
      [11, 'confirmee'],
      [12, 'en_attente'],
    ]);
  });

  it("ne promeut personne quand c'est une personne en attente qui part", async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple({ places: 1 }));
    await inscriptions.inscrire(atelier.id, 10);
    await inscriptions.inscrire(atelier.id, 11);

    const resultat = await inscriptions.desinscrire(atelier.id, 11);

    expect(resultat.personnePromue).toBeNull();
  });

  it("signale une personne qui n'est pas inscrite", async () => {
    const { stockage, inscriptions } = servicesEnMemoire();
    const atelier = stockage.ajouterAtelier(atelierExemple());
    await expect(inscriptions.desinscrire(atelier.id, 10)).rejects.toThrow(ErreurIntrouvable);
  });
});
