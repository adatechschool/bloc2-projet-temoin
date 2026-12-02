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
};
