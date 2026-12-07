import { useState } from 'react'
import { eventLink } from './eventLink'
import { Button } from './ui/Button'
import type { ButtonVariant } from './ui/buttonClasses'
import { Icon } from './ui/Icon'

type CopyState = 'idle' | 'copied' | 'failed'

const LABELS: Record<CopyState, string> = {
    idle: 'Copiar enlace',
    copied: 'Enlace copiado',
    failed: 'No se pudo copiar',
}

// Copies the public guest link of the event (RF-ORG-02, RF-MOD-05, RF-ADM-16).
export default function CopyEventLinkButton({ publicCode, variant = 'primary', fullWidth = false }: {
    publicCode: string
    variant?: ButtonVariant
    fullWidth?: boolean
}) {
    const [state, setState] = useState<CopyState>('idle')

    function handleCopy() {
        const link = eventLink(publicCode)
        // navigator.clipboard is undefined outside a secure context (e.g. plain HTTP on a LAN IP).
        const copied = navigator.clipboard?.writeText(link) ?? Promise.reject(new Error('CLIPBOARD_UNAVAILABLE'))
        copied.then(
            () => setState('copied'),
            () => setState('failed'),
        )
    }

    return (
        <Button variant={variant} onClick={handleCopy} fullWidth={fullWidth}>
            <Icon name={state === 'copied' ? 'check' : 'link'} />
            {LABELS[state]}
        </Button>
    )
}
