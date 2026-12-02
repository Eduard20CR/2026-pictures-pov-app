import { useCurrentUser } from '../../auth/hooks/useCurrentUser'
import PendingInvitations from '../components/PendingInvitations'
import { useMyEvents } from '../hooks/useMyEvents'
import { ROLE_LABELS, STATUS_LABELS, STATUS_TONES } from '../labels'
import { Badge } from '../../../shared/ui/Badge'
import { Card, List, ListItem } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageLayout } from '../../../shared/ui/PageLayout'

// Private page: RequireAuth guarantees there is a session here.
// Events where I hold an Accepted invitation, newest event date first, no pagination. Start of the flow (#376).
export default function MyEventsPage() {
    const currentUser = useCurrentUser()
    const events = useMyEvents()

    return (
        <PageLayout title="Mis eventos">
            <PendingInvitations />

            {events.isPending && <p className="text-muted">Cargando eventos...</p>}
            {events.isError && <Card><p role="alert">No se pudieron cargar tus eventos. Intenta de nuevo.</p></Card>}
            {events.data && (events.data.length === 0 ? (
                <EmptyState icon="calendar" title="Aún no tienes eventos" text="Aparecerán aquí cuando un administrador te asigne uno o aceptes una invitación." />
            ) : (
                <List label="Mis eventos">
                    {events.data.map((event) => (
                        <ListItem
                            key={event.id}
                            icon="calendar"
                            title={event.name}
                            subtitle={`${event.eventDate} · ${ROLE_LABELS[event.role]}`}
                            trailing={<Badge tone={STATUS_TONES[event.status]}>{STATUS_LABELS[event.status]}</Badge>}
                            to={`/my-events/${event.id}`}
                        />
                    ))}
                </List>
            ))}

            {currentUser.data && <p className="truncate text-sm text-muted">Sesión iniciada como {currentUser.data.email}</p>}
        </PageLayout>
    )
}
