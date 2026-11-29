import { useState, type SubmitEvent } from 'react'
import { EVENT_NAME_MAX_LENGTH } from '../../../shared/eventName'
import { RenameEventError } from '../api/RenameEventError'
import { useRenameEvent } from '../hooks/useRenameEvent'

const ERROR_MESSAGES: Record<string, string> = {
    VALIDATION_FAILED: 'Escribe un nombre para el evento.',
}

/** The event name; the organizer edits it in place. Renaming is organizer only: the server answers 403 to a moderator (RN-05). */
export default function EventTitle({ eventId, name, canEdit }: { eventId: string; name: string; canEdit: boolean }) {
    const [editing, setEditing] = useState(false)
    const renaming = useRenameEvent(eventId)
    const errorCode = renaming.error instanceof RenameEventError ? renaming.error.code : ''

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        renaming.mutate(String(new FormData(event.currentTarget).get('name')), { onSuccess: () => setEditing(false) })
    }

    function cancel() {
        renaming.reset()
        setEditing(false)
    }

    if (!editing) {
        return (
            <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{name}</h1>
                {canEdit && (
                    <button type="button" onClick={() => setEditing(true)} className="rounded border px-2 py-1 text-sm">
                        Editar nombre
                    </button>
                )}
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label className="flex flex-col gap-1">
                Nombre del evento
                <input name="name" defaultValue={name} required maxLength={EVENT_NAME_MAX_LENGTH} autoFocus className="rounded border px-3 py-2" />
            </label>
            <div className="flex gap-2">
                <button type="button" onClick={cancel} className="rounded border px-4 py-2">
                    Cancelar
                </button>
                <button type="submit" disabled={renaming.isPending} className="rounded border px-4 py-2 disabled:opacity-50">
                    {renaming.isPending ? 'Guardando...' : 'Aceptar'}
                </button>
            </div>
            {renaming.isError && (
                <p role="alert">{ERROR_MESSAGES[errorCode] ?? 'No se pudo guardar el nombre. Intenta de nuevo.'}</p>
            )}
        </form>
    )
}
