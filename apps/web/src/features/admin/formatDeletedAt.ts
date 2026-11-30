// When a Deleted event was deleted, in the viewer's local date and time.
export function formatDeletedAt(deletedAt: string): string {
    return new Date(deletedAt).toLocaleString('es')
}
