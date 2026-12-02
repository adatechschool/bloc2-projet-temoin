import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { creerApp } from '../src/app.js';
import {
  AteliersEnMemoire,
  InscriptionsEnMemoire,
  PersonnesEnMemoire,
  StockageEnMemoire,
} from '../src/repositories/ateliers.memoire.js';

let app: ReturnType<typeof creerApp>;

beforeEach(() => {
  const stockage = new StockageEnMemoire();
  stockage.ajouterAtelier({
    titre: 'Premiers pas sur un ordinateur',
    description: 'Allumer, utiliser la souris et le clavier.',
    debut: new Date('2027-02-03T13:00:00Z'),
    dureeMinutes: 90,
    places: 8,
    lieu: 'Espace numérique',
  });
  app = creerApp({
    ateliers: new AteliersEnMemoire(stockage),
    inscriptions: new InscriptionsEnMemoire(stockage),
    personnes: new PersonnesEnMemoire(),
    secretJwt: 'secret-de-test-secret-de-test-secret-de-test',
  });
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

describe('POST /ateliers', () => {
  it('refuse une personne non connectée', async () => {
    const reponse = await request(app).post('/ateliers').send({ places: 3 });
    expect(reponse.status).toBe(401);
  });
});
