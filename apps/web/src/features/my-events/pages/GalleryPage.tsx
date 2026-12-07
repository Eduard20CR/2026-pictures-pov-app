import { useNavigate, useParams } from 'react-router'
import { Button } from '../../../shared/ui/Button'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { IconButton } from '../../../shared/ui/IconButton'
import { PhotoWall } from '../../../shared/ui/PhotoWall'
import { StatusScreen } from '../../../shared/ui/StatusScreen'
import { useGallery } from '../hooks/useGallery'
import { useMyEvent } from '../hooks/useMyEvent'

function toggleFullScreen() {
    if (document.fullscreenElement) {
        void document.exitFullscreen()
    } else {
        void document.documentElement.requestFullscreen()
    }
}

// Private page, outside the app layout: made to be shown on a screen at the event.
// The gallery (RF-ORG-24, RF-MOD-02): the latest visible photos, refreshed every P-15 by useGallery.
export default function GalleryPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const event = useMyEvent(id)
    const gallery = useGallery(id)
    const back = () => navigate(`/my-events/${id}`)
    // Outside the app layout there is no header: the error screens bring their own way out.
    const backButton = <Button variant="secondary" onClick={() => navigate('/my-events')}>Ir a mis eventos</Button>

    if (event.isPending || (event.data && gallery.isPending)) {
        return <StatusScreen title="Cargando galería" />
    }
    if (event.data === null) {
        return <StatusScreen icon="calendar" title="Evento no encontrado" action={backButton} />
    }
    if (event.isError || !event.data || (gallery.isError && gallery.photos.length === 0)) {
        return <StatusScreen icon="image" title="No se pudo cargar la galería" text="Intenta de nuevo." action={backButton} />
    }

    return (
        <main className="relative flex h-dvh flex-col bg-stone-950 text-white">
            <h1 className={gallery.photos.length > 0 ? 'sr-only' : 'px-4 pt-16 text-center text-3xl font-extrabold'}>{event.data.name}</h1>
            {gallery.photos.length > 0 ? (
                <PhotoWall photos={gallery.photos} label="Galería" />
            ) : (
                <div className="mx-auto w-full max-w-sm px-4 pt-6">
                    <EmptyState icon="image" title="Aún no hay fotos" text="Las fotos que suban los invitados aparecerán aquí." />
                </div>
            )}
            {/* Faint until pointed at, so they do not cover the photos on the big screen. */}
            <div className="absolute top-3 right-3 flex gap-2 opacity-40 transition-opacity hover:opacity-100 focus-within:opacity-100">
                {document.fullscreenEnabled && <IconButton icon="expand" onClick={toggleFullScreen} aria-label="Pantalla completa" />}
                <IconButton icon="close" onClick={back} aria-label="Salir de la galería" />
            </div>
        </main>
    )
}
