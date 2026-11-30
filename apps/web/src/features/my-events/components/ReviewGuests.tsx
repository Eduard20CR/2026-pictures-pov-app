import { useState } from 'react'
import { displayGuestName } from '../../../shared/guestName'
import { useEventGuests } from '../hooks/useEventGuests'
import { useSetGuestBanned } from '../hooks/useSetGuestBanned'
import { useHideGuestImages } from '../hooks/useHideGuestImages'
import { ReviewPhotos } from './ReviewPhotos'

type Props = { eventId: string, isOrganizer: boolean }

// The review's By guest tab: one group per device, names and counts only (RF-ORG-12, RF-MOD-03).
// A group loads its photos only once expanded, so opening the tab loads none.
// Banning a device stops its uploads to this event only (RF-ORG-25, RF-MOD-08).
// Hide all hides a device's processed photos in one go (RF-ORG-19, RF-MOD-09).
export function ReviewGuests({ eventId, isOrganizer }: Props) {
    const guests = useEventGuests(eventId)
    const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set())
    const setBanned = useSetGuestBanned(eventId)
    const hideAll = useHideGuestImages(eventId)

    function ban(guestId: string, name: string) {
        if (window.confirm(`¿Banear a ${name}? Ya no podrá subir fotos a este evento; sus fotos se mantienen.`)) {
            setBanned.mutate({ guestId, banned: true })
        }
    }

    function toggle(guestId: string) {
        setExpanded((current) => {
            const next = new Set(current)
            if (!next.delete(guestId)) {
                next.add(guestId)
            }
            return next
        })
    }

    return (
        <>
            {guests.isPending && <p>Cargando invitados...</p>}
            {guests.isError && <p role="alert">No se pudieron cargar los invitados. Intenta de nuevo.</p>}
            {guests.data?.length === 0 && <p>Este evento aún no tiene fotos.</p>}
            {setBanned.isError && <p role="alert">No se pudo cambiar el baneo. Intenta de nuevo.</p>}
            {hideAll.isError && <p role="alert">No se pudieron ocultar las fotos. Intenta de nuevo.</p>}

            <ul className="flex flex-col gap-2">
                {guests.data?.map((guest) => {
                    const name = displayGuestName(guest.name)
                    const isExpanded = expanded.has(guest.guestId)
                    return (
                        <li key={guest.guestId} className="flex flex-col gap-2 rounded border p-3">
                            <div className="flex items-center gap-2">
                                <h2 className="flex-1 font-semibold">
                                    <button type="button" aria-expanded={isExpanded} onClick={() => toggle(guest.guestId)}
                                            className="w-full text-left">
                                        {name} · {guest.photoCount} {guest.photoCount === 1 ? 'foto' : 'fotos'}
                                    </button>
                                </h2>
                                {guest.banned && <span className="rounded border px-2 text-sm">Baneado</span>}
                                <button type="button" disabled={setBanned.isPending}
                                        aria-label={`${guest.banned ? 'Desbanear' : 'Banear'} a ${name}`}
                                        onClick={() => guest.banned
                                            ? setBanned.mutate({ guestId: guest.guestId, banned: false })
                                            : ban(guest.guestId, name)}>
                                    {guest.banned ? 'Desbanear' : 'Banear'}
                                </button>
                            </div>
                            {isExpanded && (
                                <ReviewPhotos eventId={eventId} isOrganizer={isOrganizer} label={`Fotos de ${name}`}
                                              emptyText="Este invitado ya no tiene fotos."
                                              guestId={guest.guestId} />
                            )}
                            {isExpanded && guest.photoCount > 0 && (
                                <button type="button" disabled={hideAll.isPending}
                                        aria-label={`Ocultar todas las fotos de ${name}`}
                                        onClick={() => hideAll.mutate(guest.guestId)}
                                        className="self-end rounded border px-3 py-1 text-sm">
                                    Ocultar todas
                                </button>
                            )}
                        </li>
                    )
                })}
            </ul>
        </>
    )
}
