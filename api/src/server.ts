import { creerApp } from './app.js';
import { config } from './config.js';
import { creerPool } from './db/pool.js';
import { ModeleCompatibleOpenAI } from './ia/modele-compatible-openai.js';
import { AteliersPostgres } from './repositories/ateliers.postgres.js';
import { InscriptionsPostgres } from './repositories/inscriptions.postgres.js';
import { PersonnesPostgres } from './repositories/personnes.postgres.js';

const pool = creerPool(config.databaseUrl);
const app = creerApp({
  ateliers: new AteliersPostgres(pool),
  inscriptions: new InscriptionsPostgres(pool),
  personnes: new PersonnesPostgres(pool),
  secretJwt: config.secretJwt,
  modele: config.ia && new ModeleCompatibleOpenAI(config.ia),
  originesAutorisees: config.originesAutorisees,
});

app.listen(config.port, () => {
  console.log(`API des ateliers sur http://localhost:${config.port}`);
});
