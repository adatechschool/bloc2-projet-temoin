import { createContext, useContext, useState } from 'react';

/**
 * TEMPORAIRE (séquences 14 et 15) : tant qu'il n'y a pas de connexion,
 * on choisit dans une liste la personne au nom de laquelle on agit.
 * Remplacé par la vraie connexion à la séquence 16.
 */
export const personnesDemo = [
  { id: 2, nom: 'Louis Martin' },
  { id: 3, nom: 'Awa Diallo' },
  { id: 4, nom: 'Camille Roux' },
];

const Contexte = createContext<{ personneId: number; choisir: (id: number) => void } | null>(null);

export function PersonneDemoProvider({ children }: { children: React.ReactNode }) {
  const [personneId, choisir] = useState(personnesDemo[0]!.id);
  return <Contexte.Provider value={{ personneId, choisir }}>{children}</Contexte.Provider>;
}

export function usePersonneDemo() {
  const valeur = useContext(Contexte);
  if (!valeur) throw new Error('usePersonneDemo doit être utilisé dans PersonneDemoProvider.');
  return valeur;
}

export function ChoixPersonneDemo() {
  const { personneId, choisir } = usePersonneDemo();
  return (
    <div className="demo">
      <label htmlFor="personne-demo">Mode démonstration : j’agis en tant que</label>{' '}
      <select
        id="personne-demo"
        value={personneId}
        onChange={(e) => choisir(Number(e.target.value))}
      >
        {personnesDemo.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nom}
          </option>
        ))}
      </select>
    </div>
  );
}
