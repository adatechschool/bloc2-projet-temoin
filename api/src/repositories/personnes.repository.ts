import type { Personne, Role } from '../domain/personne.js';

export interface PersonneAvecEmpreinte extends Personne {
  motDePasseHash: string | null;
}

export interface PersonnesRepository {
  trouverParEmail(email: string): Promise<PersonneAvecEmpreinte | undefined>;
  trouverParId(id: number): Promise<Personne | undefined>;
  creer(personne: {
    nom: string;
    email: string;
    role: Role;
    motDePasseHash: string;
  }): Promise<Personne>;
}
