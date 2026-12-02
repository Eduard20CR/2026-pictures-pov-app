import type { ReactNode } from 'react'

export type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral'

const TONES: Record<BadgeTone, string> = {
    success: 'bg-emerald-100 text-emerald-800',
    warning: 'bg-amber-100 text-amber-800',
    danger: 'bg-red-100 text-red-800',
    neutral: 'bg-stone-100 text-stone-700',
}

/** Short status label, e.g. "Abierto" or "Pendiente". */
export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
    return <span className={`inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${TONES[tone]}`}>{children}</span>
}
