import { Button } from '../../../shared/ui/Button'

// "Anterior / Página n de m / Siguiente" for the admin lists; page is zero-based.
export default function Pager({ page, totalPages, onPageChange }: {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}) {
    return (
        <nav aria-label="Páginas" className="flex items-center justify-between gap-2">
            <Button variant="secondary" onClick={() => onPageChange(page - 1)} disabled={page === 0}>
                Anterior
            </Button>
            <span className="min-w-0 text-center text-sm text-muted">Página {page + 1} de {Math.max(totalPages, 1)}</span>
            <Button variant="secondary" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages - 1}>
                Siguiente
            </Button>
        </nav>
    )
}
