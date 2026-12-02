import type { Message, ModeleLangage } from '../src/ia/modele.js';

/**
 * Modèle de langage simulé : il renvoie, dans l'ordre, les réponses qu'on lui a données.
 * Les tests sont ainsi rapides, gratuits et toujours identiques (un vrai modèle ne l'est pas).
 */
export class ModeleSimule implements ModeleLangage {
  appels: Message[][] = [];

  constructor(private readonly reponses: string[]) {}

  async completer(messages: Message[]): Promise<string> {
    this.appels.push(messages);
    const reponse = this.reponses.shift();
    if (reponse === undefined) throw new Error('ModeleSimule : plus de réponse prévue.');
    return reponse;
  }
}
