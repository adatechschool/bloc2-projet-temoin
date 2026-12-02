export type Role = 'public' | 'bibliothecaire';

export interface Personne {
  id: number;
  nom: string;
  email: string;
  role: Role;
}

/** Ce qu'on garde de la personne connectée pendant une requête (lu dans le jeton). */
export interface PersonneConnectee {
  id: number;
  role: Role;
}
