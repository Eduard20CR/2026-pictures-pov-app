import { useEffect, useRef, useState } from 'react'
import { displayGuestName } from '../../../shared/guestName'
import { useImageViewUrl } from '../hooks/useImageViewUrl'
import type { ReviewImage } from '../types'

/** Horizontal distance, in pixels, that counts as a swipe. */
const SWIPE_MIN_PX = 50

type Props = {
    eventId: string
    photos: ReviewImage[]
    index: number
    onIndexChange: (index: number) => void
    onClose: () => void
}

/** One photo at full size with who uploaded it, and next and previous by arrow key, button or swipe (RF-ORG-11, RF-MOD-02). */
export function PhotoViewer({ eventId, photos, index, onIndexChange, onClose }: Props) {
    const photo = photos[index]
    const original = useImageViewUrl(eventId, photo.id)
    const hasPrevious = index > 0
    const hasNext = index < photos.length - 1
    const touchStartX = useRef<number | null>(null)
    const closeButton = useRef<HTMLButtonElement>(null)
    // Per photo: its link was just replaced, or failed even after that.
    const [linkState, setLinkState] = useState<Record<string, 'replaced' | 'broken'>>({})
    const isBroken = original.isError || linkState[photo.id] === 'broken'

    // The link may expire while the viewer is open (P-12): ask for a new one; if that one fails too, give up.
    const onImageError = () => {
        if (linkState[photo.id] === 'replaced') {
            setLinkState({ ...linkState, [photo.id]: 'broken' })
            return
        }
        setLinkState({ ...linkState, [photo.id]: 'replaced' })
        original.refetch()
    }

    // A link that loaded may expire later and be replaced again.
    const onImageLoad = () => {
        if (linkState[photo.id] === 'replaced') {
            setLinkState(Object.fromEntries(Object.entries(linkState).filter(([id]) => id !== photo.id)))
        }
    }

    const previous = () => hasPrevious && onIndexChange(index - 1)
    const next = () => hasNext && onIndexChange(index + 1)

    useEffect(() => {
        closeButton.current?.focus()
    }, [])

    // Re-subscribed every render, so the handler always sees the current photo.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft') previous()
            if (event.key === 'ArrowRight') next()
            if (event.key === 'Escape') onClose()
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    return (
        <div role="dialog" aria-modal="true" aria-label={`Foto ${index + 1} de ${photos.length}`}
             className="fixed inset-0 z-50 flex flex-col bg-black/90 text-white"
             onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }}
             onTouchEnd={(event) => {
                 if (touchStartX.current === null) return
                 const distance = event.changedTouches[0].clientX - touchStartX.current
                 touchStartX.current = null
                 if (distance <= -SWIPE_MIN_PX) next()
                 if (distance >= SWIPE_MIN_PX) previous()
             }}>
            {/* Counter left, uploader centered, close right. */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 p-2">
                <span className="text-sm">{index + 1} / {photos.length}{photo.hidden && ' · Oculta'}</span>
                <span className="max-w-[50vw] truncate rounded-full bg-white/20 px-3 py-1 text-sm font-semibold">
                    {displayGuestName(photo.guestName)}
                </span>
                <button ref={closeButton} type="button" onClick={onClose} className="justify-self-end rounded px-3 py-1 text-sm font-semibold">
                    Cerrar
                </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center p-2">
                {original.isPending && <p>Cargando foto...</p>}
                {isBroken && <p role="alert">No se pudo cargar la foto. Intenta de nuevo.</p>}
                {original.data && !isBroken && (
                    <img src={original.data} alt={`Foto ${index + 1}`} onError={onImageError} onLoad={onImageLoad}
                         className="max-h-full max-w-full object-contain" />
                )}
            </div>
            <div className="flex justify-between p-2">
                <button type="button" onClick={previous} disabled={!hasPrevious}
                        className="rounded px-3 py-1 text-sm font-semibold disabled:opacity-40">
                    Anterior
                </button>
                <button type="button" onClick={next} disabled={!hasNext}
                        className="rounded px-3 py-1 text-sm font-semibold disabled:opacity-40">
                    Siguiente
                </button>
            </div>
        </div>
    )
}
