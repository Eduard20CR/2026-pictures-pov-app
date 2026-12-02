import type { ReactNode } from 'react'

/** A failed action or load, announced to screen readers. */
export function ErrorText({ children }: { children: ReactNode }) {
    return <p role="alert" className="text-sm text-red-700">{children}</p>
}
