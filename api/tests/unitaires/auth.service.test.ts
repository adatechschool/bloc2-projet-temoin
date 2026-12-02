import { describe, expect, it } from 'vitest';
import { PersonnesEnMemoire } from '../../src/repositories/ateliers.memoire.js';
import { AuthService } from '../../src/services/auth.service.js';
import { ErreurAuthentification, ErreurConflit } from '../../src/services/erreurs.js';
import { SECRET_TEST } from '../aides.js';

function service() {
  const personnes = new PersonnesEnMemoire();
  return { personnes, auth: new AuthService(personnes, SECRET_TEST) };
}

describe('AuthService', () => {
  it('ne stocke jamais le mot de passe en clair', async () => {
    const { personnes, auth } = service();
    await auth.creerCompte('Inès', 'ines@exemple.example', 'un-mot-de-passe-long');

    const stockee = await personnes.trouverParEmail('ines@exemple.example');
    expect(stockee?.motDePasseHash).not.toContain('un-mot-de-passe-long');
    expect(stockee?.motDePasseHash).toMatch(/^\$2[aby]\$10\$/);
  });

  it('crée toujours un compte public', async () => {
    const { auth } = service();
    const { personne } = await auth.creerCompte(
      'Inès',
      'ines@exemple.example',
      'mot-de-passe-long',
    );
    expect(personne.role).toBe('public');
  });

  it('refuse deux comptes avec la même adresse', async () => {
    const { auth } = service();
    await auth.creerCompte('Inès', 'ines@exemple.example', 'mot-de-passe-long');
    await expect(
      auth.creerCompte('Inès bis', 'INES@exemple.example', 'mot-de-passe-long'),
    ).rejects.toThrow(ErreurConflit);
  });

  it('connecte avec le bon mot de passe et produit un jeton vérifiable', async () => {
    const { auth } = service();
    const { personne } = await auth.creerCompte(
      'Inès',
      'ines@exemple.example',
      'mot-de-passe-long',
    );

    const session = await auth.connecter('ines@exemple.example', 'mot-de-passe-long');

    expect(auth.verifier(session.jeton)).toEqual({ id: personne.id, role: 'public' });
  });

  it('donne le même message pour un mauvais mot de passe et une adresse inconnue', async () => {
    const { auth } = service();
    await auth.creerCompte('Inès', 'ines@exemple.example', 'mot-de-passe-long');

    const message = 'Adresse e-mail ou mot de passe incorrect.';
    await expect(auth.connecter('ines@exemple.example', 'faux')).rejects.toThrow(message);
    await expect(auth.connecter('personne@exemple.example', 'faux')).rejects.toThrow(message);
  });

  it('refuse un jeton signé avec un autre secret', async () => {
    const { auth } = service();
    const autre = new AuthService(
      new PersonnesEnMemoire(),
      'un-autre-secret-un-autre-secret-un-autre',
    );
    const { jeton } = await autre.creerCompte('X', 'x@exemple.example', 'mot-de-passe-long');

    expect(() => auth.verifier(jeton)).toThrow(ErreurAuthentification);
  });
});
