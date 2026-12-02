import type { ButtonHTMLAttributes, Ref } from 'react'
import { Icon, type IconName } from './Icon'

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
    icon: IconName
    /** Required: the button has no visible text. */
    'aria-label': string
    /** md: 44 px, for headers and toolbars. sm: 36 px, over a photo thumbnail. */
    size?: 'md' | 'sm'
    danger?: boolean
    ref?: Ref<HTMLButtonElement>
}

/** Round white button with only an icon, e.g. close or an action over a photo. */
export function IconButton({ icon, size = 'md', danger = false, type = 'button', className = '', ...rest }: Props) {
    const box = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11'
    return (
        <button
            type={type}
            className={`grid ${box} shrink-0 place-items-center rounded-full bg-white/90 shadow-card disabled:opacity-50 ${danger ? 'text-red-700' : 'text-ink'} ${className}`}
            {...rest}
        >
            <Icon name={icon} className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
        </button>
    )
}
