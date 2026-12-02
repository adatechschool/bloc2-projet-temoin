import { useEffect, useRef } from 'react';

/**
 * Titre principal d'une page. À chaque changement de page, le focus est placé dessus :
 * une personne qui navigue au clavier ou au lecteur d'écran sait qu'elle a changé de page.
 */
export function TitrePage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  );
}
