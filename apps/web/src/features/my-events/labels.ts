import type { Invitation, MyEvent } from './types'

export const STATUS_LABELS: Record<MyEvent['status'], string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    DELETED: 'Eliminado',
}

export const ROLE_LABELS: Record<MyEvent['role'], string> = {
    OWNER: 'Organizador',
    MODERATOR: 'Moderador',
}

export const INVITATION_STATUS_LABELS: Record<Invitation['status'], string> = {
    PENDING: 'Pendiente',
    ACCEPTED: 'Aceptada',
}

export const STATUS_TONES: Record<MyEvent['status'], 'success' | 'neutral' | 'danger'> = {
    OPEN: 'success',
    CLOSED: 'neutral',
    DELETED: 'danger',
}
