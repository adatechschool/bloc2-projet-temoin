-- Migration 003 · Version FALC de la description (séquence 19)
-- NULL tant qu'une bibliothécaire n'a pas relu et publié une version facile à lire.
ALTER TABLE ateliers ADD COLUMN description_falc TEXT;
