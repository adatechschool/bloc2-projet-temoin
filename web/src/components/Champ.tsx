import { useId } from 'react';

interface ChampProps {
  libelle: string;
  nom: string;
  type?: string;
  aide?: string;
  erreurs?: string[];
  requis?: boolean;
  multiligne?: boolean;
  min?: number;
  defaut?: string;
}

/**
 * Un champ de formulaire accessible :
 * - l'étiquette est liée au champ (htmlFor / id) ;
 * - l'aide et l'erreur sont annoncées par les lecteurs d'écran (aria-describedby) ;
 * - le champ en erreur est signalé (aria-invalid), pas seulement par la couleur.
 */
export function Champ({
  libelle,
  nom,
  type = 'text',
  aide,
  erreurs,
  requis = true,
  multiligne = false,
  min,
  defaut,
}: ChampProps) {
  const id = useId();
  const idAide = `${id}-aide`;
  const idErreur = `${id}-erreur`;
  const enErreur = Boolean(erreurs?.length);
  const decrit = [aide && idAide, enErreur && idErreur].filter(Boolean).join(' ') || undefined;
  const commun = {
    id,
    name: nom,
    required: requis,
    defaultValue: defaut,
    'aria-invalid': enErreur || undefined,
    'aria-describedby': decrit,
  };

  return (
    <div className={`champ${enErreur ? ' champ--erreur' : ''}`}>
      <label htmlFor={id}>
        {libelle}
        {requis ? ' (obligatoire)' : ''}
      </label>
      {aide && (
        <p id={idAide} className="champ__aide">
          {aide}
        </p>
      )}
      {multiligne ? <textarea rows={4} {...commun} /> : <input type={type} min={min} {...commun} />}
      {enErreur && (
        <p id={idErreur} className="champ__erreur">
          Erreur : {erreurs!.join(' ')}
        </p>
      )}
    </div>
  );
}
