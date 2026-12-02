import { NavLink } from 'react-router'
import { Icon, type IconName } from './Icon'

/** Navigation link: pill, accent-tinted on the current screen. Icon only on phones (the label stays for screen readers). */
export function NavItem({ to, icon, label }: { to: string; icon: IconName; label: string }) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                `inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-semibold transition ${
                    isActive ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-stone-100'
                }`
            }
        >
            <Icon name={icon} />
            <span className="sr-only sm:not-sr-only">{label}</span>
        </NavLink>
    )
}
