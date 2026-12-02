import { useCallback, useEffect, useState } from 'react';

export type EtatRequete<T> =
  { etat: 'chargement' } | { etat: 'erreur'; message: string } | { etat: 'succes'; donnees: T };

/**
 * Lance une requête au montage du composant et expose les trois états à afficher :
 * chargement, erreur, succès. `recharger` relance la requête.
 */
export function useRequete<T>(charger: () => Promise<T>): [EtatRequete<T>, () => void] {
  const [resultat, setResultat] = useState<EtatRequete<T>>({ etat: 'chargement' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let annule = false;
    charger()
      .then((donnees) => !annule && setResultat({ etat: 'succes', donnees }))
      .catch(
        (erreur: Error) => !annule && setResultat({ etat: 'erreur', message: erreur.message }),
      );
    return () => {
      annule = true;
    };
  }, [charger, version]);

  const recharger = useCallback(() => setVersion((v) => v + 1), []);
  return [resultat, recharger];
}
