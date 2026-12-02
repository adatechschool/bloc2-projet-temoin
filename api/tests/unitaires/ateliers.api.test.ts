import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { appEnMemoire, atelierExemple } from '../aides.js';

let app: ReturnType<typeof appEnMemoire>['app'];

beforeEach(() => {
  const contexte = appEnMemoire();
  contexte.stockage.ajouterAtelier(atelierExemple({ places: 8 }));
  app = contexte.app;
});

describe('GET /ateliers/:id', () => {
  it('renvoie un atelier existant avec ses places restantes', async () => {
    const reponse = await request(app).get('/ateliers/1');
    expect(reponse.status).toBe(200);
    expect(reponse.body.placesRestantes).toBe(8);
  });

  it('renvoie 404 pour un atelier inconnu', async () => {
    expect((await request(app).get('/ateliers/999')).status).toBe(404);
  });

  it('renvoie 400 pour un identifiant invalide', async () => {
    expect((await request(app).get('/ateliers/abc')).status).toBe(400);
  });
});

describe('Contrôle des accès', () => {
  it('refuse une personne non connectée', async () => {
    expect((await request(app).post('/ateliers').send({})).status).toBe(401);
  });

  it('refuse un jeton invalide', async () => {
    const reponse = await request(app).get('/moi').set('Authorization', 'Bearer pas-un-jeton');
    expect(reponse.status).toBe(401);
  });

  it("refuse la création d'atelier à une personne du public", async () => {
    const { body } = await request(app)
      .post('/auth/compte')
      .send({ nom: 'Inès', email: 'ines@exemple.example', motDePasse: 'mot-de-passe-long' });

    const reponse = await request(app)
      .post('/ateliers')
      .set('Authorization', `Bearer ${body.jeton}`)
      .send({});

    expect(reponse.status).toBe(403);
  });
});
