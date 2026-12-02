-- Migration 002 · Authentification (séquence 16)
-- On ne stocke jamais un mot de passe : seulement son empreinte bcrypt.
ALTER TABLE personnes ADD COLUMN mot_de_passe_hash TEXT;
