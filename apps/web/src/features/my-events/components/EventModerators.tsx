import { useModerators } from '../hooks/useModerators'
import { useRemoveModerator } from '../hooks/useRemoveModerator'
import { INVITATION_STATUS_LABELS } from '../labels'

// Organizer only: the server answers 403 to a moderator (RN-05).
export default function EventModerators({ eventId }: { eventId: string }) {
    const moderators = useModerators(eventId)
    const remove = useRemoveModerator(eventId)

    function handleRemove(invitationId: string, email: string) {
        if (window.confirm(`¿Quitar a ${email}? Perderá el acceso al evento.`)) {
            remove.mutate(invitationId)
        }
    }

    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-xl font-semibold">Moderadores</h2>

            {moderators.isPending && <p>Cargando moderadores...</p>}
            {moderators.isError && <p role="alert">No se pudieron cargar los moderadores. Intenta de nuevo.</p>}
            {moderators.data?.length === 0 && <p>Aún no hay moderadores.</p>}
            {moderators.data && moderators.data.length > 0 && (
                <ul className="flex flex-col gap-2">
                    {moderators.data.map((moderator) => (
                        <li key={moderator.id} className="flex flex-wrap items-center gap-2">
                            <span>{moderator.email}</span>
                            <span className="text-sm">({INVITATION_STATUS_LABELS[moderator.status]})</span>
                            <button
                                type="button"
                                disabled={remove.isPending}
                                aria-label={`Quitar ${moderator.email}`}
                                onClick={() => handleRemove(moderator.id, moderator.email)}
                                className="rounded border px-2 py-1 text-sm disabled:opacity-50"
                            >
                                Quitar
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {remove.isError && <p role="alert">No se pudo quitar al moderador. Intenta de nuevo.</p>}
        </section>
    )
}
