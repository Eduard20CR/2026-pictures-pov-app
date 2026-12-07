import { useState } from 'react'
import { Button } from '../Button'
import { Dialog } from '../Dialog'
import { EmptyState } from '../EmptyState'
import { IconButton } from '../IconButton'
import { GALLERY_STYLES, type GalleryStyle } from './styles'
import type { WallPhoto } from './types'

type Props = {
    /** The event name: the page title, shown when there are no photos yet. */
    title: string
    photos: WallPhoto[]
    style: GalleryStyle
    onStyleChange: (style: GalleryStyle) => void
    onExit: () => void
}

function toggleFullScreen() {
    if (document.fullscreenElement) {
        void document.exitFullscreen()
    } else {
        void document.documentElement.requestFullscreen()
    }
}

/** The whole gallery screen, made to be shown at the event: the photos in the chosen style over a dark stage, and faint controls. */
export function GalleryScreen({ title, photos, style, onStyleChange, onExit }: Props) {
    const [picking, setPicking] = useState(false)
    const { Component } = GALLERY_STYLES.find((option) => option.value === style) ?? GALLERY_STYLES[0]

    return (
        <main className="relative flex h-dvh flex-col overflow-hidden bg-stone-950 text-white">
            {/* inert: while the picker is open, nothing behind it takes focus or clicks. */}
            <div inert={picking} className="flex min-h-0 flex-1 flex-col">
                <h1 className={photos.length > 0 ? 'sr-only' : 'px-4 pt-16 text-center text-3xl font-extrabold'}>{title}</h1>
                {photos.length > 0 ? (
                    // Keyed by style: a new style starts from its own beginning.
                    <Component key={style} photos={photos} label="Galería" />
                ) : (
                    <div className="mx-auto w-full max-w-sm px-4 pt-6">
                        <EmptyState icon="image" title="Aún no hay fotos" text="Las fotos que suban los invitados aparecerán aquí." />
                    </div>
                )}
                {/* Faint until pointed at, so they do not cover the photos on the big screen. */}
                <div className="absolute top-3 right-3 z-10 flex gap-2 opacity-40 transition-opacity hover:opacity-100 focus-within:opacity-100">
                    <IconButton icon="layers" onClick={() => setPicking(true)} aria-label="Estilo" />
                    {document.fullscreenEnabled && <IconButton icon="expand" onClick={toggleFullScreen} aria-label="Pantalla completa" />}
                    <IconButton icon="close" onClick={onExit} aria-label="Salir de la galería" />
                </div>
            </div>

            {picking && (
                <Dialog title="Estilo de la galería" icon="layers"
                        actions={<Button variant="secondary" onClick={() => setPicking(false)}>Cerrar</Button>}>
                    <div className="flex flex-col gap-2">
                        {GALLERY_STYLES.map((option) => (
                            <Button key={option.value} fullWidth aria-pressed={option.value === style}
                                    variant={option.value === style ? 'primary' : 'secondary'}
                                    onClick={() => {
                                        onStyleChange(option.value)
                                        setPicking(false)
                                    }}>
                                {option.label}
                            </Button>
                        ))}
                    </div>
                </Dialog>
            )}
        </main>
    )
}
