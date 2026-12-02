import type pg from 'pg';
import type { Atelier } from '../domain/atelier.js';
import type { AteliersRepository } from './ateliers.repository.js';

/** Une ligne telle que PostgreSQL la renvoie (noms de colonnes en snake_case). */
interface LigneAtelier {
  id: number;
  titre: string;
  description: string;
  debut: Date;
  duree_minutes: number;
  places: number;
  lieu: string;
  places_restantes: number;
}

const SELECT_ATELIER = `
  SELECT a.id, a.titre, a.description, a.debut, a.duree_minutes, a.places, a.lieu,
         a.places - COUNT(i.personne_id) FILTER (WHERE i.statut = 'confirmee')::int AS places_restantes
  FROM ateliers a
  LEFT JOIN inscriptions i ON i.atelier_id = a.id
`;

function versAtelier(ligne: LigneAtelier): Atelier {
  return {
    id: ligne.id,
    titre: ligne.titre,
    description: ligne.description,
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
}
