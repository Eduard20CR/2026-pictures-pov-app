import { expect, test } from 'vitest'
import { contrastWithWhite, EVENT_COLORS } from './eventColors'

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
