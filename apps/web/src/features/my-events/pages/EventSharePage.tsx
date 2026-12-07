import { Card } from '../../../shared/ui/Card'
import { EventScreen } from '../components/EventScreen'
import GuestLinkCard from '../../../shared/GuestLinkCard'
import DownloadEventQrButtons from '../components/DownloadEventQrButtons'

// Private page: RequireAuth guarantees there is a session here.
// The guest link and its printable QR code, for organizers and moderators alike (RF-ORG-02, RF-ORG-03, RF-MOD-05).
export default function EventSharePage() {
    return (
        <EventScreen title="QR y enlace">
            {(event) => (
                <>
                    <GuestLinkCard publicCode={event.publicCode} />
                    <Card className="flex flex-col gap-3">
                        <h2 className="text-lg font-bold">Código QR</h2>
                        <p className="text-sm text-muted">Imprímelo o compártelo: lleva a los invitados a la página del evento.</p>
                        <DownloadEventQrButtons publicCode={event.publicCode} eventName={event.name} />
                    </Card>
                </>
            )}
        </EventScreen>
    )
}
