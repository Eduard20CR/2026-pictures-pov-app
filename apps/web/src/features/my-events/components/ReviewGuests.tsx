import { useEventGuests } from '../hooks/useEventGuests'

type Props = { eventId: string }

// The review's By guest tab: one group per device, names and counts only, so no photo loads (RF-ORG-12, RF-MOD-03).
export function ReviewGuests({ eventId }: Props) {
    const guests = useEventGuests(eventId)

    return (
        <>
            {guests.isPending && <p>Cargando invitados...</p>}
            {guests.isError && <p role="alert">No se pudieron cargar los invitados. Intenta de nuevo.</p>}
            {guests.data?.length === 0 && <p>Este evento aún no tiene fotos.</p>}

            <ul className="flex flex-col gap-2">
                {guests.data?.map((guest) => (
                    <li key={guest.guestId} className="rounded border p-3">
                        <h2 className="font-semibold">
                            {guest.name ?? 'Invitado desconocido'} · {guest.photoCount} {guest.photoCount === 1 ? 'foto' : 'fotos'}
                        </h2>
                    </li>
                ))}
            </ul>
        </>
    )
}
