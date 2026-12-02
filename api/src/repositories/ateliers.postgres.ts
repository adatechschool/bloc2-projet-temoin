import type pg from 'pg';
import type { Atelier, ModificationAtelier, NouvelAtelier } from '../domain/atelier.js';
import type { AteliersRepository } from './ateliers.repository.js';
import { traduireErreurPostgres } from './erreurs-postgres.js';

/** Une ligne telle que PostgreSQL la renvoie (noms de colonnes en snake_case). */
interface LigneAtelier {
  id: number;
  titre: string;
  description: string;
  description_falc: string | null;
  debut: Date;
  duree_minutes: number;
  places: number;
  lieu: string;
  places_restantes: number;
}

const SELECT_ATELIER = `
  SELECT a.id, a.titre, a.description, a.description_falc, a.debut, a.duree_minutes, a.places, a.lieu,
         a.places - COUNT(i.personne_id) FILTER (WHERE i.statut = 'confirmee')::int AS places_restantes
  FROM ateliers a
  LEFT JOIN inscriptions i ON i.atelier_id = a.id
`;

/** Correspondance entre les champs TypeScript et les colonnes SQL modifiables. */
const COLONNES: Record<keyof ModificationAtelier, string> = {
  titre: 'titre',
  description: 'description',
  descriptionFalc: 'description_falc',
  debut: 'debut',
  dureeMinutes: 'duree_minutes',
  places: 'places',
  lieu: 'lieu',
};

function versAtelier(ligne: LigneAtelier): Atelier {
  return {
    id: ligne.id,
    titre: ligne.titre,
    description: ligne.description,
    descriptionFalc: ligne.description_falc,
    debut: ligne.debut,
    dureeMinutes: ligne.duree_minutes,
    places: ligne.places,
    lieu: ligne.lieu,
    placesRestantes: ligne.places_restantes,
  };
}

export class AteliersPostgres implements AteliersRepository {
  constructor(private readonly pool: pg.Pool) {}

  async lister(): Promise<Atelier[]> {
    const { rows } = await this.pool.query<LigneAtelier>(
      `${SELECT_ATELIER} GROUP BY a.id ORDER BY a.debut`,
    );
    return rows.map(versAtelier);
  }

  async trouverParId(id: number): Promise<Atelier | undefined> {
    // Requête paramétrée : la valeur part séparément du texte SQL.
    // Jamais de concaténation (`... WHERE id = ${id}`) : c'est la porte ouverte à l'injection SQL.
    const { rows } = await this.pool.query<LigneAtelier>(
      `${SELECT_ATELIER} WHERE a.id = $1 GROUP BY a.id`,
      [id],
    );
    const ligne = rows[0];
    return ligne ? versAtelier(ligne) : undefined;
  }

  async creer(atelier: NouvelAtelier): Promise<Atelier> {
    try {
      const { rows } = await this.pool.query<{ id: number }>(
        `INSERT INTO ateliers (titre, description, debut, duree_minutes, places, lieu, cree_par)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [
          atelier.titre,
          atelier.description,
          atelier.debut,
          atelier.dureeMinutes,
          atelier.places,
          atelier.lieu,
          atelier.creePar,
        ],
      );
      return (await this.trouverParId(rows[0]!.id))!;
    } catch (erreur) {
      traduireErreurPostgres(erreur);
    }
  }

  async modifier(id: number, modification: ModificationAtelier): Promise<Atelier | undefined> {
    const champs = Object.entries(modification).filter(([, valeur]) => valeur !== undefined) as [
      keyof ModificationAtelier,
      unknown,
    ][];
    if (champs.length > 0) {
      // Les noms de colonnes viennent de COLONNES (liste fermée), les valeurs restent paramétrées.
      const affectations = champs.map(([champ], i) => `${COLONNES[champ]} = $${i + 2}`);
      await this.pool.query(`UPDATE ateliers SET ${affectations.join(', ')} WHERE id = $1`, [
        id,
        ...champs.map(([, valeur]) => valeur),
      ]);
    }
    return this.trouverParId(id);
  }

  async supprimer(id: number): Promise<boolean> {
    const { rowCount } = await this.pool.query('DELETE FROM ateliers WHERE id = $1', [id]);
    return rowCount === 1;
  }
}
