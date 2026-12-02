const FORMAT = new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/** "2026-12-20" → "dom, 20 dic 2026". The event date has no time, so it is read as UTC. */
export function formatEventDate(isoDate: string): string {
    return FORMAT.format(new Date(isoDate))
}
