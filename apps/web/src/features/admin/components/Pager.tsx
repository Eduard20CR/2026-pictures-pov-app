// "Anterior / Página n de m / Siguiente" for the admin lists; page is zero-based.
export default function Pager({ page, totalPages, onPageChange }: {
    page: number
    totalPages: number
    onPageChange: (page: number) => void
}) {
    return (
        <div className="flex items-center gap-4">
            <button
                onClick={() => onPageChange(page - 1)}
                disabled={page === 0}
                className="rounded border px-4 py-2 disabled:opacity-50"
            >
                Anterior
            </button>
            <span>Página {page + 1} de {Math.max(totalPages, 1)}</span>
            <button
                onClick={() => onPageChange(page + 1)}
                disabled={page >= totalPages - 1}
                className="rounded border px-4 py-2 disabled:opacity-50"
            >
                Siguiente
            </button>
        </div>
    )
}
