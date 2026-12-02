import bcrypt from 'bcryptjs';
import { existsSync } from 'node:fs';
import type pg from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { creerApp } from '../../src/app.js';
import { migrer } from '../../src/db/migrer.js';
import { creerPool } from '../../src/db/pool.js';
import { AteliersPostgres } from '../../src/repositories/ateliers.postgres.js';
import { InscriptionsPostgres } from '../../src/repositories/inscriptions.postgres.js';
import { PersonnesPostgres } from '../../src/repositories/personnes.postgres.js';
import { AVANT_LES_ATELIERS, SECRET_TEST } from '../aides.js';

if (existsSync('.env')) process.loadEnvFile('.env');
const URL_TEST = process.env.DATABASE_URL_TEST;
const MOT_DE_PASSE = 'mot-de-passe-de-test';

/**
 * Tests d'intégration : l'API complète, branchée sur une vraie base PostgreSQL de test.
 * Ils vérifient ce que les tests unitaires ne voient pas : SQL, contraintes, transactions.
 * Sans DATABASE_URL_TEST, ils sont ignorés (et signalés comme tels).
 */
describe.skipIf(!URL_TEST)('API branchée sur PostgreSQL', () => {
  let pool: pg.Pool;
  let app: ReturnType<typeof creerApp>;

  beforeAll(async () => {
    pool = creerPool(URL_TEST!);
    await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    await migrer(URL_TEST!);
    app = creerApp({
      ateliers: new AteliersPostgres(pool),
      inscriptions: new InscriptionsPostgres(pool),
      personnes: new PersonnesPostgres(pool),
      secretJwt: SECRET_TEST,
      maintenant: () => AVANT_LES_ATELIERS,
      essaisConnexion: 1000, // les tests se connectent souvent : on relève la limite
    });
  });

  afterAll(async () => {
    await pool?.end();
  });

  beforeEach(async () => {
    await pool.query('TRUNCATE personnes, ateliers, inscriptions RESTART IDENTITY CASCADE');
    const empreinte = await bcrypt.hash(MOT_DE_PASSE, 4); // coût faible : tests plus rapides
    await pool.query(
      `INSERT INTO personnes (nom, email, role, mot_de_passe_hash) VALUES
       ('Nadia', 'nadia@test.example', 'bibliothecaire', $1),
       ('Louis', 'louis@test.example', 'public', $1),
       ('Awa', 'awa@test.example', 'public', $1)`,
      [empreinte],
    );
  });

  async function jeton(email: string): Promise<string> {
    const reponse = await request(app)
      .post('/auth/connexion')
      .send({ email, motDePasse: MOT_DE_PASSE });
    return `Bearer ${reponse.body.jeton}`;
  }

  async function creerAtelier(places: number): Promise<number> {
    const reponse = await request(app)
      .post('/ateliers')
      .set('Authorization', await jeton('nadia@test.example'))
      .send({
        titre: 'Réparer son vélo',
        description: 'Changer une chambre à air.',
        debut: '2027-02-13T10:00:00+01:00',
        dureeMinutes: 120,
        places,
        lieu: 'Parvis',
      });
    expect(reponse.status).toBe(201);
    return reponse.body.id;
  }

  it("gère la liste d'attente de bout en bout", async () => {
    const id = await creerAtelier(1);
    const louis = await jeton('louis@test.example');
    const awa = await jeton('awa@test.example');

    const inscriptionLouis = await request(app)
      .post(`/ateliers/${id}/inscriptions`)
      .set('Authorization', louis);
    const inscriptionAwa = await request(app)
      .post(`/ateliers/${id}/inscriptions`)
      .set('Authorization', awa);
    expect(inscriptionLouis.body.statut).toBe('confirmee');
    expect(inscriptionAwa.body.statut).toBe('en_attente');

    const depart = await request(app)
      .delete(`/ateliers/${id}/inscriptions/moi`)
      .set('Authorization', louis);
    expect(depart.body).toEqual({ personnePromue: 3 });

    const atelier = await request(app).get(`/ateliers/${id}`);
    expect(atelier.body.placesRestantes).toBe(0);
    const mesInscriptions = await request(app).get('/moi/inscriptions').set('Authorization', awa);
    expect(mesInscriptions.body[0].statut).toBe('confirmee');
  });

  it('ne donne jamais la dernière place à deux personnes en même temps', async () => {
    const id = await creerAtelier(1);
    const empreinte = await bcrypt.hash(MOT_DE_PASSE, 4);
    for (let i = 0; i < 8; i++) {
      await pool.query(
        `INSERT INTO personnes (nom, email, mot_de_passe_hash) VALUES ($1, $2, $3)`,
        [`Personne ${i}`, `p${i}@test.example`, empreinte],
      );
    }
    const jetons = await Promise.all(
      Array.from({ length: 8 }, (_, i) => jeton(`p${i}@test.example`)),
    );

    // Huit inscriptions lancées au même moment.
    await Promise.all(
      jetons.map((j) => request(app).post(`/ateliers/${id}/inscriptions`).set('Authorization', j)),
    );

    const { rows } = await pool.query<{ statut: string; total: number }>(
      `SELECT statut, COUNT(*)::int AS total FROM inscriptions WHERE atelier_id = $1 GROUP BY statut`,
      [id],
    );
    expect(Object.fromEntries(rows.map((r) => [r.statut, r.total]))).toEqual({
      confirmee: 1,
      en_attente: 7,
    });
  });

  it("supprime les inscriptions avec l'atelier (ON DELETE CASCADE)", async () => {
    const id = await creerAtelier(2);
    await request(app)
      .post(`/ateliers/${id}/inscriptions`)
      .set('Authorization', await jeton('louis@test.example'));

    const suppression = await request(app)
      .delete(`/ateliers/${id}`)
      .set('Authorization', await jeton('nadia@test.example'));

    expect(suppression.status).toBe(204);
    const { rows } = await pool.query('SELECT * FROM inscriptions');
    expect(rows).toHaveLength(0);
  });

  it('refuse une adresse déjà utilisée, sans tenir compte des majuscules', async () => {
    const reponse = await request(app)
      .post('/auth/compte')
      .send({ nom: 'Louis bis', email: 'LOUIS@test.example', motDePasse: 'mot-de-passe-long' });
    expect(reponse.status).toBe(409);
  });
});
