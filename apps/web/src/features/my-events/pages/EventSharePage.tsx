import { EventScreen } from '../components/EventScreen'
import GuestLinkCard from '../../../shared/GuestLinkCard'
import EventQrCard from '../../../shared/EventQrCard'

// Private page: RequireAuth guarantees there is a session here.
// The guest link and its QR code, shown on screen or printed, for organizers and moderators alike (RF-ORG-02, RF-ORG-03, RF-MOD-05).
export default function EventSharePage() {
    return (
        <EventScreen title="QR y enlace">
            {(event) => (
                <>
                    <GuestLinkCard publicCode={event.publicCode} />
                    <EventQrCard publicCode={event.publicCode} eventName={event.name} />
                </>
            )}
        </EventScreen>
    )
}
