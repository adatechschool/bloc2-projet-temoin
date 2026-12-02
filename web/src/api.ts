import type { Atelier, ErreursChamps, Inscription, PropositionFalc, Session } from './types';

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

/**
 * Adresse de l'API. En local et avec Docker, « /api » (même origine, via un proxy).
 * Quand le front est hébergé à part, on la fixe au moment de la construction :
 * VITE_API_URL=https://ateliers-api.onrender.com npm run build -w web
 */
const URL_API = import.meta.env.VITE_API_URL ?? '/api';

let jeton: string | null = null;

/** Appelé par la session : chaque requête porte ensuite le jeton de connexion. */
export function definirJeton(nouveau: string | null): void {
  jeton = nouveau;
}

async function requete<T>(chemin: string, options: RequestInit = {}): Promise<T> {
  let reponse: Response;
  try {
    reponse = await fetch(`${URL_API}${chemin}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}),
        ...options.headers,
      },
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
  modifierAtelier: (id: number, modification: Partial<Atelier>) =>
    requete<Atelier>(`/ateliers/${id}`, { method: 'PATCH', body: JSON.stringify(modification) }),
  proposerFalc: (id: number) =>
    requete<PropositionFalc>(`/ateliers/${id}/falc`, { method: 'POST' }),
  mesInscriptions: () => requete<Inscription[]>('/moi/inscriptions'),
  inscrire: (atelierId: number) =>
    requete<Inscription>(`/ateliers/${atelierId}/inscriptions`, { method: 'POST' }),
  desinscrire: (atelierId: number) =>
    requete<{ personnePromue: number | null }>(`/ateliers/${atelierId}/inscriptions/moi`, {
      method: 'DELETE',
    }),
  connecter: (email: string, motDePasse: string) =>
    requete<Session>('/auth/connexion', {
      method: 'POST',
      body: JSON.stringify({ email, motDePasse }),
    }),
  creerCompte: (nom: string, email: string, motDePasse: string) =>
    requete<Session>('/auth/compte', {
      method: 'POST',
      body: JSON.stringify({ nom, email, motDePasse }),
    }),
};
