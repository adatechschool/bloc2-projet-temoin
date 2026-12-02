import pg from 'pg';

/** Un pool réutilise quelques connexions au lieu d'en ouvrir une par requête. */
export function creerPool(connectionString: string): pg.Pool {
  return new pg.Pool({ connectionString });
}
