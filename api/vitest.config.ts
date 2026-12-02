import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Les tests d'intégration partagent une base : on exécute les fichiers l'un après l'autre.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/server.ts', 'src/db/**'],
      reporter: ['text', 'html'],
    },
  },
});
