import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAdminEvent } from '../hooks/useAdminEvent'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useChangeEventStatus } from '../hooks/useChangeEventStatus'
import { STATUS_LABELS } from '../labels'
import type { AdminEvent } from '../types'

// Admin page of one event: its data and the actions on it (RF-ADM-04, RF-ADM-14). Never its photos.
export default function ManageEventPage() {
    const { eventId = '' } = useParams()
    const event = useAdminEvent(eventId)

    return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4">
            <Link to="/admin/events" className="self-start text-sm underline">
                Volver a Eventos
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
                    </dl>
                    <ChangeStatus eventId={event.data.id} status={event.data.status} />
                    <DeleteEvent eventId={event.data.id} name={event.data.name} />
                </>
            )}
        </main>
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
