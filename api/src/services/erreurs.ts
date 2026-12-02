/** Erreurs métier. La couche présentation les traduit en codes HTTP. */
export class ErreurIntrouvable extends Error {
  readonly name = 'ErreurIntrouvable';
}
