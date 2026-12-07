import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon, IconBadge, type IconName } from './Icon'

/** White rounded surface; on the cream background it stands out without a border. */
export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
    return <section className={`rounded-3xl bg-white p-5 shadow-card ${className}`}>{children}</section>
}

/** Small figure with a label, e.g. "128 · Fotos". */
export function Stat({ label, value, icon }: { label: string; value: ReactNode; icon: IconName }) {
    return (
        <div className="flex flex-col gap-3 rounded-3xl bg-white p-4 shadow-card">
            <IconBadge name={icon} />
            <div>
                <p className="text-2xl font-extrabold">{value}</p>
                <p className="text-sm text-muted">{label}</p>
            </div>
        </div>
    )
}

/** Rows inside one card, separated by lines. Use instead of tables. */
export function List({ children, label, outlined = false }: { children: ReactNode; label?: string; outlined?: boolean }) {
    // outlined: each row its own bordered tile, for the guest page's white background.
    const classes = outlined
        ? 'flex flex-col gap-3 [&>li]:rounded-2xl [&>li]:border [&>li]:border-line'
        : 'divide-y divide-stone-100 rounded-3xl bg-white shadow-card'
    return (
        <ul aria-label={label} className={classes}>
            {children}
        </ul>
    )
}

type ListItemProps = {
    title: ReactNode
    subtitle?: ReactNode
    icon?: IconName
    /** Right side: a badge or button. A row with `to` shows a chevron instead. */
    trailing?: ReactNode
    to?: string
    /** Under the row, outside its link: a button a row with `to` cannot hold. */
    action?: ReactNode
}

export function ListItem({ title, subtitle, icon, trailing, to, action }: ListItemProps) {
    const content = (
        <>
            {icon && <IconBadge name={icon} />}
            <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{title}</p>
                {subtitle && <p className="truncate text-sm text-muted">{subtitle}</p>}
            </div>
            {trailing}
            {to && !trailing && <Icon name="chevron" className="h-5 w-5 shrink-0 text-stone-400" />}
        </>
    )

    return (
        <li>
            {to ? (
                <Link to={to} className="flex items-center gap-3 rounded-3xl p-4 hover:bg-stone-50">{content}</Link>
            ) : (
                <div className="flex items-center gap-3 p-4">{content}</div>
            )}
            {action && <div className="flex px-4 pb-4">{action}</div>}
        </li>
    )
}
