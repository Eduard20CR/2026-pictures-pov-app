import { EventScreen } from '../components/EventScreen'
import EventNameForm from '../components/EventNameForm'

// Private page: RequireAuth guarantees there is a session here. Organizer only (RN-05).
export default function EventSettingsPage() {
    return (
        <EventScreen title="Ajustes" organizerOnly>
            {(event) => <EventNameForm eventId={event.id} name={event.name} />}
        </EventScreen>
    )
}
