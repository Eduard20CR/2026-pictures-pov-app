import { type ReactNode, useEffect, useId, useRef } from 'react'
import { IconButton } from './IconButton'

type Props = {
    title: string
    onClose: () => void
    /** Fills a white square card, the largest that fits the screen without scrolling; a tap outside it closes the dialog. */
    children: ReactNode
}

/** Whole-screen view of one square thing (e.g. a QR code to scan) over a dark backdrop; closes by button, Escape or a tap outside. */
export function FullScreenDialog({ title, onClose, children }: Props) {
    const titleId = useId()
    const closeButton = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        closeButton.current?.focus()
    }, [])

    // Re-subscribed every render, so the handler always calls the current onClose.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && onClose()
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    })

    return (
        <div role="dialog" aria-modal="true" aria-labelledby={titleId} onClick={onClose}
             className="fixed inset-0 z-50 flex flex-col bg-stone-950/90 text-white">
            <div className="flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3">
                <h2 id={titleId} className="min-w-0 text-xl font-extrabold break-words">{title}</h2>
                <IconButton ref={closeButton} icon="close" onClick={onClose} aria-label="Cerrar" />
            </div>
            {/* The free space below the title, whatever its length, as a size container for the square card. */}
            <div className="mx-4 mb-[max(1rem,env(safe-area-inset-bottom))] grid min-h-0 flex-1 place-items-center [container-type:size]">
                <div onClick={(event) => event.stopPropagation()}
                     className="aspect-square w-[min(100cqw,100cqh)] rounded-3xl bg-white p-4 text-ink">
                    {children}
                </div>
            </div>
        </div>
    )
}
