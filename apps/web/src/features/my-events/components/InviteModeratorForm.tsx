import type { SubmitEvent } from 'react'
import { useInviteModerator } from '../hooks/useInviteModerator'
import { ApiError } from '../../../api/ApiError'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { Field } from '../../../shared/ui/Field'

const ERROR_MESSAGES: Record<string, string> = {
    INVITATION_ALREADY_EXISTS: 'Ese correo ya tiene una invitación a este evento.',
    VALIDATION_FAILED: 'Escribe un correo válido.',
}

// Organizer only: the server answers 403 to a moderator (RN-05).
export default function InviteModeratorForm({ eventId }: { eventId: string }) {
    const invite = useInviteModerator(eventId)

    const errorCode = invite.error instanceof ApiError ? invite.error.code : ''

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        const form = event.currentTarget
        invite.mutate(String(new FormData(form).get('email')), { onSuccess: () => form.reset() })
    }

    return (
        <Card className="flex flex-col gap-4">
            <h2 className="text-lg font-bold">Invitar moderador</h2>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
                <Field
                    label="Correo del moderador"
                    name="email"
                    type="email"
                    required
                    maxLength={320}
                    error={invite.isError ? ERROR_MESSAGES[errorCode] ?? 'No se pudo enviar la invitación. Intenta de nuevo.' : undefined}
                />

                <Button type="submit" disabled={invite.isPending} fullWidth>
                    {invite.isPending ? 'Invitando...' : 'Invitar moderador'}
                </Button>
            </form>

            {invite.data && (
                <p role="status" className="text-sm">
                    Invitación pendiente para <strong>{invite.data.email}</strong>.
                </p>
            )}
        </Card>
    )
}
