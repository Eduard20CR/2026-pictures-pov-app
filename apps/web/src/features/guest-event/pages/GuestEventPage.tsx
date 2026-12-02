import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { PhotoPicker } from '../components/PhotoPicker'
import { useGuestEvent } from '../hooks/useGuestEvent'
import { useUploadQuota } from '../hooks/useUploadQuota'
import { useUploadQueue } from '../hooks/useUploadQueue'
import { GUEST_BANNED_MESSAGE, UploadList } from '../components/UploadList'
import { EventStatusScreen } from '../components/EventStatusScreen'
import { GuestNameDialog } from '../components/GuestNameDialog'
import { useGuestName } from '../hooks/useGuestName'
import { useGuestBan } from '../hooks/useGuestBan'
import { AccentScope } from '../../../shared/ui/AccentScope'
import { IconButton } from '../../../shared/ui/IconButton'
import { HeroCard, HeroStat } from '../../../shared/ui/HeroCard'
import { formatEventDate } from '../../../shared/eventDate'
import { ErrorText } from '../../../shared/ui/ErrorText'
import { Icon } from '../../../shared/ui/Icon'
import { PageLayout } from '../../../shared/ui/PageLayout'

function GuestEventPage() {
    const { publicCode = '' } = useParams()
    const { data: event, isPending, error } = useGuestEvent(publicCode)
    const { data: quota } = useUploadQuota(publicCode)
    const { data: guestName, isPending: isNamePending } = useGuestName(publicCode)
    const { data: ban } = useGuestBan(publicCode)
    const [changingName, setChangingName] = useState(false)
    const { uploadItems, addFiles, retryItem, removeItem } = useUploadQueue(publicCode)

    if (isPending) {
        return (
            <PageLayout tone="guest">
                <p className="text-center text-muted">Cargando...</p>
            </PageLayout>
        )
    }

    if (error) {
        return (
            <PageLayout tone="guest">
                <ErrorText>No pudimos cargar el evento. Intenta de nuevo.</ErrorText>
            </PageLayout>
        )
    }

    if (event === null) {
        return (
            <EventStatusScreen
                title="Evento no encontrado"
                text="Revisa el enlace o vuelve a escanear el código QR."
            />
        )
    }

    if (event === 'closed') {
        return (
            <EventStatusScreen
                title="Este evento ya cerró"
                text="Ya no se reciben fotos. ¡Gracias por participar!"
            />
        )
    }

    const remaining = quota?.remaining ?? 0
    const name = guestName?.name ?? null
    // Required: a guest without a name cannot upload (RF-INV-06).
    // A failed lookup asks too: saving the name tells whether the server is reachable.
    // Banned (RN-11): the guest cannot upload, so there is no point asking for a name.
    const banned = ban?.banned ?? false
    const askingName = !isNamePending && name === null && !banned
    const dialogOpen = askingName || changingName
    const isUploading = uploadItems.some(
        (item) => item.status === 'waiting' || item.status === 'uploading',
    )

    return (
        <AccentScope color={event.color}>
            {/* inert: while the dialog is open, nothing behind it takes focus or clicks. */}
            <div inert={dialogOpen} className="contents">
                <PageLayout
                    tone="guest"
                    // Fixed at the bottom: a guest with a name starts uploading with one tap (RNF-USA-03).
                    bottomAction={
                        <div className="flex flex-col gap-2">
                            {/* Right above the main action, always in view. */}
                            <p className="flex items-center justify-center gap-1.5 text-sm text-muted">
                                <Icon name="lock" className="h-4 w-4" />
                                {/* New tab: leaving the page would lose the upload list. */}
                                <Link to="/privacy" target="_blank" className="underline">
                                    Acerca de la privacidad
                                </Link>
                            </p>
                            <PhotoPicker
                                disabled={banned || isUploading || remaining === 0 || name === null}
                                onSelect={addFiles}
                            />
                        </div>
                    }
                >
                    {name !== null && (
                        <div className="flex items-center gap-2">
                            <p className="min-w-0 flex-1 truncate text-xl font-bold">Hola, {name} 👋</p>
                            {/* Small, next to the name it changes: the hero card stays on the photos left. */}
                            <IconButton icon="edit" size="sm" aria-label="Cambiar nombre" onClick={() => setChangingName(true)} />
                        </div>
                    )}

                    <HeroCard eyebrow={formatEventDate(event.eventDate)} title={event.name}>
                        {quota && !banned && <HeroStat value={quota.remaining} label={`fotos disponibles de ${quota.limit}`} />}
                    </HeroCard>

                    {banned && <ErrorText>{GUEST_BANNED_MESSAGE}</ErrorText>}

                    <UploadList items={uploadItems} onRetry={retryItem} onRemove={removeItem} />
                </PageLayout>
            </div>

            {dialogOpen && (
                <GuestNameDialog
                    publicCode={publicCode}
                    currentName={name}
                    onCancel={askingName ? undefined : () => setChangingName(false)}
                    onSaved={() => setChangingName(false)}
                />
            )}
        </AccentScope>
    )
}

export default GuestEventPage
