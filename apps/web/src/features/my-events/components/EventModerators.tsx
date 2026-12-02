import { useModerators } from '../hooks/useModerators'
import { useRemoveModerator } from '../hooks/useRemoveModerator'
import { INVITATION_STATUS_LABELS } from '../labels'
import { Badge } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { Card, List, ListItem } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'

// Organizer only: the server answers 403 to a moderator (RN-05).
export default function EventModerators({ eventId }: { eventId: string }) {
    const moderators = useModerators(eventId)
    const remove = useRemoveModerator(eventId)

    function handleRemove(invitationId: string, email: string) {
        if (window.confirm(`¿Quitar a ${email}? Perderá el acceso al evento.`)) {
            remove.mutate(invitationId)
        }
    }

    return (
        <section className="flex flex-col gap-3">
            {moderators.isPending && <p className="text-muted">Cargando moderadores...</p>}
            {moderators.isError && <Card><p role="alert">No se pudieron cargar los moderadores. Intenta de nuevo.</p></Card>}
            {moderators.data?.length === 0 && (
                <EmptyState icon="users" title="Aún no hay moderadores" text="Invita a alguien de confianza para que te ayude a revisar las fotos." />
            )}
            {moderators.data && moderators.data.length > 0 && (
                <List label="Moderadores">
                    {moderators.data.map((moderator) => (
                        <ListItem
                            key={moderator.id}
                            icon="user"
                            title={moderator.email}
                            subtitle={
                                <Badge tone={moderator.status === 'ACCEPTED' ? 'success' : 'warning'}>
                                    {INVITATION_STATUS_LABELS[moderator.status]}
                                </Badge>
                            }
                            trailing={
                                <Button
                                    variant="danger"
                                    disabled={remove.isPending}
                                    aria-label={`Quitar ${moderator.email}`}
                                    onClick={() => handleRemove(moderator.id, moderator.email)}
                                >
                                    Quitar
                                </Button>
                            }
                        />
                    ))}
                </List>
            )}

            {remove.isError && <Card><p role="alert">No se pudo quitar al moderador. Intenta de nuevo.</p></Card>}
        </section>
    )
}
