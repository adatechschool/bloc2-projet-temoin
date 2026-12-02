import { readFile } from 'node:fs/promises';
import { config } from '../config.js';
import { creerPool } from './pool.js';

// Charge les données de démonstration : npm run db:demo
const pool = creerPool(config.databaseUrl);
await pool.query(await readFile('db/donnees-demo.sql', 'utf8'));
await pool.end();
console.log('Données de démonstration chargées.');
