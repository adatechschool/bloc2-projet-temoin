import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { api, ErreurApi } from '../api';
import { Champ } from '../components/Champ';
import { TitrePage } from '../components/TitrePage';
import { useSession } from '../session';
import type { ErreursChamps } from '../types';

/** Un seul composant pour « Se connecter » et « Créer un compte » : seuls les champs changent. */
export function Connexion({ creation = false }: { creation?: boolean }) {
  const { ouvrir } = useSession();
  const navigate = useNavigate();
  const retour = (useLocation().state as { retour?: string } | null)?.retour ?? '/';
  const [erreurs, setErreurs] = useState<ErreursChamps>({});
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const alerte = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (erreur) alerte.current?.focus();
  }, [erreur]);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const d = new FormData(evenement.currentTarget);
    const email = String(d.get('email') ?? '');
    const motDePasse = String(d.get('motDePasse') ?? '');
    setEnvoi(true);
    setErreur(null);
    try {
      const session = creation
        ? await api.creerCompte(String(d.get('nom') ?? ''), email, motDePasse)
        : await api.connecter(email, motDePasse);
      ouvrir(session);
      navigate(retour);
    } catch (e) {
      setErreurs(e instanceof ErreurApi ? e.champs : {});
      setErreur(e instanceof Error ? e.message : 'Une erreur est survenue.');
    } finally {
      setEnvoi(false);
    }
  }

  return (
    <>
      <TitrePage>{creation ? 'Créer un compte' : 'Se connecter'}</TitrePage>
      {erreur && (
        <div ref={alerte} tabIndex={-1} className="alerte alerte--erreur">
          {erreur}
        </div>
      )}
      <form onSubmit={envoyer} noValidate>
        {creation && <Champ libelle="Nom" nom="nom" erreurs={erreurs.nom} />}
        <Champ libelle="Adresse e-mail" nom="email" type="email" erreurs={erreurs.email} />
        <Champ
          libelle="Mot de passe"
          nom="motDePasse"
          type="password"
          aide={creation ? 'Au moins 12 caractères.' : undefined}
          erreurs={erreurs.motDePasse}
        />
        <button type="submit" disabled={envoi}>
          {creation ? 'Créer mon compte' : 'Me connecter'}
        </button>
      </form>
      <p>
        {creation ? (
          <Link to="/connexion">J’ai déjà un compte</Link>
        ) : (
          <Link to="/compte">Je n’ai pas encore de compte</Link>
        )}
      </p>
    </>
  );
}
