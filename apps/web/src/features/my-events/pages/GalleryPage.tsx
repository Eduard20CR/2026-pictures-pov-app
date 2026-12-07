import { useNavigate, useParams } from 'react-router'
import { Button } from '../../../shared/ui/Button'
import { GalleryScreen } from '../../../shared/ui/gallery/GalleryScreen'
import { StatusScreen } from '../../../shared/ui/StatusScreen'
import { useGallery } from '../hooks/useGallery'
import { useGalleryStyle } from '../hooks/useGalleryStyle'
import { useMyEvent } from '../hooks/useMyEvent'

// Private page, outside the app layout: made to be shown on a screen at the event.
// The gallery (RF-ORG-24, RF-MOD-02): the latest visible photos, refreshed every P-15 by useGallery, in the style chosen here.
export default function GalleryPage() {
    const { id = '' } = useParams()
    const navigate = useNavigate()
    const event = useMyEvent(id)
    const gallery = useGallery(id)
    const [style, setStyle] = useGalleryStyle(id)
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
        <GalleryScreen title={event.data.name} photos={gallery.photos} style={style} onStyleChange={setStyle}
                       onExit={() => navigate(`/my-events/${id}`)} />
    )
}
