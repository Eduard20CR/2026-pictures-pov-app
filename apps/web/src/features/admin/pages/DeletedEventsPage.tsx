import { Link, useSearchParams } from 'react-router'
import { useDeletedEvents } from '../hooks/useDeletedEvents'

// Admin page: Deleted events, newest deletion first, 20 per page (RF-ADM-15). Never their photos.
export default function DeletedEventsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const page = Number(searchParams.get('page') ?? '0')
    const events = useDeletedEvents(page)

    function goToPage(newPage: number) {
        setSearchParams({ page: String(newPage) })
    }

    if (events.isPending) {
        return <main className="flex-1 p-4">Cargando eventos eliminados...</main>
    }

    if (events.isError) {
        return <main className="flex-1 p-4" role="alert">No se pudieron cargar los eventos eliminados.</main>
    }

    const { items, totalPages } = events.data
    const isFirstPage = page === 0
    const isLastPage = page >= totalPages - 1

    return (
        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 p-4">
            <Link to="/admin/events" className="self-start text-sm underline">
                Volver a Eventos
            </Link>
            <h1 className="text-2xl font-bold">Eventos eliminados</h1>

            {items.length === 0 ? (
                <p>No hay eventos eliminados.</p>
            ) : (
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b">
                            <th className="py-2">Nombre</th>
                            <th className="py-2">Fecha</th>
                            <th className="py-2">Organizador</th>
                            <th className="py-2">Eliminado el</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((event) => (
                            <tr key={event.id} className="border-b">
                                <td className="py-2">
                                    <Link to={`/admin/events/${event.id}`} className="underline">{event.name}</Link>
                                </td>
                                <td className="py-2">{event.eventDate}</td>
                                <td className="py-2">{event.organizerEmail ?? 'Sin organizador'}</td>
                                <td className="py-2">{new Date(event.deletedAt).toLocaleString('es')}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            <div className="flex items-center gap-4">
                <button
                    onClick={() => goToPage(page - 1)}
                    disabled={isFirstPage}
                    className="rounded border px-4 py-2 disabled:opacity-50"
                >
                    Anterior
                </button>
                <span>Página {page + 1} de {Math.max(totalPages, 1)}</span>
                <button
                    onClick={() => goToPage(page + 1)}
                    disabled={isLastPage}
                    className="rounded border px-4 py-2 disabled:opacity-50"
                >
                    Siguiente
                </button>
            </div>
        </main>
    )
}
