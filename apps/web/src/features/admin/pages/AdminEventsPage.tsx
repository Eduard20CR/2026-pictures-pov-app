import { Link, useSearchParams } from 'react-router'
import Pager from '../components/Pager'
import { useAllEvents } from '../hooks/useAllEvents'
import { STATUS_LABELS, STATUS_TONES } from '../labels'
import CopyEventLinkButton from '../../../shared/CopyEventLinkButton'
import { Badge } from '../../../shared/ui/Badge'
import { buttonClasses } from '../../../shared/ui/buttonClasses'
import { Card, List, ListItem } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { Icon } from '../../../shared/ui/Icon'
import { PageLayout } from '../../../shared/ui/PageLayout'

// Admin page: every event on the platform, newest event date first, 20 per page, each with its guest link (RF-ADM-16).
// Deleted events are not listed here, so none shows a copy button.
export default function AdminEventsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page') ?? '0')
    const events = useAllEvents(page)

    function goToPage(newPage: number) {
        setSearchParams({ page: String(newPage) })
    }

    return (
        <PageLayout
            title="Eventos"
            bottomAction={(
                <Link to="/admin/events/new" className={buttonClasses('primary', false, true)}>
                    <Icon name="plus" />
                    Crear evento
                </Link>
            )}
        >
            {events.isPending && <p className="text-muted">Cargando eventos...</p>}
            {events.isError && <Card><p role="alert">No se pudieron cargar los eventos.</p></Card>}
            {events.data && (events.data.items.length === 0 ? (
                <EmptyState icon="calendar" title="Todavía no hay eventos." />
            ) : (
                <>
                    <List label="Eventos">
                        {events.data.items.map((event) => (
                            <ListItem
                                key={event.id}
                                icon="calendar"
                                title={event.name}
                                subtitle={`${event.eventDate} · ${event.organizerEmail ?? 'Sin organizador'}`}
                                trailing={<Badge tone={STATUS_TONES[event.status]}>{STATUS_LABELS[event.status]}</Badge>}
                                to={`/admin/events/${event.id}`}
                                action={<CopyEventLinkButton publicCode={event.publicCode} variant="secondary" fullWidth={false} />}
                            />
                        ))}
                    </List>
                    <Pager page={page} totalPages={events.data.totalPages} onPageChange={goToPage} />
                </>
            ))}

            <List label="Más">
                <ListItem icon="trash" title="Eventos eliminados" to="/admin/events/deleted" />
                <ListItem icon="users" title="Usuarios" to="/admin/users" />
            </List>
        </PageLayout>
    )
}
