import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useAdminEvent } from '../hooks/useAdminEvent'
import { useDeleteEvent } from '../hooks/useDeleteEvent'
import { useChangeEventStatus } from '../hooks/useChangeEventStatus'
import { useEditEvent } from '../hooks/useEditEvent'
import { useReassignEvent } from '../hooks/useReassignEvent'
import { useEventUsage } from '../hooks/useEventUsage'
import { ApiError } from '../../../api/ApiError'
import { EVENT_NAME_MAX_LENGTH } from '../../../shared/eventName'
import { IMAGES_PER_USER_MAX } from '../../../shared/imagesPerUser'
import { STATUS_LABELS, STATUS_TONES } from '../labels'
import { formatDeletedAt } from '../formatDeletedAt'
import { formatBytes } from '../../../shared/formatBytes'
import CopyEventLinkButton from '../../../shared/CopyEventLinkButton'
import { eventLink } from '../../../shared/eventLink'
import { Badge } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { Card, Stat } from '../../../shared/ui/Card'
import { Dialog } from '../../../shared/ui/Dialog'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { ErrorText } from '../../../shared/ui/ErrorText'
import { Field } from '../../../shared/ui/Field'
import { IconBadge, type IconName } from '../../../shared/ui/Icon'
import { PageLayout } from '../../../shared/ui/PageLayout'
import type { AdminEvent, ChangeableEventStatus } from '../types'

// Admin page of one event: its data, its photo usage and the actions on it (RF-ADM-03, RF-ADM-04, RF-ADM-08, RF-ADM-14, RF-ADM-16), read-only once Deleted (RF-ADM-15). Never its photos.
export default function ManageEventPage() {
    const { eventId = '' } = useParams()
    const event = useAdminEvent(eventId)
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
    const adminEvent = event.data
    const isDeleted = adminEvent?.status === 'DELETED'

    return (
        <PageLayout title={adminEvent?.name} backTo={isDeleted ? '/admin/events/deleted' : '/admin/events'}>
            {event.isPending && <p className="text-muted">Cargando evento...</p>}
            {event.isError && <Card><p role="alert">No se pudo cargar el evento. Intenta de nuevo.</p></Card>}
            {adminEvent === null && <EmptyState icon="calendar" title="Evento no encontrado" />}
            {adminEvent && (
                <>
                    {/* inert: while the dialog is open, nothing behind it takes focus or clicks. */}
                    <div inert={isConfirmingDelete} className="flex flex-col gap-5">
                        <div className="-mt-2 flex flex-wrap gap-2">
                            <Badge tone={STATUS_TONES[adminEvent.status]}>{STATUS_LABELS[adminEvent.status]}</Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                            <Stat icon="calendar" label="Fecha" value={<span className="text-lg">{adminEvent.eventDate}</span>} />
                            <Stat icon="camera" label="Fotos por dispositivo" value={adminEvent.imagesPerUser} />
                            <Stat icon="users" label="Invitados esperados"
                                  value={adminEvent.expectedGuests ?? <span className="text-lg">Sin definir</span>} />
                        </div>

                        <div className="grid gap-3 md:grid-cols-2">
                            <Fact icon="user" label="Organizador" value={adminEvent.organizerEmail ?? 'Sin organizador'} />
                            {isDeleted && adminEvent.deletedAt && (
                                <Fact icon="trash" label="Fecha de eliminación" value={formatDeletedAt(adminEvent.deletedAt)} />
                            )}
                        </div>

                        {!isDeleted && (
                            <div className="grid gap-4 lg:grid-cols-2">
                                <GuestLink publicCode={adminEvent.publicCode} />
                                <EventUsage eventId={adminEvent.id} />
                                <ChangeStatus eventId={adminEvent.id} status={adminEvent.status === 'OPEN' ? 'OPEN' : 'CLOSED'} />
                                <EditEvent event={adminEvent} />
                                <ReassignEvent eventId={adminEvent.id} />
                                <Card className="flex flex-col gap-3">
                                    <h2 className="text-lg font-bold">Eliminar evento</h2>
                                    <p className="text-sm text-muted">Se elimina para siempre, con todas sus fotos.</p>
                                    <Button variant="danger" onClick={() => setIsConfirmingDelete(true)} fullWidth>Eliminar evento</Button>
                                </Card>
                            </div>
                        )}
                    </div>

                    {isConfirmingDelete && <DeleteEventDialog event={adminEvent} onCancel={() => setIsConfirmingDelete(false)} />}
                </>
            )}
        </PageLayout>
    )
}

// A fact shown in full, never cut: an email must stay readable on a 360 px phone.
function Fact({ icon, label, value }: { icon: IconName, label: string, value: string }) {
    return (
        <Card className="flex items-center gap-3">
            <IconBadge name={icon} />
            <div className="min-w-0">
                <p className="font-semibold break-all">{value}</p>
                <p className="text-sm text-muted">{label}</p>
            </div>
        </Card>
    )
}

// The same guest link organizers and moderators copy (RF-ADM-16); a Deleted event has none, the guest page does not open it.
function GuestLink({ publicCode }: { publicCode: string }) {
    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Enlace para invitados</h2>
            <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm break-all">{eventLink(publicCode)}</p>
            <CopyEventLinkButton publicCode={publicCode} />
        </Card>
    )
}

// Counted only on click, and again on each click, to control costs (RF-ADM-08, RNF-COS-02).
function EventUsage({ eventId }: { eventId: string }) {
    const usage = useEventUsage()

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Uso de fotos</h2>
            {usage.data && (
                <p role="status" className="text-2xl font-extrabold">
                    {usage.data.photoCount.toLocaleString('es')} {usage.data.photoCount === 1 ? 'foto' : 'fotos'} · {formatBytes(usage.data.totalBytes)}
                </p>
            )}
            {usage.isError && <ErrorText>No se pudo calcular el uso. Intenta de nuevo.</ErrorText>}
            <Button variant="secondary" onClick={() => usage.mutate(eventId)} disabled={usage.isPending} fullWidth>
                Calcular uso
            </Button>
        </Card>
    )
}

// Reversible, so no confirmation, unlike delete.
function ChangeStatus({ eventId, status }: { eventId: string, status: ChangeableEventStatus }) {
    const changeStatus = useChangeEventStatus()
    const isOpen = status === 'OPEN'

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Subidas</h2>
            <p className="text-sm text-muted">
                {isOpen ? 'Los invitados pueden subir fotos.' : 'Los invitados no pueden subir fotos.'}
            </p>
            {changeStatus.isError && <ErrorText>No se pudo cambiar el estado. Intenta de nuevo.</ErrorText>}
            <Button
                variant="secondary"
                onClick={() => changeStatus.mutate({ eventId, status: isOpen ? 'CLOSED' : 'OPEN' })}
                disabled={changeStatus.isPending}
                fullWidth
            >
                {isOpen ? 'Cerrar subidas' : 'Reabrir subidas'}
            </Button>
        </Card>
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
        <Card>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <h2 className="text-lg font-bold">Editar datos</h2>
                <Field label="Nombre" name="name" defaultValue={event.name} required maxLength={EVENT_NAME_MAX_LENGTH} error={fieldErrors.name} />
                <Field label="Fecha" name="eventDate" type="date" defaultValue={event.eventDate} required error={fieldErrors.eventDate} />
                <Field label="Fotos por dispositivo" name="imagesPerUser" type="number" min={1} max={IMAGES_PER_USER_MAX}
                       defaultValue={event.imagesPerUser} required error={fieldErrors.imagesPerUser} />
                <Field label="Invitados esperados" name="expectedGuests" type="number" min={1}
                       defaultValue={event.expectedGuests ?? ''} error={fieldErrors.expectedGuests} />
                {editEvent.isError && !hasFieldErrors && <ErrorText>No se pudieron guardar los cambios. Intenta de nuevo.</ErrorText>}
                {editEvent.isSuccess && <p role="status" className="text-sm">Cambios guardados.</p>}
                <Button type="submit" disabled={editEvent.isPending} fullWidth>Guardar cambios</Button>
            </form>
        </Card>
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
        <Card>
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <h2 className="text-lg font-bold">Reasignar evento</h2>
                <p className="text-sm text-muted">El organizador actual pierde el acceso. El nuevo debe aceptar la invitación para ver el evento.</p>
                <Field label="Nuevo correo del organizador" name="organizerEmail" type="email" required maxLength={320} />
                {reassignEvent.isError && <ErrorText>{errorMessage}</ErrorText>}
                {reassignEvent.isSuccess && <p role="status" className="text-sm">Evento reasignado. Invitación pendiente.</p>}
                <Button type="submit" disabled={reassignEvent.isPending} fullWidth>Reasignar</Button>
            </form>
        </Card>
    )
}

// The admin must type the event name: a delete is final (RN-06).
function DeleteEventDialog({ event, onCancel }: { event: AdminEvent, onCancel: () => void }) {
    const [typedName, setTypedName] = useState('')
    const deleteEvent = useDeleteEvent()
    const navigate = useNavigate()
    const canDelete = typedName === event.name && !deleteEvent.isPending

    return (
        <Dialog
            title="Eliminar evento"
            icon="trash"
            description="Se eliminará para siempre: nadie podrá volver a verlo y sus fotos se borrarán. No se puede deshacer."
            onSubmit={(e) => {
                e.preventDefault()
                if (canDelete) deleteEvent.mutate(event.id, { onSuccess: () => navigate('/admin/events') })
            }}
            actions={<>
                <Button variant="secondary" onClick={onCancel}>Cancelar</Button>
                <Button type="submit" variant="danger" disabled={!canDelete}>Eliminar definitivamente</Button>
            </>}
        >
            <Field
                label={`Escribe el nombre del evento para confirmar: ${event.name}`}
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                autoFocus
            />
            {deleteEvent.isError && <ErrorText>No se pudo eliminar el evento. Intenta de nuevo.</ErrorText>}
        </Dialog>
    )
}
