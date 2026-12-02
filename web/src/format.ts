export function formaterDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Paris',
  }).format(new Date(iso));
}

export function formaterDuree(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m}`;
}

export function libellePlaces(placesRestantes: number): string {
  if (placesRestantes <= 0) return "Complet · inscription en liste d'attente";
  return placesRestantes === 1 ? 'Plus qu’une place' : `${placesRestantes} places restantes`;
}
