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
import { PHOTO_RETENTION_DAYS } from '../../../shared/retention'

function GuestEventPage() {
    const { publicCode = '' } = useParams()
    const { data: event, isPending, error } = useGuestEvent(publicCode)
    const { data: quota } = useUploadQuota(publicCode)
    const { data: guestName, isPending: isNamePending } = useGuestName(publicCode)
    const { data: ban } = useGuestBan(publicCode)
    const [changingName, setChangingName] = useState(false)
    const { uploadItems, addFiles, retryItem, removeItem } = useUploadQueue(publicCode)

    if (isPending) {
        return <p className="p-4 text-center">Cargando...</p>
    }

    if (error) {
        return <p className="p-4 text-center">No pudimos cargar el evento. Intenta de nuevo.</p>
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
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4">
            {/* inert: while the dialog is open, nothing behind it takes focus or clicks. */}
            <div inert={dialogOpen} className="flex flex-col gap-4">
                <h1 className="text-3xl font-bold" style={{ color: event.color }}>
                    {event.name}
                </h1>
                <p>{event.eventDate}</p>
                {quota && !banned && (
                    <p>
                        Te quedan {quota.remaining} de {quota.limit} fotos.
                    </p>
                )}

                {name !== null && (
                    <p className="flex flex-wrap items-center gap-2">
                        Subes fotos como {name}
                        <button type="button" onClick={() => setChangingName(true)} className="rounded border px-2 py-1 text-sm">
                            Cambiar nombre
                        </button>
                    </p>
                )}

                {banned && <p role="alert">{GUEST_BANNED_MESSAGE}</p>}

                <UploadList items={uploadItems} onRetry={retryItem} onRemove={removeItem} />

                <PhotoPicker
                    color={event.color}
                    disabled={banned || isUploading || remaining === 0 || name === null}
                    onSelect={addFiles}
                />

                {/* Right below the upload button so a phone shows it without scrolling. */}
                <p className="text-center text-sm">
                    🔒 Solo los organizadores de este evento verán tus fotos. Se borran {PHOTO_RETENTION_DAYS} días
                    después del evento.{' '}
                    {/* New tab: leaving the page would lose the upload list. */}
                    <Link to="/privacy" target="_blank" className="underline">
                        Más info
                    </Link>
                </p>
            </div>

            {dialogOpen && (
                <GuestNameDialog
                    publicCode={publicCode}
                    currentName={name}
                    onCancel={askingName ? undefined : () => setChangingName(false)}
                    onSaved={() => setChangingName(false)}
                />
            )}
        </main>
    )
}

export default GuestEventPage
