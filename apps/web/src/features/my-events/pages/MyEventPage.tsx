import { Badge } from '../../../shared/ui/Badge'
import { List, ListItem, Stat } from '../../../shared/ui/Card'
import { EventScreen } from '../components/EventScreen'
import { ROLE_LABELS, STATUS_LABELS, STATUS_TONES } from '../labels'

// Private page: RequireAuth guarantees there is a session here.
// The event's hub (#376): its facts and the sections my role may use; moderators see photos, gallery, and QR and link only (RN-05).
export default function MyEventPage() {
    return (
        <EventScreen backTo="/my-events">
            {(event) => {
                const base = `/my-events/${event.id}`
                const isOrganizer = event.role === 'OWNER'
                return (
                    <>
                        <div className="-mt-2 flex flex-wrap gap-2">
                            <Badge tone={STATUS_TONES[event.status]}>{STATUS_LABELS[event.status]}</Badge>
                            <Badge>{ROLE_LABELS[event.role]}</Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                            <Stat icon="calendar" label="Fecha" value={<span className="text-lg">{event.eventDate}</span>} />
                            <Stat icon="camera" label="Fotos por dispositivo" value={event.imagesPerUser} />
                            <Stat icon="users" label="Invitados esperados"
                                  value={event.expectedGuests ?? <span className="text-lg">Sin definir</span>} />
                        </div>

                        <List label="Secciones">
                            <ListItem icon="image" title="Fotos" to={`${base}/review`} />
                            <ListItem icon="eye" title="Galería" to={`${base}/gallery`} />
                            {isOrganizer && <ListItem icon="users" title="Moderadores" to={`${base}/moderators`} />}
                            <ListItem icon="qr" title="QR y enlace" to={`${base}/share`} />
                            {isOrganizer && <ListItem icon="settings" title="Ajustes" to={`${base}/settings`} />}
                        </List>
                    </>
                )
            }}
        </EventScreen>
    )
}
