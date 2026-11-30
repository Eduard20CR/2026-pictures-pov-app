import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAdminEvent } from '../hooks/useAdminEvent'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useChangeEventStatus } from '../hooks/useChangeEventStatus'
import { useEditEvent } from '../hooks/useEditEvent'
import { useReassignEvent } from '../hooks/useReassignEvent'
import { useEventUsage } from '../hooks/useEventUsage'
import { ApiError } from '../../../api/ApiError'
import { EVENT_NAME_MAX_LENGTH } from '../../../shared/eventName'
import { IMAGES_PER_USER_MAX } from '../../../shared/imagesPerUser'
import { STATUS_LABELS } from '../labels'
import { formatDeletedAt } from '../formatDeletedAt'
import { formatBytes } from '../../../shared/formatBytes'
import type { AdminEvent } from '../types'

// Admin page of one event: its data, its photo usage and the actions on it (RF-ADM-03, RF-ADM-04, RF-ADM-08, RF-ADM-14), read-only once Deleted (RF-ADM-15). Never its photos.
export default function ManageEventPage() {
    const { eventId = '' } = useParams()
    const event = useAdminEvent(eventId)
    const isDeleted = event.data?.status === 'DELETED'
    const backLink = isDeleted
        ? { to: '/admin/events/deleted', label: 'Volver a Eventos eliminados' }
        : { to: '/admin/events', label: 'Volver a Eventos' }

    return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4">
            <Link to={backLink.to} className="self-start text-sm underline">
                {backLink.label}
            </Link>

            {event.isPending && <p>Cargando evento...</p>}
            {event.isError && <p role="alert">No se pudo cargar el evento. Intenta de nuevo.</p>}
            {event.data === null && <h1 className="text-2xl font-bold">Evento no encontrado</h1>}
            {event.data && (
                <>
                    <h1 className="text-2xl font-bold">{event.data.name}</h1>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                        <dt className="font-semibold">Fecha</dt>
                        <dd>{event.data.eventDate}</dd>
                        <dt className="font-semibold">Estado</dt>
                        <dd>{STATUS_LABELS[event.data.status]}</dd>
                        <dt className="font-semibold">Organizador</dt>
                        <dd>{event.data.organizerEmail ?? 'Sin organizador'}</dd>
                        {isDeleted && <DeletedEventData event={event.data} />}
                    </dl>
                    {!isDeleted && (
                        <>
                            <EventUsage eventId={event.data.id} />
                            <EditEvent event={event.data} />
                            <ReassignEvent eventId={event.data.id} />
                            <ChangeStatus eventId={event.data.id} status={event.data.status} />
                            <DeleteEvent eventId={event.data.id} name={event.data.name} />
                        </>
                    )}
                </>
            )}
        </main>
    )
}

// A Deleted event is read-only (RF-ADM-15): the data its forms would show, plus when it was deleted.
function DeletedEventData({ event }: { event: AdminEvent }) {
    return (
        <>
            <dt className="font-semibold">Límite de fotos</dt>
            <dd>{event.imagesPerUser}</dd>
            <dt className="font-semibold">Invitados esperados</dt>
            <dd>{event.expectedGuests ?? 'Sin definir'}</dd>
            <dt className="font-semibold">Fecha de eliminación</dt>
            <dd>{event.deletedAt && formatDeletedAt(event.deletedAt)}</dd>
        </>
    )
}

// Counted only on click, and again on each click, to control costs (RF-ADM-08, RNF-COS-02).
function EventUsage({ eventId }: { eventId: string }) {
    const usage = useEventUsage()

    return (
        <section className="flex flex-col gap-3 rounded border p-4">
            <h2 className="text-lg font-semibold">Uso de fotos</h2>
            {usage.data && (
                <p role="status">
                    {usage.data.photoCount.toLocaleString('es')} {usage.data.photoCount === 1 ? 'foto' : 'fotos'} · {formatBytes(usage.data.totalBytes)}
                </p>
            )}
            {usage.isError && <p role="alert">No se pudo calcular el uso. Intenta de nuevo.</p>}
            <button
                onClick={() => usage.mutate(eventId)}
                disabled={usage.isPending}
                className="self-start rounded border px-4 py-2 disabled:opacity-50"
            >
                Calcular uso
            </button>
        </section>
    )
}

// Sends every editable field; an empty expected guests clears it.
function EditEvent({ event }: { event: AdminEvent }) {
    const editEvent = useEditEvent()
    const fieldErrors = editEvent.error instanceof ApiError ? editEvent.error.fieldErrors : {}
    const hasFieldErrors = Object.keys(fieldErrors).length > 0

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const expectedGuests = String(form.get('expectedGuests')).trim()
        editEvent.mutate({
            eventId: event.id,
            body: {
                name: String(form.get('name')),
                eventDate: String(form.get('eventDate')),
                imagesPerUser: Number(form.get('imagesPerUser')),
                expectedGuests: expectedGuests === '' ? null : Number(expectedGuests),
            },
        })
    }

    return (
        <section className="flex flex-col gap-3 rounded border p-4">
            <h2 className="text-lg font-semibold">Editar datos</h2>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                    Nombre
                    <input name="name" defaultValue={event.name} required maxLength={EVENT_NAME_MAX_LENGTH} className="rounded border px-3 py-2" />
                    {fieldErrors.name && <span role="alert" className="text-sm text-red-600">{fieldErrors.name}</span>}
                </label>
                <label className="flex flex-col gap-1">
                    Fecha
                    <input name="eventDate" type="date" defaultValue={event.eventDate} required className="rounded border px-3 py-2" />
                    {fieldErrors.eventDate && <span role="alert" className="text-sm text-red-600">{fieldErrors.eventDate}</span>}
                </label>
                <label className="flex flex-col gap-1">
                    Fotos por dispositivo
                    <input name="imagesPerUser" type="number" min={1} max={IMAGES_PER_USER_MAX} defaultValue={event.imagesPerUser} required className="rounded border px-3 py-2" />
                    {fieldErrors.imagesPerUser && <span role="alert" className="text-sm text-red-600">{fieldErrors.imagesPerUser}</span>}
                </label>
                <label className="flex flex-col gap-1">
                    Invitados esperados
                    <input name="expectedGuests" type="number" min={1} defaultValue={event.expectedGuests ?? ''} className="rounded border px-3 py-2" />
                    {fieldErrors.expectedGuests && <span role="alert" className="text-sm text-red-600">{fieldErrors.expectedGuests}</span>}
                </label>
                {editEvent.isError && !hasFieldErrors && <p role="alert">No se pudieron guardar los cambios. Intenta de nuevo.</p>}
                {editEvent.isSuccess && <p role="status">Cambios guardados.</p>}
                <button type="submit" disabled={editEvent.isPending} className="self-start rounded border px-4 py-2 disabled:opacity-50">
                    Guardar cambios
                </button>
            </form>
        </section>
    )
}

const REASSIGN_ERRORS: Record<string, string> = {
    INVITATION_ALREADY_EXISTS: 'Ese correo ya es moderador del evento. Quítalo como moderador antes de reasignar.',
    VALIDATION_FAILED: 'Escribe un correo válido.',
}

// The previous organizer loses access at once; the new email must accept its invitation (RF-AUT-05).
function ReassignEvent({ eventId }: { eventId: string }) {
    const reassignEvent = useReassignEvent()
    const errorMessage = (reassignEvent.error instanceof ApiError && REASSIGN_ERRORS[reassignEvent.error.code])
        || 'No se pudo reasignar el evento. Intenta de nuevo.'

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        reassignEvent.mutate({ eventId, organizerEmail: String(form.get('organizerEmail')).trim() })
    }

    return (
        <section className="flex flex-col gap-3 rounded border p-4">
            <h2 className="text-lg font-semibold">Reasignar evento</h2>
            <p className="text-sm">El organizador actual pierde el acceso. El nuevo debe aceptar la invitación para ver el evento.</p>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                    Nuevo correo del organizador
                    <input name="organizerEmail" type="email" required maxLength={320} className="rounded border px-3 py-2" />
                </label>
                {reassignEvent.isError && <p role="alert">{errorMessage}</p>}
                {reassignEvent.isSuccess && <p role="status">Evento reasignado. Invitación pendiente.</p>}
                <button type="submit" disabled={reassignEvent.isPending} className="self-start rounded border px-4 py-2 disabled:opacity-50">
                    Reasignar
                </button>
            </form>
        </section>
    )
}

// Reversible, so no confirmation, unlike delete.
function ChangeStatus({ eventId, status }: { eventId: string, status: AdminEvent['status'] }) {
    const changeStatus = useChangeEventStatus()

    if (status === 'DELETED') {
        return null
    }
    const isOpen = status === 'OPEN'

    return (
        <>
            {changeStatus.isError && <p role="alert">No se pudo cambiar el estado. Intenta de nuevo.</p>}
            <button
                onClick={() => changeStatus.mutate({ eventId, status: isOpen ? 'CLOSED' : 'OPEN' })}
                disabled={changeStatus.isPending}
                className="self-start rounded border px-4 py-2 disabled:opacity-50"
            >
                {isOpen ? 'Cerrar subidas' : 'Reabrir subidas'}
            </button>
        </>
    )
}

// The admin must type the event name: a delete is final (RN-06).
function DeleteEvent({ eventId, name }: { eventId: string, name: string }) {
    const [isConfirming, setIsConfirming] = useState(false)
    const [typedName, setTypedName] = useState('')
    const deleteEvent = useDeleteEvent()
    const navigate = useNavigate()

    if (!isConfirming) {
        return (
            <button onClick={() => setIsConfirming(true)} className="self-start rounded border border-red-600 px-4 py-2 text-red-600">
                Eliminar evento
            </button>
        )
    }

    return (
        <section className="flex flex-col gap-2 rounded border border-red-600 p-4">
            <p>Se eliminará para siempre: nadie podrá volver a verlo y sus fotos se borrarán. No se puede deshacer.</p>
            <label className="flex flex-col gap-1">
                Escribe el nombre del evento para confirmar: <strong>{name}</strong>
                <input
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    className="rounded border px-2 py-1"
                />
            </label>
            {deleteEvent.isError && <p role="alert">No se pudo eliminar el evento. Intenta de nuevo.</p>}
            <div className="flex gap-2">
                <button
                    onClick={() => deleteEvent.mutate(eventId, { onSuccess: () => navigate('/admin/events') })}
                    disabled={typedName !== name || deleteEvent.isPending}
                    className="rounded bg-red-600 px-4 py-2 text-white disabled:opacity-50"
                >
                    Eliminar definitivamente
                </button>
                <button onClick={() => { setIsConfirming(false); setTypedName('') }} className="rounded border px-4 py-2">
                    Cancelar
                </button>
            </div>
        </section>
    )
}
