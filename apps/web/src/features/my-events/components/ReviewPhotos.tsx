import { useEffect, useState } from 'react'
import { useReviewImages } from '../hooks/useReviewImages'
import { useDownloadImage } from '../hooks/useDownloadImage'
import { useSetImageHidden } from '../hooks/useSetImageHidden'
import { useDeleteImage } from '../hooks/useDeleteImage'
import { PhotoViewer } from './PhotoViewer'

// label names the grid; guestId limits it to one device's photos (RF-ORG-12), so the viewer moves only among them.
type Props = { eventId: string, isOrganizer: boolean, label: string, guestId?: string }

// The review's photos, hidden ones included (RF-ORG-10, RF-MOD-02): every photo in All, one guest's in By guest.
export function ReviewPhotos({ eventId, isOrganizer, label, guestId }: Props) {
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
            {photos.isPending && <p>Cargando fotos...</p>}
            {photos.isError && <p role="alert">No se pudieron cargar las fotos. Intenta de nuevo.</p>}
            {downloadImage.isError && <p role="alert">No se pudo descargar la foto. Intenta de nuevo.</p>}
            {setHidden.isError && <p role="alert">No se pudo cambiar la foto. Intenta de nuevo.</p>}
            {deletePhoto.isError && <p role="alert">No se pudo eliminar la foto. Intenta de nuevo.</p>}
            {photos.data && items.length === 0 && <p>{guestId ? 'Este invitado ya no tiene fotos.' : 'Este evento aún no tiene fotos.'}</p>}

            <ul aria-label={label} className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
                {items.map((photo, index) => (
                    <li key={photo.id} className="relative aspect-square overflow-hidden rounded bg-gray-200">
                        {photo.thumbnailUrl ? (
                            <button type="button" onClick={() => setOpenPhotoId(photo.id)}
                                    aria-label={`Ver foto ${index + 1}`} className="h-full w-full">
                                <img src={photo.thumbnailUrl} alt={`Foto ${index + 1}`} loading="lazy"
                                     className="h-full w-full object-cover" />
                            </button>
                        ) : (
                            <span className="flex h-full items-center justify-center p-1 text-center text-xs text-gray-600">
                                Procesando foto
                            </span>
                        )}
                        {photo.hidden && (
                            <span className="absolute left-1 top-1 rounded bg-black/75 px-1.5 py-0.5 text-xs font-semibold text-white">
                                Oculta
                            </span>
                        )}
                        <button type="button" disabled={setHidden.isPending}
                                onClick={() => setHidden.mutate({ imageId: photo.id, hidden: !photo.hidden })}
                                aria-label={`${photo.hidden ? 'Mostrar' : 'Ocultar'} foto ${index + 1}`}
                                className="absolute bottom-1 left-1 rounded bg-white/90 px-1.5 py-0.5 text-xs font-semibold">
                            {photo.hidden ? 'Mostrar' : 'Ocultar'}
                        </button>
                        {isOrganizer && photo.thumbnailUrl && (
                            <button type="button" onClick={() => downloadImage.mutate(photo.id)}
                                    aria-label={`Descargar foto ${index + 1}`}
                                    className="absolute bottom-1 right-1 rounded bg-white/90 px-1.5 py-0.5 text-xs font-semibold">
                                Descargar
                            </button>
                        )}
                        {isOrganizer && photo.thumbnailUrl && (
                            <button type="button" disabled={deletePhoto.isPending}
                                    onClick={() => {
                                        if (window.confirm('¿Eliminar esta foto? No se puede deshacer.')) {
                                            deletePhoto.mutate(photo.id)
                                        }
                                    }}
                                    aria-label={`Eliminar foto ${index + 1}`}
                                    className="absolute right-1 top-1 rounded bg-white/90 px-1.5 py-0.5 text-xs font-semibold text-red-700">
                                Eliminar
                            </button>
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
                <button type="button" onClick={() => photos.fetchNextPage()} disabled={photos.isFetchingNextPage}
                        className="self-center rounded border px-3 py-1 text-sm">
                    {photos.isFetchingNextPage ? 'Cargando...' : 'Cargar más fotos'}
                </button>
            )}
        </>
    )
}
