import { EventScreen } from '../components/EventScreen'
import EventModerators from '../components/EventModerators'
import InviteModeratorForm from '../components/InviteModeratorForm'

// Private page: RequireAuth guarantees there is a session here. Organizer only (RN-05).
export default function EventModeratorsPage() {
    return (
        <EventScreen title="Moderadores" organizerOnly>
            {(event) => (
                <>
                    <InviteModeratorForm eventId={event.id} />
                    <EventModerators eventId={event.id} />
                </>
            )}
        </EventScreen>
    )
}
