import type { UploadItem } from '../types'
import { Badge, type BadgeTone } from '../../../shared/ui/Badge'
import { Button } from '../../../shared/ui/Button'
import { List } from '../../../shared/ui/Card'
import { ErrorText } from '../../../shared/ui/ErrorText'
import { IconBadge } from '../../../shared/ui/Icon'
import { IconButton } from '../../../shared/ui/IconButton'

export const GUEST_BANNED_MESSAGE = 'Ya no puedes subir fotos a este evento.'

const ERROR_MESSAGES: Record<string, string> = {
    UPLOAD_LIMIT_REACHED: 'Ya subiste todas las fotos permitidas.',
    GUEST_NAME_REQUIRED: 'Escribe tu nombre antes de subir fotos.',
    UNSUPPORTED_CONTENT_TYPE: 'Solo se aceptan fotos JPEG, PNG, WebP o HEIC.',
    FILE_TOO_LARGE: 'La foto pesa más de 20 MB.',
    INVALID_FILE_SIZE: 'La foto está vacía.',
    EVENT_NOT_FOUND: 'Este evento ya no está disponible.',
    EVENT_CLOSED: 'Este evento ya no recibe fotos.',
    GUEST_BANNED: GUEST_BANNED_MESSAGE,
}

const PERMANENT_ERRORS = new Set([
    'UPLOAD_LIMIT_REACHED',
    'UNSUPPORTED_CONTENT_TYPE',
    'FILE_TOO_LARGE',
    'INVALID_FILE_SIZE',
    'EVENT_NOT_FOUND',
    'EVENT_CLOSED',
    'GUEST_BANNED',
])

const UPLOAD_STATUS_BADGE: Record<UploadItem['status'], { label: string; tone: BadgeTone }> = {
    waiting: { label: 'En espera', tone: 'neutral' },
    uploading: { label: 'Subiendo...', tone: 'warning' },
    done: { label: 'Lista ✓', tone: 'success' },
    error: { label: 'Falló', tone: 'danger' },
}

function isRetryableError(code: string): boolean {
    return !PERMANENT_ERRORS.has(code)
}

function getErrorMessage(code: string): string {
    return ERROR_MESSAGES[code] ?? 'No pudimos subir la foto. Intenta de nuevo.'
}

type UploadListProps = {
    items: UploadItem[]
    onRetry: (item: UploadItem) => void
    onRemove: (id: string) => void
}

export function UploadList({ items, onRetry, onRemove }: UploadListProps) {
    if (items.length === 0) {
        return null
    }

    return (
        <section className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Tus fotos</h2>
            <List label="Tus fotos" outlined>
                {items.map((item) => (
                    <UploadRow key={item.id} item={item} onRetry={onRetry} onRemove={onRemove} />
                ))}
            </List>
        </section>
    )
}

type RowProps = {
    item: UploadItem
    onRetry: (item: UploadItem) => void
    onRemove: (id: string) => void
}

function UploadRow({ item, onRetry, onRemove }: RowProps) {
    const failed = item.status === 'error'
    const showRetry = failed && item.error !== undefined && isRetryableError(item.error)
    const status = UPLOAD_STATUS_BADGE[item.status]

    return (
        <li className="flex flex-col gap-2 p-3">
            <div className="flex items-center gap-3">
                <IconBadge name="image" />
                {/* min-w-0 + truncate: a long file name never widens the row past the screen. */}
                <span className="min-w-0 flex-1 truncate font-semibold">{item.file.name}</span>
                <Badge tone={status.tone}>{status.label}</Badge>
                {failed && (
                    <IconButton icon="close" size="sm" aria-label={`Quitar ${item.file.name}`} onClick={() => onRemove(item.id)} />
                )}
            </div>
            {item.error && <ErrorText>{getErrorMessage(item.error)}</ErrorText>}
            {showRetry && (
                <Button variant="secondary" className="self-start" onClick={() => onRetry(item)}>
                    Reintentar
                </Button>
            )}
        </li>
    )
}
