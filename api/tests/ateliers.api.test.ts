import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { creerApp } from '../src/app.js';
import {
  AteliersEnMemoire,
  ateliersDeDemonstration,
} from '../src/repositories/ateliers.memoire.js';

const app = creerApp(new AteliersEnMemoire(ateliersDeDemonstration));

describe('GET /ateliers', () => {
  it('liste les ateliers du plus proche au plus lointain', async () => {
    const reponse = await request(app).get('/ateliers');
    expect(reponse.status).toBe(200);
    expect(reponse.body.map((a: { id: number }) => a.id)).toEqual([1, 2]);
  });
});

describe('GET /ateliers/:id', () => {
  it('renvoie un atelier existant', async () => {
    const reponse = await request(app).get('/ateliers/2');
    expect(reponse.status).toBe(200);
    expect(reponse.body.titre).toBe("Atelier d'écriture : raconter son quartier");
  });

  it('renvoie 404 pour un atelier inconnu', async () => {
    const reponse = await request(app).get('/ateliers/999');
    expect(reponse.status).toBe(404);
  });

  it('renvoie 400 pour un identifiant invalide', async () => {
    const reponse = await request(app).get('/ateliers/abc');
    expect(reponse.status).toBe(400);
  });
});
