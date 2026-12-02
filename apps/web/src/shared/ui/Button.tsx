import type { ButtonHTMLAttributes } from 'react'
import { type ButtonVariant, buttonClasses } from './buttonClasses'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant
    fullWidth?: boolean
    /** The screen's main action in PageLayout's bottom bar. */
    big?: boolean
}

export function Button({ variant = 'primary', fullWidth = false, big = false, type = 'button', className = '', ...rest }: Props) {
    return <button type={type} className={`${buttonClasses(variant, fullWidth, big)} ${className}`} {...rest} />
}
