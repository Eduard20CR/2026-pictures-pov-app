export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'light'

const VARIANTS: Record<ButtonVariant, string> = {
    primary: 'bg-accent text-white hover:brightness-95',
    secondary: 'bg-stone-100 text-ink hover:bg-stone-200',
    danger: 'bg-red-50 text-red-700 hover:bg-red-100',
    // light: on an accent surface, e.g. the landing hero.
    light: 'bg-white text-accent hover:bg-accent-soft',
}

/** Classes shared by Button and links that look like buttons: pill shape, accent-filled primary. */
export function buttonClasses(variant: ButtonVariant = 'primary', fullWidth = false, big = false) {
    return [
        'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 transition',
        // big: the screen's main action in PageLayout's bottom bar.
        big ? 'min-h-14 text-lg font-bold' : 'min-h-11 font-semibold',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        fullWidth ? 'w-full' : '',
    ].join(' ')
}
