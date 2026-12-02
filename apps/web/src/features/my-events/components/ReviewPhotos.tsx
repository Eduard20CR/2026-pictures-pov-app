import { useEffect, useState } from 'react'
import { useReviewImages } from '../hooks/useReviewImages'
import { useDownloadImage } from '../hooks/useDownloadImage'
import { useSetImageHidden } from '../hooks/useSetImageHidden'
import { useDeleteImage } from '../hooks/useDeleteImage'
import { PhotoViewer } from './PhotoViewer'
import { Badge } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { IconButton } from '../../../shared/ui/IconButton'
import { ErrorText } from '../../../shared/ui/ErrorText'

// label names the grid and emptyText says it has no photos; guestId limits it to one device's photos (RF-ORG-12), so the viewer moves only among them.
type Props = { eventId: string, isOrganizer: boolean, label: string, emptyText: string, guestId?: string }

// The review's photos, hidden ones included (RF-ORG-10, RF-MOD-02): every photo in All, one guest's in By guest.
export function ReviewPhotos({ eventId, isOrganizer, label, emptyText, guestId }: Props) {
    const photos = useReviewImages(eventId, guestId)
    const items = photos.data?.pages.flatMap((page) => page.items) ?? []
    // Only processed photos have an original to show; the viewer moves among them.
    const viewable = items.filter((photo) => photo.thumbnailUrl)
    const [openPhotoId, setOpenPhotoId] = useState<string | null>(null)
    const openIndex = viewable.findIndex((photo) => photo.id === openPhotoId)
    const { hasNextPage, isFetchingNextPage, fetchNextPage } = photos
    const atLastLoadedPhoto = openIndex >= 0 && openIndex === viewable.length - 1

    // So the viewer never dead-ends while the event has more photos.
    useEffect(() => {
        if (atLastLoadedPhoto && hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
        }
    }, [atLastLoadedPhoto, hasNextPage, isFetchingNextPage, fetchNextPage])
    const downloadImage = useDownloadImage(eventId)
    // Organizer and moderator alike (RF-ORG-16, RF-ORG-17, RF-MOD-06).
    const setHidden = useSetImageHidden(eventId)
    const deletePhoto = useDeleteImage(eventId)

    return (
        <>
            {photos.isPending && <p className="text-muted">Cargando fotos...</p>}
            {photos.isError && <ErrorText>No se pudieron cargar las fotos. Intenta de nuevo.</ErrorText>}
            {downloadImage.isError && <ErrorText>No se pudo descargar la foto. Intenta de nuevo.</ErrorText>}
            {setHidden.isError && <ErrorText>No se pudo cambiar la foto. Intenta de nuevo.</ErrorText>}
            {deletePhoto.isError && <ErrorText>No se pudo eliminar la foto. Intenta de nuevo.</ErrorText>}
            {photos.data && items.length === 0 && <p className="text-muted">{emptyText}</p>}

            <ul aria-label={label} className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {items.map((photo, index) => (
                    <li key={photo.id} className="relative aspect-square overflow-hidden rounded-2xl bg-stone-200">
                        {photo.thumbnailUrl ? (
                            <button type="button" onClick={() => setOpenPhotoId(photo.id)}
                                    aria-label={`Ver foto ${index + 1}`} className="h-full w-full">
                                <img src={photo.thumbnailUrl} alt={`Foto ${index + 1}`} loading="lazy"
                                     className={`h-full w-full object-cover ${photo.hidden ? 'opacity-50' : ''}`} />
                            </button>
                        ) : (
                            <span className="flex h-full items-center justify-center p-1 text-center text-xs text-muted">
                                Procesando foto
                            </span>
                        )}
                        {photo.hidden && (
                            <span className="absolute left-1.5 top-1.5"><Badge>Oculta</Badge></span>
                        )}
                        {/* 36 px each, so three fit on a tile of a 360 px screen's 3-column grid. */}
                        <IconButton size="sm" icon={photo.hidden ? 'eye' : 'eyeOff'} disabled={setHidden.isPending}
                                    onClick={() => setHidden.mutate({ imageId: photo.id, hidden: !photo.hidden })}
                                    aria-label={`${photo.hidden ? 'Mostrar' : 'Ocultar'} foto ${index + 1}`}
                                    className="absolute bottom-1.5 left-1.5" />
                        {isOrganizer && photo.thumbnailUrl && (
                            <IconButton size="sm" icon="download" onClick={() => downloadImage.mutate(photo.id)}
                                        aria-label={`Descargar foto ${index + 1}`}
                                        className="absolute bottom-1.5 right-1.5" />
                        )}
                        {isOrganizer && photo.thumbnailUrl && (
                            <IconButton size="sm" icon="trash" danger disabled={deletePhoto.isPending}
                                        onClick={() => {
                                            if (window.confirm('¿Eliminar esta foto? No se puede deshacer.')) {
                                                deletePhoto.mutate(photo.id)
                                            }
                                        }}
                                        aria-label={`Eliminar foto ${index + 1}`}
                                        className="absolute right-1.5 top-1.5" />
                        )}
                    </li>
                ))}
            </ul>

            {openIndex >= 0 && (
                <PhotoViewer eventId={eventId} photos={viewable} index={openIndex}
                             onIndexChange={(index) => setOpenPhotoId(viewable[index].id)}
                             onClose={() => setOpenPhotoId(null)} />
            )}

            {photos.hasNextPage && (
                <Button variant="secondary" onClick={() => photos.fetchNextPage()} disabled={photos.isFetchingNextPage}
                        className="self-center">
                    {photos.isFetchingNextPage ? 'Cargando...' : 'Cargar más fotos'}
                </Button>
            )}
        </>
    )
}
