import { useId, useState } from 'react';
import { api, ErreurApi } from '../api';
import type { Atelier } from '../types';

/**
 * Réservé aux bibliothécaires : demander une proposition FALC à l'IA,
 * la relire, la corriger, puis la publier. Rien n'est publié sans relecture humaine.
 */
export function FalcBibliothecaire({
  atelier,
  surPublication,
}: {
  atelier: Atelier;
  surPublication: () => void;
}) {
  const id = useId();
  const [brouillon, setBrouillon] = useState(atelier.descriptionFalc ?? '');
  const [motsRemplaces, setMotsRemplaces] = useState<string[]>([]);
  const [message, setMessage] = useState<{ texte: string; erreur: boolean } | null>(null);
  const [occupe, setOccupe] = useState(false);

  async function agir(action: () => Promise<string>) {
    setOccupe(true);
    setMessage(null);
    try {
      setMessage({ texte: await action(), erreur: false });
    } catch (e) {
      setMessage({
        texte: e instanceof ErreurApi ? e.message : 'Une erreur est survenue.',
        erreur: true,
      });
    } finally {
      setOccupe(false);
    }
  }

  const demander = () =>
    agir(async () => {
      const proposition = await api.proposerFalc(atelier.id);
      setBrouillon(proposition.descriptionFalc);
      setMotsRemplaces(proposition.motsDifficiles);
      return 'Proposition reçue. Relis-la et corrige-la avant de publier.';
    });

  const publier = () =>
    agir(async () => {
      await api.modifierAtelier(atelier.id, { descriptionFalc: brouillon.trim() || null });
      surPublication();
      return brouillon.trim() ? 'Version facile à lire publiée.' : 'Version facile à lire retirée.';
    });

  return (
    <section aria-labelledby={`${id}-titre`} className="encadre">
      <h2 id={`${id}-titre`}>Version facile à lire (FALC)</h2>
      <p>
        L’IA peut proposer une première version. Elle peut se tromper ou oublier une information :
        relis toujours avant de publier.
      </p>
      <button type="button" onClick={demander} disabled={occupe}>
        {occupe ? 'Patiente…' : 'Demander une proposition à l’IA'}
      </button>
      <div className="champ">
        <label htmlFor={`${id}-texte`}>Texte facile à lire</label>
        <textarea
          id={`${id}-texte`}
          rows={6}
          value={brouillon}
          onChange={(e) => setBrouillon(e.target.value)}
        />
      </div>
      {motsRemplaces.length > 0 && <p>Mots remplacés par l’IA : {motsRemplaces.join(', ')}.</p>}
      <div aria-live="polite" className={message?.erreur ? 'alerte alerte--erreur' : 'alerte'}>
        {message?.texte}
      </div>
      <button type="button" onClick={publier} disabled={occupe}>
        {brouillon.trim() ? 'Publier cette version' : 'Retirer la version publiée'}
      </button>
    </section>
  );
}
