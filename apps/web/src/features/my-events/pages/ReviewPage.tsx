import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { Button } from '../../../shared/ui/Button'
import { Dialog } from '../../../shared/ui/Dialog'
import { Icon } from '../../../shared/ui/Icon'
import { EventScreen } from '../components/EventScreen'
import EventZipExport from '../components/EventZipExport'
import { ReviewPhotos } from '../components/ReviewPhotos'
import { ReviewGuests } from '../components/ReviewGuests'

const TABS = [
    { view: 'all', label: 'Todas' },
    { view: 'guests', label: 'Por invitado' },
] as const

// Private page: RequireAuth guarantees there is a session here.
// The review: every photo of the event, hidden ones included (RF-ORG-10, RF-MOD-02), also grouped by guest (RF-ORG-12, RF-MOD-03).
// The organizer downloads them all as a ZIP from the bottom action (RN-05).
export default function ReviewPage() {
    // In the URL, so reloading or going back keeps the tab.
    const [searchParams, setSearchParams] = useSearchParams()
    const view = searchParams.get('view') === 'guests' ? 'guests' : 'all'
    const [zipOpen, setZipOpen] = useState(false)

    return (
        <EventScreen
            title="Fotos"
            // Hidden while the dialog is open, so nothing behind it takes focus.
            bottomAction={(event) => event.role === 'OWNER' && !zipOpen && (
                <Button onClick={() => setZipOpen(true)}>
                    <Icon name="download" />
                    Descargar todas
                </Button>
            )}
        >
            {(event) => {
                // Downloading and deleting are the organizer's only (RN-05); a photo still processing can be neither yet.
                const isOrganizer = event.role === 'OWNER'
                return (
                    <>
                        {/* inert: while the dialog is open, nothing behind it takes focus or clicks. */}
                        <div inert={zipOpen} className="flex flex-col gap-4">
                            <div role="tablist" aria-label="Vista" className="flex gap-1 self-start rounded-full bg-white p-1 shadow-card">
                                {TABS.map((tab) => (
                                    <button key={tab.view} type="button" role="tab" aria-selected={view === tab.view}
                                            onClick={() => setSearchParams(tab.view === 'all' ? {} : { view: tab.view })}
                                            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${view === tab.view ? 'bg-accent text-white' : 'text-muted'}`}>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {view === 'all'
                                ? <ReviewPhotos eventId={event.id} isOrganizer={isOrganizer} label="Fotos"
                                                emptyText="Este evento aún no tiene fotos." />
                                : <ReviewGuests eventId={event.id} isOrganizer={isOrganizer} />}
                        </div>

                        {zipOpen && (
                            <Dialog title="Descargar todas las fotos" icon="download"
                                    actions={<Button variant="secondary" onClick={() => setZipOpen(false)}>Cerrar</Button>}>
                                <EventZipExport eventId={event.id} />
                            </Dialog>
                        )}
                    </>
                )
            }}
        </EventScreen>
    )
}
