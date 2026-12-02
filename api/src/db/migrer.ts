import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { creerPool } from './pool.js';

/**
 * Applique, dans l'ordre, les fichiers de db/migrations qui ne l'ont pas encore été.
 * Chaque migration appliquée est notée dans la table schema_migrations.
 */
export async function migrer(
  connectionString: string,
  dossier = 'db/migrations',
): Promise<string[]> {
  const pool = creerPool(connectionString);
  const appliquees: string[] = [];
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      nom TEXT PRIMARY KEY,
      appliquee_le TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
    const dejaFaites = new Set(
      (await pool.query<{ nom: string }>('SELECT nom FROM schema_migrations')).rows.map(
        (r) => r.nom,
      ),
    );
    const fichiers = (await readdir(dossier)).filter((f) => f.endsWith('.sql')).sort();

    for (const fichier of fichiers) {
      if (dejaFaites.has(fichier)) continue;
      const sql = await readFile(path.join(dossier, fichier), 'utf8');
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(sql);
        await client.query('INSERT INTO schema_migrations (nom) VALUES ($1)', [fichier]);
        await client.query('COMMIT');
        appliquees.push(fichier);
      } catch (erreur) {
        await client.query('ROLLBACK');
        throw new Error(`La migration ${fichier} a échoué : ${(erreur as Error).message}`, {
          cause: erreur,
        });
      } finally {
        client.release();
      }
    }
  } finally {
    await pool.end();
  }
  return appliquees;
}

// Lancement en ligne de commande : npm run db:migrer
if (import.meta.url === `file://${process.argv[1]}`) {
  const faites = await migrer(config.databaseUrl);
  console.log(faites.length ? `Migrations appliquées : ${faites.join(', ')}` : 'Base déjà à jour.');
}
