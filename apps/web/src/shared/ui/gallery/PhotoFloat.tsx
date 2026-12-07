import type { GalleryStyleProps } from './types'
import { usePhotoSequence } from './usePhotoSequence'

// Fewer, larger photos: up to 8 on screen at once.
const EVERY_MS = 3000
const KEEP = 8
const INITIAL = 4
// A photo crosses the screen before it leaves the sequence.
const RISE_MS = EVERY_MS * KEEP

/** Flotante: photos of varied sizes rise slowly from the bottom at different paces, like bubbles. */
export function PhotoFloat({ photos, label }: GalleryStyleProps) {
    const shown = usePhotoSequence(photos, { everyMs: EVERY_MS, keep: KEEP, initial: INITIAL })
    return (
        <ul aria-label={label} className="relative h-full w-full overflow-hidden">
            {shown.map((item) => (
                <li key={item.key} className="absolute top-0 motion-safe:animate-float-up"
                    style={{
                        left: `${item.random[0] * 65}%`,
                        animationDuration: `${RISE_MS}ms`,
                        // The photos there at opening start part-way up, so the screen is not empty.
                        animationDelay: item.key < INITIAL ? `${-(INITIAL - item.key) * EVERY_MS * 2}ms` : undefined,
                    }}>
                    {/* 18 to 28 rem (~288 to 448 px): about the 400 px thumbnail's own size, so it stays nearly sharp; never wider than half the screen. */}
                    <img src={item.url} alt="Foto del evento"
                         className="rounded-2xl object-cover shadow-2xl"
                         style={{ width: `min(${18 + item.random[1] * 10}rem, 50vw)` }} />
                </li>
            ))}
        </ul>
    )
}
