/**
 * Fonctions métier sur les créneaux d'atelier.
 * Fonctions « pures » : elles ne lisent ni la base ni le réseau, donc elles se testent facilement.
 */

/** Calcule l'heure de fin d'un atelier à partir de son début et de sa durée en minutes. */
export function calculerFin(debut: Date, dureeMinutes: number): Date {
  if (!Number.isInteger(dureeMinutes) || dureeMinutes <= 0) {
    throw new RangeError('La durée doit être un nombre entier de minutes, supérieur à 0.');
  }
  return new Date(debut.getTime() + dureeMinutes * 60_000);
}

/** Indique si un atelier a déjà commencé à la date `maintenant`. */
export function estCommence(debut: Date, maintenant: Date = new Date()): boolean {
  return debut.getTime() <= maintenant.getTime();
}

/**
 * Formate un créneau lisible en français, par exemple :
 * « mercredi 3 février 2027, 14 h 00 – 15 h 30 ».
 */
export function formaterCreneau(debut: Date, dureeMinutes: number): string {
  const fin = calculerFin(debut, dureeMinutes);
  const jour = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Paris',
  }).format(debut);
  return `${jour}, ${formaterHeure(debut)} – ${formaterHeure(fin)}`;
}

function formaterHeure(date: Date): string {
  const parties = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Paris',
  }).formatToParts(date);
  const heure = parties.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = parties.find((p) => p.type === 'minute')?.value ?? '00';
  return `${heure} h ${minute}`;
}
