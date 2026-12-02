import type { Atelier, ErreursChamps, Inscription } from './types';

/** Erreur renvoyée par l'API, avec le code HTTP et, si besoin, les erreurs par champ. */
export class ErreurApi extends Error {
  constructor(
    message: string,
    readonly statut: number,
    readonly champs: ErreursChamps = {},
  ) {
    super(message);
  }
}

async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch(`/api${chemin}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new ErreurApi('Le serveur ne répond pas. Vérifie ta connexion et réessaie.', 0);
  }
  if (reponse.status === 204) return undefined as T;
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw new ErreurApi(
      corps.erreur ?? 'Une erreur est survenue.',
      reponse.status,
      corps.details?.fieldErrors,
    );
  }
  return corps as T;
}

export const api = {
  listerAteliers: () => requete<Atelier[]>('/ateliers'),
  obtenirAtelier: (id: number) => requete<Atelier>(`/ateliers/${id}`),
  creerAtelier: (atelier: Record<string, unknown>) =>
    requete<Atelier>('/ateliers', { method: 'POST', body: JSON.stringify(atelier) }),
  listerInscriptions: (atelierId: number) =>
    requete<Inscription[]>(`/ateliers/${atelierId}/inscriptions`),
  inscrire: (atelierId: number, personneId: number) =>
    requete<Inscription>(`/ateliers/${atelierId}/inscriptions`, {
      method: 'POST',
      body: JSON.stringify({ personneId }),
    }),
  desinscrire: (atelierId: number, personneId: number) =>
    requete<{ personnePromue: number | null }>(
      `/ateliers/${atelierId}/inscriptions/${personneId}`,
      { method: 'DELETE' },
    ),
};
