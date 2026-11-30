/** Longest guest name, as the API's GuestNameService.NAME_MAX_LENGTH; the generated types do not carry it. */
export const GUEST_NAME_MAX_LENGTH = 40

/** How a guest is shown in the review: the name their device gave, or an unknown guest if none (RF-INV-06). */
export function displayGuestName(name: string | null): string {
    return name ?? 'Invitado desconocido'
}
