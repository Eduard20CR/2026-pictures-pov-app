import { useEffect, useRef, useState } from 'react'
import { displayGuestName } from '../../../shared/guestName'
import { useImageViewUrl } from '../hooks/useImageViewUrl'
import type { ReviewImage } from '../types'
import { Button } from '../../../shared/ui/Button'
import { Icon } from '../../../shared/ui/Icon'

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
             className="fixed inset-0 z-50 flex flex-col bg-stone-950/95 text-white"
             onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }}
             onTouchEnd={(event) => {
                 if (touchStartX.current === null) return
                 const distance = event.changedTouches[0].clientX - touchStartX.current
                 touchStartX.current = null
                 if (distance <= -SWIPE_MIN_PX) next()
                 if (distance >= SWIPE_MIN_PX) previous()
             }}>
            {/* Counter left, uploader centered, close right. */}
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                <span className="text-sm font-semibold">{index + 1} / {photos.length}{photo.hidden && ' · Oculta'}</span>
                <span className="max-w-[45vw] truncate rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">
                    {displayGuestName(photo.guestName)}
                </span>
                <button ref={closeButton} type="button" onClick={onClose} aria-label="Cerrar"
                        className="grid h-11 w-11 place-items-center justify-self-end rounded-full bg-white text-ink shadow-card">
                    <Icon name="close" />
                </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center px-2">
                {original.isPending && <p className="text-sm text-stone-300">Cargando foto...</p>}
                {isBroken && <p role="alert" className="rounded-2xl bg-white px-4 py-3 text-sm text-red-700">No se pudo cargar la foto. Intenta de nuevo.</p>}
                {original.data && !isBroken && (
                    <img src={original.data} alt={`Foto ${index + 1}`} onError={onImageError} onLoad={onImageLoad}
                         className="max-h-full max-w-full rounded-2xl object-contain" />
                )}
            </div>
            {/* Within thumb reach; each button takes half the width. */}
            <div className="flex gap-2 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] [&>*]:flex-1">
                <Button variant="secondary" onClick={previous} disabled={!hasPrevious}>
                    <Icon name="back" />
                    Anterior
                </Button>
                <Button variant="secondary" onClick={next} disabled={!hasNext}>
                    Siguiente
                    <Icon name="chevron" />
                </Button>
            </div>
        </div>
    )
}
