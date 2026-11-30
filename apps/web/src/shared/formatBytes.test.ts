import { expect, test } from 'vitest'
import { formatBytes } from './formatBytes'

test.each([
    [512, '512 B'],
    [1536, '1,5 KB'],
    [5 * 1024 ** 2, '5 MB'],
    [5_368_709_120, '5 GB'],
])('%i bytes read as %s', (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected)
})
