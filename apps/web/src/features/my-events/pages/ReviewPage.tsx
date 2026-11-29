import { Link, useParams, useSearchParams } from 'react-router'
import { useMyEvent } from '../hooks/useMyEvent'
import { ReviewPhotos } from '../components/ReviewPhotos'
import { ReviewGuests } from '../components/ReviewGuests'

const TABS = [
    { view: 'all', label: 'Todas' },
    { view: 'guests', label: 'Por invitado' },
] as const

// Private page: RequireAuth guarantees there is a session here.
// The review: every photo of the event, hidden ones included (RF-ORG-10, RF-MOD-02), also grouped by guest (RF-ORG-12, RF-MOD-03).
export default function ReviewPage() {
    const { id = '' } = useParams()
    const event = useMyEvent(id)
    // In the URL, so reloading or going back keeps the tab.
    const [searchParams, setSearchParams] = useSearchParams()
    const view = searchParams.get('view') === 'guests' ? 'guests' : 'all'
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

                    <div role="tablist" aria-label="Vista" className="flex gap-2 border-b">
                        {TABS.map((tab) => (
                            <button key={tab.view} type="button" role="tab" aria-selected={view === tab.view}
                                    onClick={() => setSearchParams(tab.view === 'all' ? {} : { view: tab.view })}
                                    className={`-mb-px border-b-2 px-3 py-1 text-sm ${view === tab.view ? 'border-current font-semibold' : 'border-transparent'}`}>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {view === 'all'
                        ? <ReviewPhotos eventId={id} isOrganizer={isOrganizer} label="Fotos"
                                        emptyText="Este evento aún no tiene fotos." />
                        : <ReviewGuests eventId={id} isOrganizer={isOrganizer} />}
                </>
            )}
        </main>
    )
}
