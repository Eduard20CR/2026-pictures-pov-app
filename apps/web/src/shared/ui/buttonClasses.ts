export type ButtonVariant = 'primary' | 'secondary' | 'danger'

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-accent text-white hover:brightness-95',
    secondary: 'bg-stone-100 text-ink hover:bg-stone-200',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100',
}

/** Classes shared by Button and links that look like buttons: pill shape, accent-filled primary. */
export function buttonClasses(variant: ButtonVariant = 'primary', fullWidth = false) {
    return [
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-semibold transition',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        fullWidth ? 'w-full' : '',
    ].join(' ')
}
