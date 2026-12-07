import type { CSSProperties } from 'react'
import type { GalleryStyleProps, WallPhoto } from './types'

// Seconds each photo takes to cross; the lower row is slower, for depth.
const SECONDS_PER_PHOTO = 5
// A row repeats its photos until it holds this many, so the loop never shows a gap.
const MIN_PER_ROW = 6

function Row({ photos, slower }: { photos: WallPhoto[]; slower: boolean }) {
    const copies = Math.max(1, Math.ceil(MIN_PER_ROW / photos.length))
    const filled = Array.from({ length: copies }, () => photos).flat()
    const style: CSSProperties = { animationDuration: `${filled.length * SECONDS_PER_PHOTO * (slower ? 1.4 : 1)}s` }
    // The track holds the row twice and moves by half its width: the second half takes the first one's place.
    return (
        <div className="min-h-0 flex-1 overflow-hidden">
            <ul style={style} className="flex h-full w-max gap-3 motion-safe:animate-marquee">
                {[...filled, ...filled].map((photo, index) => (
                    // Only the first copy of each photo is announced; the repeats are decoration.
                    <li key={`${index}-${photo.id}`} aria-hidden={index >= photos.length} className="h-full shrink-0">
                        <img src={photo.thumbnailUrl} alt="Foto del evento"
                             className="h-full w-auto rounded-2xl object-cover motion-safe:animate-fade-in" />
                    </li>
                ))}
            </ul>
        </div>
    )
}

/** Carrusel: two rows of photos sliding right to left without end; newest photos join at the end of the line. */
export function PhotoCarousel({ photos, label }: GalleryStyleProps) {
    const oldestFirst = [...photos].reverse()
    const top = oldestFirst.filter((_, i) => i % 2 === 0)
    const bottom = oldestFirst.filter((_, i) => i % 2 === 1)
    return (
        <div role="group" aria-label={label} className="flex h-full flex-col gap-3 py-3">
            <Row photos={top} slower={false} />
            {bottom.length > 0 && <Row photos={bottom} slower />}
        </div>
    )
}
