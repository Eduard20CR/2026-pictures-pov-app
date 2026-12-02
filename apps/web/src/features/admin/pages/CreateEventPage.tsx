import { useCreateEvent } from '../hooks/useCreateEvent'
import type { SubmitEvent } from 'react'
import { EVENT_NAME_MAX_LENGTH } from '../../../shared/eventName'
import { ApiError } from '../../../api/ApiError'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { ErrorText } from '../../../shared/ui/ErrorText'
import { Field } from '../../../shared/ui/Field'
import { PageLayout } from '../../../shared/ui/PageLayout'

// Admin page: creates an Open event with an OWNER invitation for the organizer's email.
export default function CreateEventPage() {
    const createEvent = useCreateEvent()

    const fieldErrors = createEvent.error instanceof ApiError
        ? createEvent.error.fieldErrors
        : {}
    const hasFieldErrors = Object.keys(fieldErrors).length > 0

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        createEvent.mutate({
            name: String(form.get('name')),
            eventDate: String(form.get('eventDate')),
            organizerEmail: String(form.get('organizerEmail')),
        })
    }

    return (
        <PageLayout
            title="Crear evento"
            backTo="/admin/events"
            bottomAction={(
                <Button type="submit" form="create-event" disabled={createEvent.isPending} big>
                    {createEvent.isPending ? 'Creando...' : 'Crear evento'}
                </Button>
            )}
        >
            <Card>
                <form id="create-event" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    <Field label="Nombre" name="name" required maxLength={EVENT_NAME_MAX_LENGTH} error={fieldErrors.name} />
                    <Field label="Fecha" name="eventDate" type="date" required error={fieldErrors.eventDate} />
                    <Field label="Correo del organizador" name="organizerEmail" type="email" required error={fieldErrors.organizerEmail} />

                    {createEvent.isError && !hasFieldErrors && <ErrorText>No se pudo crear el evento. Intenta de nuevo.</ErrorText>}
                    {createEvent.data && (
                        <p role="status" className="text-sm">
                            Evento creado y abierto. Código: <strong className="break-all">{createEvent.data.publicCode}</strong>
                        </p>
                    )}
                </form>
            </Card>
        </PageLayout>
    )
}
