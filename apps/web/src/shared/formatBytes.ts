const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']

/** Bytes in the largest unit that keeps the number at or above 1, in powers of 1024: 5368709120 → "5 GB". */
export function formatBytes(bytes: number): string {
    let value = bytes
    let unit = 0
    while (value >= 1024 && unit < UNITS.length - 1) {
        value /= 1024
        unit++
    }
    return `${value.toLocaleString('es', { maximumFractionDigits: 1 })} ${UNITS[unit]}`
}
