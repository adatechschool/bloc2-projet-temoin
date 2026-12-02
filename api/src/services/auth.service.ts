import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Personne, PersonneConnectee, Role } from '../domain/personne.js';
import type { PersonnesRepository } from '../repositories/personnes.repository.js';
import { ErreurAuthentification, ErreurConflit } from './erreurs.js';

/** Coût de bcrypt : plus il est élevé, plus il est long de deviner un mot de passe. */
const COUT_BCRYPT = 10;
const DUREE_JETON = '8h';

export interface Session {
  jeton: string;
  personne: Personne;
}

export class AuthService {
  constructor(
    private readonly personnes: PersonnesRepository,
    private readonly secret: string,
  ) {}

  async creerCompte(nom: string, email: string, motDePasse: string): Promise<Session> {
    const motDePasseHash = await bcrypt.hash(motDePasse, COUT_BCRYPT);
    try {
      // Un compte créé depuis le site est toujours « public » :
      // le rôle bibliothécaire est attribué par l'équipe, jamais par la personne elle-même.
      const personne = await this.personnes.creer({ nom, email, role: 'public', motDePasseHash });
      return { jeton: this.signer(personne), personne };
    } catch (erreur) {
      if (erreur instanceof ErreurConflit) {
        throw new ErreurConflit('Un compte existe déjà avec cette adresse e-mail.', {
          cause: erreur,
        });
      }
      throw erreur;
    }
  }

  async connecter(email: string, motDePasse: string): Promise<Session> {
    const trouvee = await this.personnes.trouverParEmail(email);
    const valide =
      trouvee?.motDePasseHash !== undefined &&
      trouvee.motDePasseHash !== null &&
      (await bcrypt.compare(motDePasse, trouvee.motDePasseHash));
    if (!trouvee || !valide) {
      // Même message dans les deux cas : on ne révèle pas si l'adresse a un compte.
      throw new ErreurAuthentification('Adresse e-mail ou mot de passe incorrect.');
    }
    const { motDePasseHash: _empreinte, ...personne } = trouvee;
    return { jeton: this.signer(personne), personne };
  }

  /** Vérifie un jeton et renvoie la personne qu'il identifie. */
  verifier(jeton: string): PersonneConnectee {
    try {
      const contenu = jwt.verify(jeton, this.secret) as { sub: string; role: Role };
      return { id: Number(contenu.sub), role: contenu.role };
    } catch (erreur) {
      throw new ErreurAuthentification('Session expirée ou invalide : reconnecte-toi.', {
        cause: erreur,
      });
    }
  }

  private signer(personne: Personne): string {
    return jwt.sign({ role: personne.role }, this.secret, {
      subject: String(personne.id),
      expiresIn: DUREE_JETON,
    });
  }
}
