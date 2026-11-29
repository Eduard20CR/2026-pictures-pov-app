import type { Invitation, MyEvent } from './types'

export const STATUS_LABELS: Record<MyEvent['status'], string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    ARCHIVED: 'Archivado',
}

export const ROLE_LABELS: Record<MyEvent['role'], string> = {
    OWNER: 'Organizador',
    MODERATOR: 'Moderador',
}

export const INVITATION_STATUS_LABELS: Record<Invitation['status'], string> = {
    PENDING: 'Pendiente',
    ACCEPTED: 'Aceptada',
}
