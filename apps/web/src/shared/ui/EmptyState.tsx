import type { ReactNode } from 'react'
import { IconBadge, type IconName } from './Icon'

/** Shown when a list has nothing yet: icon, one line of title, a hint and an optional action. */
export function EmptyState({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-white px-6 py-10 text-center shadow-card">
            <IconBadge name={icon} size="lg" />
            <h2 className="text-lg font-bold">{title}</h2>
            {text && <p className="max-w-xs text-sm text-muted">{text}</p>}
            {action}
        </div>
    )
}
