import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useMyEvent } from '../hooks/useMyEvent'
import { useReviewImages } from '../hooks/useReviewImages'
import { useDownloadImage } from '../hooks/useDownloadImage'
import { useSetImageHidden } from '../hooks/useSetImageHidden'
import { useDeleteImage } from '../hooks/useDeleteImage'
import { PhotoViewer } from '../components/PhotoViewer'

// Private page: RequireAuth guarantees there is a session here.
// The review: every photo of the event, hidden ones included (RF-ORG-10, RF-MOD-02).
export default function ReviewPage() {
    const { id = '' } = useParams()
    const event = useMyEvent(id)
    const photos = useReviewImages(id)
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
    const downloadImage = useDownloadImage(id)
    // Organizer and moderator alike (RF-ORG-16, RF-ORG-17, RF-MOD-06).
    const setHidden = useSetImageHidden(id)
    const deletePhoto = useDeleteImage(id)
    // Downloading and deleting are the organizer's only (RN-05); a photo still processing can be neither yet.
    const isOrganizer = event.data?.role === 'OWNER'

    return (
        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-4">
            <Link to={`/my-events/${id}`} className="self-start text-sm underline">
                Volver al evento
            </Link>

            {event.isPending && <p>Cargando evento...</p>}
            {event.isError && <p role="alert">No se pudo cargar el evento. Intenta de nuevo.</p>}
            {event.data === null && <h1 className="text-2xl font-bold">Evento no encontrado</h1>}
            {event.data && (
                <>
                    <div>
                        <h1 className="text-2xl font-bold">Revisar fotos</h1>
                        <p>{event.data.name}</p>
                    </div>

                    {photos.isPending && <p>Cargando fotos...</p>}
                    {photos.isError && <p role="alert">No se pudieron cargar las fotos. Intenta de nuevo.</p>}
                    {downloadImage.isError && <p role="alert">No se pudo descargar la foto. Intenta de nuevo.</p>}
                    {setHidden.isError && <p role="alert">No se pudo cambiar la foto. Intenta de nuevo.</p>}
                    {deletePhoto.isError && <p role="alert">No se pudo eliminar la foto. Intenta de nuevo.</p>}
                    {photos.data && items.length === 0 && <p>Este evento aún no tiene fotos.</p>}

                    <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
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
                        <PhotoViewer eventId={id} photos={viewable} index={openIndex}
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
            )}
        </main>
    )
}
