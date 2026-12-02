import { useSearchParams } from 'react-router'
import Pager from '../components/Pager'
import { formatDeletedAt } from '../formatDeletedAt'
import { useDeletedEvents } from '../hooks/useDeletedEvents'
import { Card, List, ListItem } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageLayout } from '../../../shared/ui/PageLayout'

// Admin page: Deleted events, newest deletion first, 20 per page (RF-ADM-15). Never their photos.
export default function DeletedEventsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page') ?? '0')
    const events = useDeletedEvents(page)

    function goToPage(newPage: number) {
        setSearchParams({ page: String(newPage) })
    }

    return (
        <PageLayout title="Eventos eliminados" backTo="/admin/events">
            {events.isPending && <p className="text-muted">Cargando eventos eliminados...</p>}
            {events.isError && <Card><p role="alert">No se pudieron cargar los eventos eliminados.</p></Card>}
            {events.data && (events.data.items.length === 0 ? (
                <EmptyState icon="trash" title="No hay eventos eliminados." />
            ) : (
                <>
                    <List label="Eventos eliminados">
                        {events.data.items.map((event) => (
                            <ListItem
                                key={event.id}
                                icon="calendar"
                                title={event.name}
                                // Two lines, each cut with an ellipsis on a narrow phone.
                                subtitle={<>
                                    {event.eventDate} · {event.organizerEmail ?? 'Sin organizador'}
                                    <br />
                                    Eliminado el {formatDeletedAt(event.deletedAt)}
                                </>}
                                to={`/admin/events/${event.id}`}
                            />
                        ))}
                    </List>
                    <Pager page={page} totalPages={events.data.totalPages} onPageChange={goToPage} />
                </>
            ))}
        </PageLayout>
    )
}
