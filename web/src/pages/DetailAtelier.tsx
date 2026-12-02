import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api, ErreurApi } from '../api';
import { Chargement, MessageErreur } from '../components/Etats';
import { FalcBibliothecaire } from '../components/FalcBibliothecaire';
import { TitrePage } from '../components/TitrePage';
import { formaterDate, formaterDuree, libellePlaces } from '../format';
import { useSession } from '../session';
import { useRequete } from '../useRequete';

export function DetailAtelier() {
  const id = Number(useParams().id);
  const { personne } = useSession();
  const connectee = personne !== null;
  const charger = useCallback(
    () =>
      Promise.all([
        api.obtenirAtelier(id),
        connectee ? api.mesInscriptions() : Promise.resolve([]),
      ]),
    [id, connectee],
  );
  const [resultat, recharger] = useRequete(charger);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [versionFacile, setVersionFacile] = useState(false);

  if (resultat.etat === 'chargement') return <Chargement quoi="de l’atelier" />;
  if (resultat.etat === 'erreur') {
    return <MessageErreur message={resultat.message} reessayer={recharger} />;
  }

  const [atelier, mesInscriptions] = resultat.donnees;
  const monInscription = mesInscriptions.find((i) => i.atelierId === atelier.id);

  async function agir(action: () => Promise<string>) {
    setEnvoi(true);
    setMessage(null);
    try {
      setMessage({ texte: await action(), erreur: false });
      recharger();
    } catch (erreur) {
      setMessage({
        texte: erreur instanceof ErreurApi ? erreur.message : 'Une erreur est survenue.',
        erreur: true,
      });
    } finally {
      setEnvoi(false);
    }
  }

  const inscrire = () =>
    agir(async () => {
      const inscription = await api.inscrire(atelier.id);
      return inscription.statut === 'confirmee'
        ? 'C’est noté : ta place est confirmée.'
        : 'L’atelier est complet : tu es en liste d’attente. On te garde la prochaine place libérée.';
    });

  const desinscrire = () =>
    agir(async () => {
      await api.desinscrire(atelier.id);
      return 'Ta désinscription est prise en compte.';
    });

  return (
    <article>
      <p>
        <Link to="/">← Tous les ateliers</Link>
      </p>
      <TitrePage>{atelier.titre}</TitrePage>
      <dl className="infos">
        <dt>Quand</dt>
        <dd>
          {formaterDate(atelier.debut)} · {formaterDuree(atelier.dureeMinutes)}
        </dd>
        <dt>Où</dt>
        <dd>{atelier.lieu}</dd>
        <dt>Places</dt>
        <dd>
          {libellePlaces(atelier.placesRestantes)} (sur {atelier.places})
        </dd>
      </dl>
      {atelier.descriptionFalc && (
        <button
          type="button"
          className="lien"
          aria-pressed={versionFacile}
          onClick={() => setVersionFacile((v) => !v)}
        >
          Lire la version facile à lire
        </button>
      )}
      <p className="description">
        {versionFacile && atelier.descriptionFalc ? atelier.descriptionFalc : atelier.description}
      </p>

      {/* Zone annoncée par les lecteurs d'écran quand son contenu change. */}
      <div aria-live="polite" className={message?.erreur ? 'alerte alerte--erreur' : 'alerte'}>
        {message?.texte}
      </div>

      {!connectee ? (
        <p>
          <Link to="/connexion" state={{ retour: `/ateliers/${atelier.id}` }}>
            Connecte-toi
          </Link>{' '}
          pour t’inscrire à cet atelier.
        </p>
      ) : monInscription ? (
        <>
          <p>
            {monInscription.statut === 'confirmee'
              ? 'Tu es inscrite ou inscrit à cet atelier.'
              : 'Tu es en liste d’attente pour cet atelier.'}
          </p>
          <button type="button" onClick={desinscrire} disabled={envoi}>
            Me désinscrire
          </button>
        </>
      ) : (
        <button type="button" onClick={inscrire} disabled={envoi}>
          {atelier.placesRestantes > 0 ? 'M’inscrire' : 'M’inscrire en liste d’attente'}
        </button>
      )}

      {personne?.role === 'bibliothecaire' && (
        <FalcBibliothecaire atelier={atelier} surPublication={recharger} />
      )}
    </article>
  );
}
