import { useState, type SubmitEvent } from 'react'
import { EVENT_NAME_MAX_LENGTH } from '../../../shared/eventName'
import { useEditEvent } from '../hooks/useEditEvent'
import { ApiError } from '../../../api/ApiError'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Field } from '../../../shared/ui/Field'

const ERROR_MESSAGES: Record<string, string> = {
    VALIDATION_FAILED: 'Escribe un nombre para el evento.',
}

/** Renames the event. Organizer only: the server answers 403 to a moderator (RN-05). */
export default function EventNameForm({ eventId, name }: { eventId: string; name: string }) {
    const renaming = useEditEvent(eventId)
    const [saved, setSaved] = useState(false)
    const errorCode = renaming.error instanceof ApiError ? renaming.error.code : ''

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        setSaved(false)
        renaming.mutate({ name: String(new FormData(event.currentTarget).get('name')) }, { onSuccess: () => setSaved(true) })
    }

    return (
        <Card>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <Field
                    label="Nombre del evento"
                    name="name"
                    defaultValue={name}
                    required
                    maxLength={EVENT_NAME_MAX_LENGTH}
                    onChange={() => setSaved(false)}
                    error={renaming.isError ? ERROR_MESSAGES[errorCode] ?? 'No se pudo guardar el nombre. Intenta de nuevo.' : undefined}
                />
                <Button type="submit" disabled={renaming.isPending} fullWidth>
                    {renaming.isPending ? 'Guardando...' : 'Guardar nombre'}
                </Button>
                {saved && <p role="status" className="text-sm">Nombre guardado.</p>}
            </form>
        </Card>
    )
}
