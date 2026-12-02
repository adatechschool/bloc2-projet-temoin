-- Requêtes avancées sur la base des ateliers (séquence 11).
-- À lancer avec : psql -d ateliers -f api/db/requetes-avancees.sql

-- 1. Jointures multiples : qui est inscrit à quoi, et qui a créé l'atelier.
SELECT a.titre, p.nom AS personne, i.statut, b.nom AS creatrice
FROM inscriptions i
JOIN ateliers a ON a.id = i.atelier_id
JOIN personnes p ON p.id = i.personne_id
JOIN personnes b ON b.id = a.cree_par
ORDER BY a.debut, i.inscrit_le;

-- 2. Agrégation : taux de remplissage de chaque atelier (y compris ceux sans inscription).
SELECT a.titre,
       a.places,
       COUNT(i.personne_id) FILTER (WHERE i.statut = 'confirmee') AS confirmees,
       ROUND(100.0 * COUNT(i.personne_id) FILTER (WHERE i.statut = 'confirmee') / a.places) AS taux_pct
FROM ateliers a
LEFT JOIN inscriptions i ON i.atelier_id = a.id
GROUP BY a.id
ORDER BY taux_pct DESC;

-- 3. Sous-requête : les ateliers complets.
SELECT titre
FROM ateliers a
WHERE a.places <= (
  SELECT COUNT(*) FROM inscriptions i
  WHERE i.atelier_id = a.id AND i.statut = 'confirmee'
);

-- 4. CTE et fonction de fenêtre : la position de chaque personne dans la liste d'attente.
WITH attente AS (
  SELECT i.atelier_id, i.personne_id, i.inscrit_le,
         ROW_NUMBER() OVER (PARTITION BY i.atelier_id ORDER BY i.inscrit_le) AS position
  FROM inscriptions i
  WHERE i.statut = 'en_attente'
)
SELECT a.titre, p.nom, attente.position
FROM attente
JOIN ateliers a ON a.id = attente.atelier_id
JOIN personnes p ON p.id = attente.personne_id
ORDER BY a.titre, attente.position;
