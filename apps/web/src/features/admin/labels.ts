import type { AdminEvent } from './types'

export const STATUS_LABELS: Record<AdminEvent['status'], string> = {
    OPEN: 'Abierto',
    CLOSED: 'Cerrado',
    DELETED: 'Eliminado',
}
