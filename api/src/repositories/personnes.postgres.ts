import type pg from 'pg';
import type { Personne, Role } from '../domain/personne.js';
import { traduireErreurPostgres } from './erreurs-postgres.js';
import type { PersonneAvecEmpreinte, PersonnesRepository } from './personnes.repository.js';

interface LignePersonne {
  id: number;
  nom: string;
  email: string;
  role: Role;
  mot_de_passe_hash: string | null;
}

export class PersonnesPostgres implements PersonnesRepository {
  constructor(private readonly pool: pg.Pool) {}

  async trouverParEmail(email: string): Promise<PersonneAvecEmpreinte | undefined> {
    const { rows } = await this.pool.query<LignePersonne>(
      'SELECT id, nom, email, role, mot_de_passe_hash FROM personnes WHERE lower(email) = lower($1)',
      [email],
    );
    const l = rows[0];
    return (
      l && {
        id: l.id,
        nom: l.nom,
        email: l.email,
        role: l.role,
        motDePasseHash: l.mot_de_passe_hash,
      }
    );
  }

  async trouverParId(id: number): Promise<Personne | undefined> {
    const { rows } = await this.pool.query<Personne>(
      'SELECT id, nom, email, role FROM personnes WHERE id = $1',
      [id],
    );
    return rows[0];
  }

  async creer(p: { nom: string; email: string; role: Role; motDePasseHash: string }) {
    try {
      const { rows } = await this.pool.query<Personne>(
        `INSERT INTO personnes (nom, email, role, mot_de_passe_hash)
         VALUES ($1, $2, $3, $4) RETURNING id, nom, email, role`,
        [p.nom, p.email, p.role, p.motDePasseHash],
      );
      return rows[0]!;
    } catch (erreur) {
      traduireErreurPostgres(erreur);
    }
  }
}
