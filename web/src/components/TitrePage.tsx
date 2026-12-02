import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

/**
 * Titre principal d'une page.
 * - Le titre de l'onglet change avec la page (RGAA 8.6) : on sait où on est, même sans voir l'écran.
 * - Après une navigation, le focus est placé sur le titre : une personne au clavier ou au lecteur
 *   d'écran sait qu'elle a changé de page. Pas au premier chargement, pour que le lien
 *   d'évitement reste le premier élément atteint avec Tab.
 */
export function TitrePage({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { key } = useLocation();

  useEffect(() => {
    document.title = `${children} · Les Ateliers`;
  }, [children]);

  useEffect(() => {
    if (key !== 'default') ref.current?.focus();
  }, [key]);

  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  );
}
