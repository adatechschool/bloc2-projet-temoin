import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { creerApp } from '../../src/app.js';
import {
  AteliersEnMemoire,
  InscriptionsEnMemoire,
  PersonnesEnMemoire,
  StockageEnMemoire,
} from '../../src/repositories/ateliers.memoire.js';
import { Metriques } from '../../src/supervision/metriques.js';
import { SECRET_TEST } from '../aides.js';
import { ModeleSimule } from '../modele-simule.js';

function app(jetonMetriques?: string) {
  const stockage = new StockageEnMemoire();
  const metriques = new Metriques();
  return {
    metriques,
    app: creerApp({
      ateliers: new AteliersEnMemoire(stockage),
      inscriptions: new InscriptionsEnMemoire(stockage),
      personnes: new PersonnesEnMemoire(),
      secretJwt: SECRET_TEST,
      metriques,
      jetonMetriques,
    }),
  };
}

describe('/metriques', () => {
  it('compte les requêtes par modèle de route, pas par URL réelle', async () => {
    const { app: api } = app();
    await request(api).get('/ateliers/41');
    await request(api).get('/ateliers/42');

    const texte = (await request(api).get('/metriques')).text;

    expect(texte).toContain(
      'http_requetes_total{methode="GET",route="/ateliers/:id",code="404"} 2',
    );
    expect(texte).not.toContain('/ateliers/42');
  });

  it('exige le jeton de supervision quand il est configuré', async () => {
    const { app: api } = app('jeton-supervision');
    expect((await request(api).get('/metriques')).status).toBe(401);
    const reponse = await request(api)
      .get('/metriques')
      .set('Authorization', 'Bearer jeton-supervision');
    expect(reponse.status).toBe(200);
  });
});

describe('Supervision du modèle de langage', () => {
  it('compte les appels réussis et en erreur', async () => {
    const metriques = new Metriques();
    const modele = metriques.mesurerModele(new ModeleSimule(['{}']));

    await modele.completer([]);
    await expect(modele.completer([])).rejects.toThrow();

    const texte = await metriques.registre.metrics();
    expect(texte).toContain('ia_appels_total{resultat="succes"} 1');
    expect(texte).toContain('ia_appels_total{resultat="erreur"} 1');
  });

  it('additionne les jetons consommés', async () => {
    const metriques = new Metriques();
    metriques.compterJetons({ entree: 300, sortie: 120 });
    metriques.compterJetons({ entree: 250, sortie: 100 });

    const texte = await metriques.registre.metrics();
    expect(texte).toContain('ia_jetons_total{sens="entree"} 550');
    expect(texte).toContain('ia_jetons_total{sens="sortie"} 220');
  });
});
