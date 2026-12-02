import type { ButtonHTMLAttributes } from 'react'
import { type ButtonVariant, buttonClasses } from './buttonClasses'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant
    fullWidth?: boolean
}

export function Button({ variant = 'primary', fullWidth = false, type = 'button', className = '', ...rest }: Props) {
    return <button type={type} className={`${buttonClasses(variant, fullWidth)} ${className}`} {...rest} />
}
