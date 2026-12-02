import { useAcceptInvitation } from '../hooks/useAcceptInvitation'
import { usePendingInvitations } from '../hooks/usePendingInvitations'
import { ROLE_LABELS } from '../labels'
import { Button } from '../../../shared/ui/Button'
import { List, ListItem } from '../../../shared/ui/Card'
import { ErrorText } from '../../../shared/ui/ErrorText'

// Invitations for my verified email; hidden when there are none.
export default function PendingInvitations() {
    const invitations = usePendingInvitations()
    const accept = useAcceptInvitation()

    if (!invitations.data?.length) {
        return null
    }

    return (
        <section aria-labelledby="pending-invitations" className="flex flex-col gap-3">
            <h2 id="pending-invitations" className="text-lg font-bold">Invitaciones pendientes</h2>
            <List>
                {invitations.data.map((invitation) => (
                    <ListItem
                        key={invitation.id}
                        icon="shield"
                        title={invitation.eventName}
                        subtitle={ROLE_LABELS[invitation.role]}
                        trailing={
                            <Button onClick={() => accept.mutate(invitation.id)} disabled={accept.isPending}>
                                Aceptar
                            </Button>
                        }
                    />
                ))}
            </List>
            {accept.isError && <ErrorText>No se pudo aceptar la invitación. Intenta de nuevo.</ErrorText>}
        </section>
    )
}
