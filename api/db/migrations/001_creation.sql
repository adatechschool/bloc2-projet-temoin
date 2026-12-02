-- Migration 001 · Création des tables de la première version
-- Traduit le modèle logique de docs/donnees.md.

CREATE TABLE personnes (
  id      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nom     TEXT NOT NULL CHECK (length(trim(nom)) > 0),
  email   TEXT NOT NULL UNIQUE,
  role    TEXT NOT NULL DEFAULT 'public' CHECK (role IN ('public', 'bibliothecaire')),
  cree_le TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ateliers (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titre         TEXT NOT NULL CHECK (length(trim(titre)) BETWEEN 1 AND 120),
  description   TEXT NOT NULL,
  debut         TIMESTAMPTZ NOT NULL,
  duree_minutes INTEGER NOT NULL CHECK (duree_minutes > 0),
  places        INTEGER NOT NULL CHECK (places > 0),
  lieu          TEXT NOT NULL,
  cree_par      INTEGER NOT NULL REFERENCES personnes (id),
  cree_le       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Table d'association : une personne s'inscrit à plusieurs ateliers,
-- un atelier reçoit plusieurs personnes. La clé primaire composée empêche
-- une double inscription.
CREATE TABLE inscriptions (
  atelier_id  INTEGER NOT NULL REFERENCES ateliers (id) ON DELETE CASCADE,
  personne_id INTEGER NOT NULL REFERENCES personnes (id) ON DELETE CASCADE,
  statut      TEXT NOT NULL CHECK (statut IN ('confirmee', 'en_attente')),
  inscrit_le  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (atelier_id, personne_id)
);

-- Pour retrouver vite la première personne en liste d'attente d'un atelier.
CREATE INDEX inscriptions_file_attente ON inscriptions (atelier_id, statut, inscrit_le);
