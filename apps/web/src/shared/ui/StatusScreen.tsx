import type { ReactNode } from 'react'
import { Icon, IconBadge, type IconName } from './Icon'

type Props = {
    title: string
    text?: ReactNode
    /** Without an icon the screen is busy: a spinner and role="status". With one, it is an error (role="alert"). */
    icon?: IconName
    action?: ReactNode
}

/** Whole-screen message while the app waits (signing in or out) or cannot go on. */
export function StatusScreen({ title, text, icon, action }: Props) {
    return (
        <main className="flex flex-1 items-center justify-center bg-cream px-4 py-16">
            <div role={icon ? 'alert' : 'status'} className="flex max-w-sm flex-col items-center gap-4 text-center">
                {icon ? (
                    <IconBadge name={icon} size="lg" />
                ) : (
                    <span className="relative grid h-16 w-16 place-items-center">
                        <span aria-hidden className="absolute inset-0 rounded-full border-4 border-accent-soft border-t-accent motion-safe:animate-spin" />
                        <Icon name="camera" className="h-6 w-6 text-accent" />
                    </span>
                )}
                <h1 className="text-2xl font-extrabold">{title}</h1>
                {text && <p className="text-muted">{text}</p>}
                {action}
            </div>
        </main>
    )
}
