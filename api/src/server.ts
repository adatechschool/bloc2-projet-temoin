import { creerApp } from './app.js';
import { AteliersEnMemoire, ateliersDeDemonstration } from './repositories/ateliers.memoire.js';

const port = Number(process.env.PORT ?? 3000);
const app = creerApp(new AteliersEnMemoire(ateliersDeDemonstration));

app.listen(port, () => {
  console.log(`API des ateliers sur http://localhost:${port}`);
});
