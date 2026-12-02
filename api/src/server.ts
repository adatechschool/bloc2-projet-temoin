import { creerApp } from './app.js';
import { config } from './config.js';
import { creerPool } from './db/pool.js';
import { AteliersPostgres } from './repositories/ateliers.postgres.js';

const pool = creerPool(config.databaseUrl);
const app = creerApp(new AteliersPostgres(pool));

app.listen(config.port, () => {
  console.log(`API des ateliers sur http://localhost:${config.port}`);
});
