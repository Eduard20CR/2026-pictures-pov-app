import type { CSSProperties, ReactNode } from 'react'

/**
 * Overrides the accent for everything inside, e.g. the guest page with the event color (#70).
 * Without a color, the app's own accent stays.
 */
export function AccentScope({ color, children }: { color?: string | null; children: ReactNode }) {
    const style = color ? ({ '--accent': color } as CSSProperties) : undefined
    return <div style={style} className="contents">{children}</div>
}
