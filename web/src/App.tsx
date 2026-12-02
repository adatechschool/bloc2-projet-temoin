import { NavLink, Route, Routes } from 'react-router';
import { TitrePage } from './components/TitrePage';
import { Connexion } from './pages/Connexion';
import { DetailAtelier } from './pages/DetailAtelier';
import { ListeAteliers } from './pages/ListeAteliers';
import { NouvelAtelier } from './pages/NouvelAtelier';
import { useSession } from './session';

export function App() {
  const { personne, fermer } = useSession();
  const bibliothecaire = personne?.role === 'bibliothecaire';

  return (
    <>
      {/* Lien d'évitement : au clavier, on saute directement au contenu. */}
      <a href="#contenu" className="evitement">
        Aller au contenu
      </a>
      <header className="entete">
        <p className="logo">Les Ateliers</p>
        <nav aria-label="Navigation principale">
          <ul>
            <li>
              <NavLink to="/" end>
                Ateliers
              </NavLink>
            </li>
            {bibliothecaire && (
              <li>
                <NavLink to="/ateliers/nouveau">Proposer un atelier</NavLink>
              </li>
            )}
            {personne ? (
              <li>
                <button type="button" className="lien" onClick={fermer}>
                  Me déconnecter ({personne.nom})
                </button>
              </li>
            ) : (
              <li>
                <NavLink to="/connexion">Me connecter</NavLink>
              </li>
            )}
          </ul>
        </nav>
      </header>
      <main id="contenu">
        <Routes>
          <Route path="/" element={<ListeAteliers />} />
          <Route
            path="/ateliers/nouveau"
            element={
              bibliothecaire ? (
                <NouvelAtelier />
              ) : (
                <TitrePage>Cette page est réservée aux bibliothécaires</TitrePage>
              )
            }
          />
          <Route path="/ateliers/:id" element={<DetailAtelier />} />
          <Route path="/connexion" element={<Connexion />} />
          <Route path="/compte" element={<Connexion creation />} />
          <Route path="*" element={<TitrePage>Page introuvable</TitrePage>} />
        </Routes>
      </main>
    </>
  );
}
