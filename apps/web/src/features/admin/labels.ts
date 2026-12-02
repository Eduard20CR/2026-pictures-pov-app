import type { BadgeTone } from '../../shared/ui/Badge'
import type { AdminEvent } from './types'

export const STATUS_LABELS: Record<AdminEvent['status'], string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    DELETED: 'Eliminado',
}

export const STATUS_TONES: Record<AdminEvent['status'], BadgeTone> = {
    OPEN: 'success',
    CLOSED: 'neutral',
    DELETED: 'danger',
}
