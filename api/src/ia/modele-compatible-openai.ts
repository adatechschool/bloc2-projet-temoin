import { ErreurIA } from '../services/erreurs.js';
import type { Message, ModeleLangage } from './modele.js';

export interface ConfigModele {
  /** Ollama : http://localhost:11434/v1 · Groq : https://api.groq.com/openai/v1 · Mistral : https://api.mistral.ai/v1 */
  url: string;
  modele: string;
  /** Inutile pour Ollama en local. Toujours dans .env, jamais dans le code. */
  cle?: string;
  delaiMs?: number;
  /** Appelé après chaque réponse avec les jetons consommés (pour la supervision du coût). */
  surUsage?: (usage: { entree: number; sortie: number }) => void;
}

/**
 * Client pour les API « compatibles OpenAI » (route /chat/completions).
 * Ollama, Groq et Mistral la proposent toutes : un seul client suffit.
 * `fetch` est injectable pour pouvoir tester sans réseau.
 */
export class ModeleCompatibleOpenAI implements ModeleLangage {
  constructor(
    private readonly config: ConfigModele,
    private readonly fetchFn: typeof fetch = fetch,
  ) {}

  async completer(messages: Message[]): Promise<string> {
    let reponse: Response;
    try {
      reponse = await this.fetchFn(`${this.config.url.replace(/\/$/, '')}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.cle ? { Authorization: `Bearer ${this.config.cle}` } : {}),
        },
        body: JSON.stringify({
          model: this.config.modele,
          messages,
          temperature: 0.2, // peu de créativité : on veut une réécriture fidèle
          response_format: { type: 'json_object' },
        }),
        signal: AbortSignal.timeout(this.config.delaiMs ?? 60_000),
      });
    } catch (erreur) {
      throw new ErreurIA('Le modèle de langage ne répond pas. Est-il lancé ?', { cause: erreur });
    }
    if (!reponse.ok) {
      throw new ErreurIA(`Le modèle de langage a répondu avec une erreur (${reponse.status}).`);
    }
    const corps = (await reponse.json()) as {
      choices?: { message?: { content?: string } }[];
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };
    if (corps.usage) {
      this.config.surUsage?.({
        entree: corps.usage.prompt_tokens ?? 0,
        sortie: corps.usage.completion_tokens ?? 0,
      });
    }
    const contenu = corps.choices?.[0]?.message?.content;
    if (typeof contenu !== 'string') {
      throw new ErreurIA('Le modèle de langage a renvoyé une réponse vide.');
    }
    return contenu;
  }
}
