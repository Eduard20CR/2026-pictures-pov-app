import type { SubmitEvent } from 'react'
import { useRenameEvent } from '../hooks/useRenameEvent'

// Organizer only: the server answers 403 to a moderator (RN-05).
export default function RenameEventForm({ eventId, name }: { eventId: string; name: string }) {
    const renaming = useRenameEvent(eventId)

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        renaming.mutate(String(new FormData(event.currentTarget).get('name')))
    }

    return (
        <section className="flex flex-col gap-3">
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                    Nombre del evento
                    <input name="name" defaultValue={name} required maxLength={100} className="rounded border px-3 py-2" />
                </label>

                <button
                    type="submit"
                    disabled={renaming.isPending}
                    className="self-start rounded border px-4 py-2 disabled:opacity-50"
                >
                    {renaming.isPending ? 'Guardando...' : 'Guardar nombre'}
                </button>
            </form>

            {renaming.isError && <p role="alert">No se pudo guardar el nombre. Intenta de nuevo.</p>}
            {renaming.isSuccess && <p role="status">Nombre guardado.</p>}
        </section>
    )
}
