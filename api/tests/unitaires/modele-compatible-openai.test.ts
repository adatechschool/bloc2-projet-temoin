import { describe, expect, it } from 'vitest';
import { ModeleCompatibleOpenAI } from '../../src/ia/modele-compatible-openai.js';
import { ErreurIA } from '../../src/services/erreurs.js';

function fauxFetch(statut: number, corps: unknown) {
  const requetes: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    requetes.push({ url, init });
    return new Response(JSON.stringify(corps), { status: statut });
  }) as unknown as typeof fetch;
  return { fn, requetes };
}

describe('ModeleCompatibleOpenAI', () => {
  it('appelle /chat/completions avec le modèle et la clé du .env', async () => {
    const { fn, requetes } = fauxFetch(200, { choices: [{ message: { content: '{"a":1}' } }] });
    const modele = new ModeleCompatibleOpenAI(
      { url: 'https://api.exemple.test/v1/', modele: 'petit-modele', cle: 'cle-secrete' },
      fn,
    );

    expect(await modele.completer([{ role: 'user', content: 'Bonjour' }])).toBe('{"a":1}');
    expect(requetes[0]!.url).toBe('https://api.exemple.test/v1/chat/completions');
    expect(JSON.parse(String(requetes[0]!.init.body)).model).toBe('petit-modele');
    expect((requetes[0]!.init.headers as Record<string, string>).Authorization).toBe(
      'Bearer cle-secrete',
    );
  });

  it("n'envoie pas d'en-tête Authorization sans clé (Ollama en local)", async () => {
    const { fn, requetes } = fauxFetch(200, { choices: [{ message: { content: '{}' } }] });
    await new ModeleCompatibleOpenAI(
      { url: 'http://localhost:11434/v1', modele: 'm' },
      fn,
    ).completer([]);
    expect(requetes[0]!.init.headers).not.toHaveProperty('Authorization');
  });

  it('transforme une erreur du fournisseur en ErreurIA', async () => {
    const { fn } = fauxFetch(429, { error: 'quota' });
    const modele = new ModeleCompatibleOpenAI({ url: 'http://x', modele: 'm' }, fn);
    await expect(modele.completer([])).rejects.toThrow(ErreurIA);
  });
});
