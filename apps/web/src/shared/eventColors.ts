import type { components } from '../api/schema'

/** A palette color, as the API accepts it (RF-ORG-08). */
export type EventColor = NonNullable<components['schemas']['EditMyEventRequest']['color']>

/** The palette, in the API's order, with the names the organizer sees (the color is never shown alone). */
export const EVENT_COLORS: readonly { value: EventColor; name: string }[] = [
    { value: '#E11D48', name: 'Rosa' },
    { value: '#7C3AED', name: 'Violeta' },
    { value: '#0F766E', name: 'Verde azulado' },
    { value: '#C2410C', name: 'Naranja' },
    { value: '#2563EB', name: 'Azul' },
    { value: '#BE185D', name: 'Fucsia' },
]

export function isEventColor(value: string): value is EventColor {
    return EVENT_COLORS.some((color) => color.value === value)
}

/** WCAG 2.1 contrast ratio between a #RRGGBB color and white, the text on accent surfaces. */
export function contrastWithWhite(hex: string): number {
    const [r, g, b] = [1, 3, 5].map((start) => {
        const channel = parseInt(hex.slice(start, start + 2), 16) / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
    return 1.05 / (luminance + 0.05)
}
