import { z } from 'zod';

// Messages d'erreur de validation en français.
z.config(z.locales.fr());

/**
 * Schémas de validation des données qui arrivent dans l'API.
 * Ce qui vient de l'extérieur n'est jamais fiable : on vérifie avant d'utiliser.
 */

export const schemaId = z.coerce
  .number({ error: "L'identifiant doit être un nombre." })
  .int()
  .positive();

export const schemaParamsAtelier = z.object({ id: schemaId });
export const schemaParamsInscription = z.object({ id: schemaId, personneId: schemaId });

const champsAtelier = {
  titre: z.string().trim().min(1, 'Le titre est obligatoire.').max(120),
  description: z.string().trim().min(1, 'La description est obligatoire.').max(2000),
  debut: z.iso
    .datetime({ offset: true, error: 'Indique une date et une heure valides.' })
    .transform((texte) => new Date(texte)),
  dureeMinutes: z
    .int()
    .positive()
    .max(8 * 60),
  places: z.int().positive().max(200),
  lieu: z.string().trim().min(1).max(120),
};

export const schemaNouvelAtelier = z.object(champsAtelier);

export const schemaModificationAtelier = z
  .object({
    ...champsAtelier,
    // null retire la version FALC publiée.
    descriptionFalc: z.string().trim().min(1).max(800).nullable(),
  })
  .partial()
  .refine((valeur) => Object.keys(valeur).length > 0, 'Aucun champ à modifier.');

const email = z.email('Adresse e-mail invalide.').trim().toLowerCase().max(200);

export const schemaCreationCompte = z.object({
  nom: z.string().trim().min(1, 'Le nom est obligatoire.').max(120),
  email,
  motDePasse: z
    .string()
    .min(12, 'Le mot de passe doit faire au moins 12 caractères.')
    .max(72, 'Le mot de passe doit faire au plus 72 caractères.'),
});

export const schemaConnexion = z.object({
  email,
  motDePasse: z.string().min(1, 'Le mot de passe est obligatoire.'),
});
