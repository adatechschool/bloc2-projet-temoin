import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { api, ErreurApi } from '../api';
import { Champ } from '../components/Champ';
import { TitrePage } from '../components/TitrePage';
import type { ErreursChamps } from '../types';

const LIBELLES: Record<string, string> = {
  titre: 'Titre',
  description: 'Description',
  debut: 'Date et heure',
  dureeMinutes: 'Durée',
  places: 'Nombre de places',
  lieu: 'Lieu',
};

export function NouvelAtelier() {
  const navigate = useNavigate();
  const [erreurs, setErreurs] = useState<ErreursChamps>({});
  const [erreurGenerale, setErreurGenerale] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const resume = useRef<HTMLDivElement>(null);

  // Quand une erreur apparaît, le résumé reçoit le focus : on entend tout de suite ce qui ne va pas.
  useEffect(() => {
    if (erreurGenerale) resume.current?.focus();
  }, [erreurGenerale]);

  async function envoyer(evenement: React.FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const donnees = new FormData(evenement.currentTarget);
    const debut = String(donnees.get('debut') ?? '');
    setEnvoi(true);
    try {
      const atelier = await api.creerAtelier({
        titre: donnees.get('titre'),
        description: donnees.get('description'),
        // Le champ datetime-local n'a pas de fuseau : on ajoute celui du navigateur.
        debut: debut ? new Date(debut).toISOString() : '',
        dureeMinutes: Number(donnees.get('dureeMinutes')),
        places: Number(donnees.get('places')),
        lieu: donnees.get('lieu'),
        creePar: 1, // Temporaire : la bibliothécaire connectée à la séquence 16.
      });
      navigate(`/ateliers/${atelier.id}`);
    } catch (erreur) {
      setErreurs(erreur instanceof ErreurApi ? erreur.champs : {});
      setErreurGenerale(erreur instanceof Error ? erreur.message : 'Une erreur est survenue.');
    } finally {
      setEnvoi(false);
    }
  }

  const champsEnErreur = Object.keys(erreurs).filter((c) => erreurs[c]?.length);

  return (
    <>
      <TitrePage>Proposer un atelier</TitrePage>
      {erreurGenerale && (
        <div ref={resume} tabIndex={-1} className="alerte alerte--erreur">
          <p>
            {champsEnErreur.length > 0
              ? `Le formulaire contient ${champsEnErreur.length} erreur(s) :`
              : erreurGenerale}
          </p>
          {champsEnErreur.length > 0 && (
            <ul>
              {champsEnErreur.map((champ) => (
                <li key={champ}>
                  {LIBELLES[champ] ?? champ} : {erreurs[champ]!.join(' ')}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <form onSubmit={envoyer} noValidate>
        <Champ libelle="Titre" nom="titre" erreurs={erreurs.titre} />
        <Champ
          libelle="Description"
          nom="description"
          multiligne
          aide="Ce qu’on fait pendant l’atelier et ce qu’il faut apporter."
          erreurs={erreurs.description}
        />
        <Champ libelle="Date et heure" nom="debut" type="datetime-local" erreurs={erreurs.debut} />
        <Champ
          libelle="Durée"
          nom="dureeMinutes"
          type="number"
          min={1}
          aide="En minutes, par exemple 90 pour une heure et demie."
          erreurs={erreurs.dureeMinutes}
        />
        <Champ
          libelle="Nombre de places"
          nom="places"
          type="number"
          min={1}
          erreurs={erreurs.places}
        />
        <Champ libelle="Lieu" nom="lieu" erreurs={erreurs.lieu} />
        <button type="submit" disabled={envoi}>
          {envoi ? 'Enregistrement…' : 'Enregistrer l’atelier'}
        </button>
      </form>
    </>
  );
}
