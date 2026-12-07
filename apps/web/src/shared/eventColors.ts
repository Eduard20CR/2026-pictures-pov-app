/** The suggested event colors (RF-ORG-08), with the names the organizer sees (the color is never shown alone). */
export const EVENT_COLORS: readonly { value: string; name: string }[] = [
    { value: '#E11D48', name: 'Rosa' },
    { value: '#7C3AED', name: 'Violeta' },
    { value: '#0F766E', name: 'Verde azulado' },
    { value: '#C2410C', name: 'Naranja' },
    { value: '#2563EB', name: 'Azul' },
    { value: '#BE185D', name: 'Fucsia' },
]

/** Any #RRGGBB with at least 4.5:1 contrast with white text (RNF-USA-04), as the API checks it. */
export function isReadableColor(value: string): boolean {
    return /^#[0-9a-f]{6}$/i.test(value) && contrastWithWhite(value) >= 4.5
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
