import type { ReactNode } from 'react'

type Props = {
    /** Small line above the title, e.g. the event date. */
    eyebrow?: ReactNode
    title: ReactNode
    /** Bottom row: a big figure on the left, a button on the right. */
    children?: ReactNode
}

/** Accent-filled card that opens the guest page: the event at a glance (#375 style A). */
export function HeroCard({ eyebrow, title, children }: Props) {
    return (
        <section className="flex flex-col gap-6 rounded-3xl bg-accent p-6 text-white">
            <div>
                {eyebrow && <p className="text-sm opacity-80">{eyebrow}</p>}
                <h1 className="mt-1 text-3xl leading-tight font-extrabold break-words">{title}</h1>
            </div>
            {children && <div className="flex flex-wrap items-end justify-between gap-3">{children}</div>}
        </section>
    )
}

/** Big figure with a label, inside a HeroCard. */
export function HeroStat({ value, label }: { value: ReactNode; label: string }) {
    return (
        <div>
            <p className="text-4xl font-extrabold">{value}</p>
            <p className="text-sm opacity-80">{label}</p>
        </div>
    )
}
