/**
 * Contrat d'un modèle de langage, quel que soit le fournisseur.
 * Le service ne sait pas s'il parle à Ollama sur le poste, à Groq ou à Mistral :
 * on change de fournisseur dans le fichier .env, sans toucher au code.
 */
export interface Message {
  role: 'system' | 'user';
  content: string;
}

export interface ModeleLangage {
  /** Renvoie le texte produit par le modèle. */
  completer(messages: Message[]): Promise<string>;
}
