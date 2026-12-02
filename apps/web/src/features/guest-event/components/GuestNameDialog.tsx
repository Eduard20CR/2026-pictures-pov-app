import { type SubmitEvent, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../../../api/ApiError'
import { GUEST_NAME_MAX_LENGTH } from '../../../shared/guestName'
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
    // A saved name implies the terms were accepted, so only a first name asks for them (RF-INV-12).
    const asksTerms = currentName === null
    const [termsAccepted, setTermsAccepted] = useState(false)

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        saving.mutate(String(new FormData(event.currentTarget).get('name')), { onSuccess: onSaved })
    }

    return (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/50 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby="guest-name-title"
                onSubmit={handleSubmit}
                className="flex w-full max-w-sm flex-col gap-3 rounded bg-white p-4 text-black"
            >
                <h2 id="guest-name-title" className="text-xl font-bold">¿Cómo te llamas?</h2>
                <p className="text-sm">Así los organizadores sabrán quién tomó tus fotos.</p>
                <label className="flex flex-col gap-1">
                    Tu nombre
                    <input
                        name="name"
                        defaultValue={currentName ?? ''}
                        required
                        maxLength={GUEST_NAME_MAX_LENGTH}
                        autoFocus
                        className="rounded border px-3 py-2"
                    />
                </label>
                {asksTerms && (
                    <label className="flex items-start gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            className="mt-1"
                        />
                        {/* New tab: leaving the page would lose the upload list. */}
                        <span>
                            Acepto los{' '}
                            <Link to="/terms" target="_blank" className="underline">términos de uso</Link>
                            {' '}y leí el{' '}
                            <Link to="/privacy" target="_blank" className="underline">aviso de privacidad</Link>
                        </span>
                    </label>
                )}
                <div className="flex justify-end gap-2">
                    {onCancel && (
                        <button type="button" onClick={onCancel} className="rounded border px-4 py-2">
                            Cancelar
                        </button>
                    )}
                    <button type="submit" disabled={saving.isPending || (asksTerms && !termsAccepted)} className="rounded border px-4 py-2 disabled:opacity-50">
                        {saving.isPending ? 'Guardando...' : 'Continuar'}
                    </button>
                </div>
                {saving.isError && (
                    <p role="alert">
                        {errorCode === 'VALIDATION_FAILED'
                            ? `Escribe un nombre de hasta ${GUEST_NAME_MAX_LENGTH} caracteres.`
                            : 'No se pudo guardar tu nombre. Intenta de nuevo.'}
                    </p>
                )}
            </form>
        </div>
    )
}
