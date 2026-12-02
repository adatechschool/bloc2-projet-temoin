import { existsSync } from 'node:fs';

// En local, on lit le fichier .env s'il existe (jamais versionné, voir .env.example).
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

function obligatoire(nom: string): string {
  const valeur = process.env[nom];
  if (!valeur) {
    throw new Error(`La variable d'environnement ${nom} est manquante (voir .env.example).`);
  }
  return valeur;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  get databaseUrl(): string {
    return obligatoire('DATABASE_URL');
  },
  jetonMetriques: process.env.METRIQUES_JETON || undefined,
  originesAutorisees: (process.env.CORS_ORIGINES ?? '')
    .split(',')
    .map((origine) => origine.trim())
    .filter(Boolean),
  /** Le modèle de langage : changer de fournisseur = changer ces trois lignes du .env. */
  get ia() {
    const url = process.env.IA_URL;
    if (!url) return undefined;
    return { url, modele: obligatoire('IA_MODELE'), cle: process.env.IA_CLE || undefined };
  },
  get secretJwt(): string {
    const secret = obligatoire('JWT_SECRET');
    if (secret.length < 32) throw new Error('JWT_SECRET doit faire au moins 32 caractères.');
    return secret;
  },
};
