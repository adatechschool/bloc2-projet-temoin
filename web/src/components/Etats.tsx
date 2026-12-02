/** Les trois états qu'un écran branché sur l'API doit toujours prévoir. */

export function Chargement({ quoi }: { quoi: string }) {
  return (
    <p role="status" className="etat">
      Chargement {quoi}…
    </p>
  );
}

export function MessageErreur({ message, reessayer }: { message: string; reessayer?: () => void }) {
  return (
    <div role="alert" className="etat etat--erreur">
      <p>{message}</p>
      {reessayer && (
        <button type="button" onClick={reessayer}>
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Vide({ children }: { children: React.ReactNode }) {
  return <p className="etat">{children}</p>;
}
