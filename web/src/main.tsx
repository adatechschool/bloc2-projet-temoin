import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { PersonneDemoProvider } from './personneDemo';
import './styles.css';

createRoot(document.getElementById('racine')!).render(
  <StrictMode>
    <BrowserRouter>
      <PersonneDemoProvider>
        <App />
      </PersonneDemoProvider>
    </BrowserRouter>
  </StrictMode>,
);
