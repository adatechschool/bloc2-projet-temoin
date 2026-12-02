import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { definirJeton } from './api';
import type { Personne, Session } from './types';

/**
 * La session de la personne connectée.
 * Le jeton est gardé dans sessionStorage : il disparaît à la fermeture de l'onglet.
 * Attention : tout script de la page peut le lire. Une faille XSS permettrait de le voler ;
 * c'est une des raisons pour lesquelles on n'insère jamais de HTML non maîtrisé dans la page.
 */
const CLE = 'ateliers.session';

interface ContexteSession {
  personne: Personne | null;
  ouvrir: (session: Session) => void;
  fermer: () => void;
}

const Contexte = createContext<ContexteSession | null>(null);

function lireSession(): Session | null {
  try {
    const brut = sessionStorage.getItem(CLE);
    const session = brut ? (JSON.parse(brut) as Session) : null;
    definirJeton(session?.jeton ?? null);
    return session;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(lireSession);

  const ouvrir = useCallback((nouvelle: Session) => {
    sessionStorage.setItem(CLE, JSON.stringify(nouvelle));
    definirJeton(nouvelle.jeton);
    setSession(nouvelle);
  }, []);

  const fermer = useCallback(() => {
    sessionStorage.removeItem(CLE);
    definirJeton(null);
    setSession(null);
  }, []);

  const valeur = useMemo(
    () => ({ personne: session?.personne ?? null, ouvrir, fermer }),
    [session, ouvrir, fermer],
  );
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useSession(): ContexteSession {
  const valeur = useContext(Contexte);
  if (!valeur) throw new Error('useSession doit être utilisé dans SessionProvider.');
  return valeur;
}
