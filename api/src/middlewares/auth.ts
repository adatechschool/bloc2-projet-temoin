import type { Request, RequestHandler } from 'express';
import type { PersonneConnectee, Role } from '../domain/personne.js';
import type { AuthService } from '../services/auth.service.js';
import { ErreurAuthentification, ErreurInterdit } from '../services/erreurs.js';

declare module 'express-serve-static-core' {
  interface Request {
    personne?: PersonneConnectee;
  }
}

/** Exige un jeton valide dans l'en-tête `Authorization: Bearer <jeton>`. */
export function authentifier(auth: AuthService): RequestHandler {
  return (req, _res, next) => {
    const [type, jeton] = (req.headers.authorization ?? '').split(' ');
    if (type !== 'Bearer' || !jeton) {
      throw new ErreurAuthentification('Connecte-toi pour faire cette action.');
    }
    req.personne = auth.verifier(jeton);
    next();
  };
}

/** À placer après `authentifier` : exige l'un des rôles donnés. */
export function exigerRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.personne || !roles.includes(req.personne.role)) {
      throw new ErreurInterdit('Tu n’as pas le droit de faire cette action.');
    }
    next();
  };
}

/** La personne connectée (le middleware `authentifier` est passé avant). */
export function personneConnectee(req: Request): PersonneConnectee {
  if (!req.personne) throw new ErreurAuthentification('Connecte-toi pour faire cette action.');
  return req.personne;
}
