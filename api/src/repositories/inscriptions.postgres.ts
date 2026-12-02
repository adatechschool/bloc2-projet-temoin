import type pg from 'pg';
import type { Inscription, StatutInscription } from '../domain/inscription.js';
import { traduireErreurPostgres } from './erreurs-postgres.js';
import type {
  InscriptionsRepository,
  InscriptionsVerrouillees,
} from './inscriptions.repository.js';

interface LigneInscription {
  atelier_id: number;
  personne_id: number;
  statut: StatutInscription;
  inscrit_le: Date;
}

const COLONNES = 'atelier_id, personne_id, statut, inscrit_le';

function versInscription(ligne: LigneInscription): Inscription {
  return {
    atelierId: ligne.atelier_id,
    personneId: ligne.personne_id,
    statut: ligne.statut,
    inscritLe: ligne.inscrit_le,
  };
}

export class InscriptionsPostgres implements InscriptionsRepository {
  constructor(private readonly pool: pg.Pool) {}

  async listerPourAtelier(atelierId: number): Promise<Inscription[]> {
    const { rows } = await this.pool.query<LigneInscription>(
      `SELECT ${COLONNES} FROM inscriptions WHERE atelier_id = $1 ORDER BY statut, inscrit_le`,
      [atelierId],
    );
    return rows.map(versInscription);
  }

  async listerPourPersonne(personneId: number): Promise<Inscription[]> {
    const { rows } = await this.pool.query<LigneInscription>(
      `SELECT ${COLONNES} FROM inscriptions WHERE personne_id = $1 ORDER BY inscrit_le`,
      [personneId],
    );
    return rows.map(versInscription);
  }

  async avecAtelierVerrouille<T>(
    atelierId: number,
    travail: (inscriptions: InscriptionsVerrouillees) => Promise<T>,
  ): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      // SELECT … FOR UPDATE verrouille la ligne de l'atelier jusqu'au COMMIT :
      // une deuxième inscription simultanée attend que la première soit terminée.
      await client.query('SELECT id FROM ateliers WHERE id = $1 FOR UPDATE', [atelierId]);
      const resultat = await travail(operations(client, atelierId));
      await client.query('COMMIT');
      return resultat;
    } catch (erreur) {
      await client.query('ROLLBACK');
      traduireErreurPostgres(erreur);
    } finally {
      client.release();
    }
  }
}

function operations(client: pg.PoolClient, atelierId: number): InscriptionsVerrouillees {
  return {
    async trouver(personneId) {
      const { rows } = await client.query<LigneInscription>(
        `SELECT ${COLONNES} FROM inscriptions WHERE atelier_id = $1 AND personne_id = $2`,
        [atelierId, personneId],
      );
      return rows[0] ? versInscription(rows[0]) : undefined;
    },
    async compterConfirmees() {
      const { rows } = await client.query<{ total: number }>(
        `SELECT COUNT(*)::int AS total FROM inscriptions
         WHERE atelier_id = $1 AND statut = 'confirmee'`,
        [atelierId],
      );
      return rows[0]?.total ?? 0;
    },
    async ajouter(personneId, statut) {
      const { rows } = await client.query<LigneInscription>(
        `INSERT INTO inscriptions (atelier_id, personne_id, statut)
         VALUES ($1, $2, $3) RETURNING ${COLONNES}`,
        [atelierId, personneId, statut],
      );
      return versInscription(rows[0]!);
    },
    async retirer(personneId) {
      await client.query('DELETE FROM inscriptions WHERE atelier_id = $1 AND personne_id = $2', [
        atelierId,
        personneId,
      ]);
    },
    async premiereEnAttente() {
      const { rows } = await client.query<LigneInscription>(
        `SELECT ${COLONNES} FROM inscriptions
         WHERE atelier_id = $1 AND statut = 'en_attente'
         ORDER BY inscrit_le LIMIT 1`,
        [atelierId],
      );
      return rows[0] ? versInscription(rows[0]) : undefined;
    },
    async confirmer(personneId) {
      await client.query(
        `UPDATE inscriptions SET statut = 'confirmee'
         WHERE atelier_id = $1 AND personne_id = $2`,
        [atelierId, personneId],
      );
    },
  };
}
