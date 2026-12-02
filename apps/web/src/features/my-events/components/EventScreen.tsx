import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { Card } from '../../../shared/ui/Card'
import { EmptyState } from '../../../shared/ui/EmptyState'
import { PageLayout } from '../../../shared/ui/PageLayout'
import { useMyEvent } from '../hooks/useMyEvent'
import type { MyEvent } from '../types'

type Props = {
    /** The screen title; the event name when absent (the event's own screen). */
    title?: string
    /** Where the back button goes; the event's screen when absent. */
    backTo?: string
    /** Organizer only (RN-05): a moderator who opens the link sees a notice and nothing is loaded. */
    organizerOnly?: boolean
    bottomAction?: (event: MyEvent) => ReactNode
    children: (event: MyEvent) => ReactNode
}

/** One screen of the event flow (#376): My events → event → photos, moderators, QR and link, settings. Loads the event and handles loading, errors and access. */
export function EventScreen({ title, backTo, organizerOnly = false, bottomAction, children }: Props) {
    const { id = '' } = useParams()
    const event = useMyEvent(id)
    const data = event.data
    const allowed = data != null && (!organizerOnly || data.role === 'OWNER')

    return (
        <PageLayout
            title={title ?? data?.name}
            backTo={backTo ?? `/my-events/${id}`}
            bottomAction={allowed && bottomAction ? bottomAction(data) : undefined}
        >
            {title && data && <p className="-mt-3 truncate text-muted">{data.name}</p>}
            {event.isPending && <p className="text-muted">Cargando evento...</p>}
            {event.isError && <Card><p role="alert">No se pudo cargar el evento. Intenta de nuevo.</p></Card>}
            {data === null && <EmptyState icon="calendar" title="Evento no encontrado" />}
            {data && !allowed && (
                <EmptyState icon="lock" title="Solo para el organizador" text="Esta sección es solo para el organizador del evento." />
            )}
            {allowed && children(data)}
        </PageLayout>
    )
}
