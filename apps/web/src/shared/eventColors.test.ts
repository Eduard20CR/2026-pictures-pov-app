import { expect, test } from 'vitest'
import { contrastWithWhite, EVENT_COLORS, isReadableColor } from './eventColors'

test('measures contrast with white as WCAG does', () => {
    expect(contrastWithWhite('#FFFFFF')).toBeCloseTo(1, 2)
    expect(contrastWithWhite('#000000')).toBeCloseTo(21, 2)
    // #767676 is the lightest grey that passes AA on white.
    expect(contrastWithWhite('#767676')).toBeCloseTo(4.54, 2)
})

test('every palette color meets 4.5:1 with white text (RNF-USA-04)', () => {
    for (const color of EVENT_COLORS) {
        expect(contrastWithWhite(color.value), color.name).toBeGreaterThanOrEqual(4.5)
    }
})

test('accepts any #RRGGBB readable with white text, and nothing else', () => {
    expect(isReadableColor('#1e3a8a')).toBe(true)
    expect(isReadableColor('#FFFF00')).toBe(false)
    expect(isReadableColor('red')).toBe(false)
    expect(isReadableColor('#123')).toBe(false)
})
