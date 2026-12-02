-- Données de démonstration. Toutes les personnes sont fictives.
-- Mot de passe de démonstration pour tous les comptes : demo-ateliers-2027
-- (empreinte bcrypt ci-dessous, jamais le mot de passe en clair).

INSERT INTO personnes (nom, email, role, mot_de_passe_hash)
SELECT nom, email, role, '$2b$10$uvgBMZJlJcF7SQjocwtrp.fiNHcqEPd3hboVWIqpV01R3Nk1hwho.'
FROM (VALUES
  ('Nadia Benali', 'nadia@mediatheque.example', 'bibliothecaire'),
  ('Louis Martin', 'louis@exemple.example', 'public'),
  ('Awa Diallo', 'awa@exemple.example', 'public'),
  ('Camille Roux', 'camille@exemple.example', 'public')
) AS p (nom, email, role);

INSERT INTO ateliers (titre, description, debut, duree_minutes, places, lieu, cree_par)
SELECT a.titre, a.description, a.debut::timestamptz, a.duree, a.places, a.lieu, p.id
FROM (VALUES
  ('Premiers pas sur un ordinateur',
   'Allumer, utiliser la souris et le clavier, ouvrir un navigateur.',
   '2027-02-03 14:00 Europe/Paris', 90, 8, 'Espace numérique'),
  ('Atelier d''écriture : raconter son quartier',
   'Écrire un court texte à partir de photos du quartier.',
   '2027-02-06 10:30 Europe/Paris', 120, 12, 'Salle Hubertine-Auclert'),
  ('Réparer son vélo',
   'Changer une chambre à air, régler les freins. Venez avec votre vélo.',
   '2027-02-13 10:00 Europe/Paris', 150, 2, 'Parvis de la médiathèque'),
  ('Faire ses démarches en ligne',
   'Créer son espace sur un site administratif et y déposer un document.',
   '2027-02-17 14:00 Europe/Paris', 90, 6, 'Espace numérique')
) AS a (titre, description, debut, duree, places, lieu)
CROSS JOIN personnes p
WHERE p.email = 'nadia@mediatheque.example';

-- « Réparer son vélo » est complet (2 places) : Camille est en liste d'attente.
INSERT INTO inscriptions (atelier_id, personne_id, statut, inscrit_le)
SELECT a.id, p.id, i.statut, i.inscrit_le::timestamptz
FROM (VALUES
  ('Réparer son vélo', 'louis@exemple.example', 'confirmee', '2027-01-20 09:00 Europe/Paris'),
  ('Réparer son vélo', 'awa@exemple.example', 'confirmee', '2027-01-20 09:05 Europe/Paris'),
  ('Réparer son vélo', 'camille@exemple.example', 'en_attente', '2027-01-21 18:30 Europe/Paris'),
  ('Premiers pas sur un ordinateur', 'awa@exemple.example', 'confirmee', '2027-01-22 11:00 Europe/Paris')
) AS i (titre, email, statut, inscrit_le)
JOIN ateliers a ON a.titre = i.titre
JOIN personnes p ON p.email = i.email;
