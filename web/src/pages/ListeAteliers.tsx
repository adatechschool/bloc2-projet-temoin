import { useCallback } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { Chargement, MessageErreur, Vide } from '../components/Etats';
import { TitrePage } from '../components/TitrePage';
import { formaterDate, formaterDuree, libellePlaces } from '../format';
import { useRequete } from '../useRequete';

export function ListeAteliers() {
  const charger = useCallback(() => api.listerAteliers(), []);
  const [resultat, recharger] = useRequete(charger);

  return (
    <>
      <TitrePage>Les ateliers de la médiathèque</TitrePage>
      {resultat.etat === 'chargement' && <Chargement quoi="des ateliers" />}
      {resultat.etat === 'erreur' && (
        <MessageErreur message={resultat.message} reessayer={recharger} />
      )}
      {resultat.etat === 'succes' && resultat.donnees.length === 0 && (
        <Vide>Aucun atelier n’est prévu pour le moment.</Vide>
      )}
      {resultat.etat === 'succes' && resultat.donnees.length > 0 && (
        <ul className="cartes">
          {resultat.donnees.map((atelier) => (
            <li key={atelier.id} className="carte">
              <h2>
                <Link to={`/ateliers/${atelier.id}`}>{atelier.titre}</Link>
              </h2>
              <p>
                {formaterDate(atelier.debut)} · {formaterDuree(atelier.dureeMinutes)}
              </p>
              <p>{atelier.lieu}</p>
              <p className={atelier.placesRestantes > 0 ? 'places' : 'places places--complet'}>
                {libellePlaces(atelier.placesRestantes)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
