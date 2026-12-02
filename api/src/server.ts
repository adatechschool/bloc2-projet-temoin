import { creerApp } from './app.js';
import { config } from './config.js';
import { creerPool } from './db/pool.js';
import { AteliersPostgres } from './repositories/ateliers.postgres.js';
import { InscriptionsPostgres } from './repositories/inscriptions.postgres.js';

const pool = creerPool(config.databaseUrl);
const app = creerApp({
  ateliers: new AteliersPostgres(pool),
  inscriptions: new InscriptionsPostgres(pool),
});

app.listen(config.port, () => {
  console.log(`API des ateliers sur http://localhost:${config.port}`);
});
