import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../../api/ApiError'
import { GUEST_NAME_MAX_LENGTH } from '../../../shared/guestName'
import { Button } from '../../../shared/ui/Button'
import { Dialog } from '../../../shared/ui/Dialog'
import { ErrorText } from '../../../shared/ui/ErrorText'
import { Checkbox, Field } from '../../../shared/ui/Field'
import { useSaveGuestName } from '../hooks/useGuestName'

type Props = {
    publicCode: string
    currentName: string | null
    /** Absent while the guest has no name: the dialog cannot be dismissed (RF-INV-06). */
    onCancel?: () => void
    onSaved: () => void
}

/** Asks the guest for their name so the organizer knows who uploaded each photo. */
export function GuestNameDialog({ publicCode, currentName, onCancel, onSaved }: Props) {
    const saving = useSaveGuestName(publicCode)
    const errorCode = saving.error instanceof ApiError ? saving.error.code : ''
    const invalidName = saving.isError && errorCode === 'VALIDATION_FAILED'
    // A saved name implies the terms were accepted, so only a first name asks for them (RF-INV-12).
    const asksTerms = currentName === null
    const [termsAccepted, setTermsAccepted] = useState(false)

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        saving.mutate(String(new FormData(event.currentTarget).get('name')), { onSuccess: onSaved })
    }

    return (
        <Dialog
            title="¿Cómo te llamas?"
            description="Así los organizadores sabrán quién tomó tus fotos."
            icon="user"
            onSubmit={handleSubmit}
            actions={
                <>
                    {onCancel && (
                        <Button variant="secondary" onClick={onCancel}>
                            Cancelar
                        </Button>
                    )}
                    <Button type="submit" disabled={saving.isPending || (asksTerms && !termsAccepted)}>
                        {saving.isPending ? 'Guardando...' : 'Continuar'}
                    </Button>
                </>
            }
        >
            <Field
                label="Tu nombre"
                name="name"
                defaultValue={currentName ?? ''}
                required
                maxLength={GUEST_NAME_MAX_LENGTH}
                autoFocus
                error={invalidName ? `Escribe un nombre de hasta ${GUEST_NAME_MAX_LENGTH} caracteres.` : undefined}
            />
            {asksTerms && (
                <Checkbox checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)}>
                    {/* New tab: leaving the page would lose the upload list. */}
                    Acepto los{' '}
                    <Link to="/terms" target="_blank" className="underline">términos de uso</Link>
                    {' '}y leí el{' '}
                    <Link to="/privacy" target="_blank" className="underline">aviso de privacidad</Link>
                </Checkbox>
            )}
            {saving.isError && !invalidName && <ErrorText>No se pudo guardar tu nombre. Intenta de nuevo.</ErrorText>}
        </Dialog>
    )
}
