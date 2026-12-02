import type { AdminEvent } from './types'

export const STATUS_LABELS: Record<AdminEvent['status'], string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    DELETED: 'Eliminado',
}

export const STATUS_TONES: Record<AdminEvent['status'], 'success' | 'neutral' | 'danger'> = {
    OPEN: 'success',
    CLOSED: 'neutral',
    DELETED: 'danger',
}
