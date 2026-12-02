import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { appEnMemoire, atelierExemple } from '../aides.js';
import { ModeleSimule } from '../modele-simule.js';

const proposition = { descriptionFalc: 'Vous réparez votre vélo.', motsDifficiles: [] };

describe('POST /ateliers/:id/falc', () => {
  it('propose une version FALC sans rien enregistrer', async () => {
    const { app, stockage, enteteBibliothecaire } = appEnMemoire(
      new ModeleSimule([JSON.stringify(proposition)]),
    );
    stockage.ajouterAtelier(atelierExemple());
    const entete = await enteteBibliothecaire();

    const reponse = await request(app).post('/ateliers/1/falc').set('Authorization', entete);

    expect(reponse.status).toBe(200);
    expect(reponse.body).toEqual(proposition);
    expect((await request(app).get('/ateliers/1')).body.descriptionFalc).toBeNull();
  });

  it('publie la version relue avec PATCH', async () => {
    const { app, stockage, enteteBibliothecaire } = appEnMemoire();
    stockage.ajouterAtelier(atelierExemple());
    const entete = await enteteBibliothecaire();

    await request(app)
      .patch('/ateliers/1')
      .set('Authorization', entete)
      .send({ descriptionFalc: 'Version relue.' });

    expect((await request(app).get('/ateliers/1')).body.descriptionFalc).toBe('Version relue.');
  });

  it('répond 502 quand le modèle renvoie une réponse inutilisable', async () => {
    const { app, stockage, enteteBibliothecaire } = appEnMemoire(new ModeleSimule(['?', '?']));
    stockage.ajouterAtelier(atelierExemple());

    const reponse = await request(app)
      .post('/ateliers/1/falc')
      .set('Authorization', await enteteBibliothecaire());

    expect(reponse.status).toBe(502);
  });

  it("répond 422 quand aucun modèle n'est configuré", async () => {
    const { app, stockage, enteteBibliothecaire } = appEnMemoire();
    stockage.ajouterAtelier(atelierExemple());

    const reponse = await request(app)
      .post('/ateliers/1/falc')
      .set('Authorization', await enteteBibliothecaire());

    expect(reponse.status).toBe(422);
  });
});
