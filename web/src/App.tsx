import { NavLink, Route, Routes } from 'react-router';
import { TitrePage } from './components/TitrePage';
import { DetailAtelier } from './pages/DetailAtelier';
import { ListeAteliers } from './pages/ListeAteliers';
import { NouvelAtelier } from './pages/NouvelAtelier';
import { ChoixPersonneDemo } from './personneDemo';

export function App() {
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
            <li>
              <NavLink to="/ateliers/nouveau">Proposer un atelier</NavLink>
            </li>
          </ul>
        </nav>
        <ChoixPersonneDemo />
      </header>
      <main id="contenu">
        <Routes>
          <Route path="/" element={<ListeAteliers />} />
          <Route path="/ateliers/nouveau" element={<NouvelAtelier />} />
          <Route path="/ateliers/:id" element={<DetailAtelier />} />
          <Route path="*" element={<TitrePage>Page introuvable</TitrePage>} />
        </Routes>
      </main>
    </>
  );
}
