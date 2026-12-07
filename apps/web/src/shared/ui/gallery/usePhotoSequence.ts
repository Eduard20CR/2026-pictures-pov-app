import { useEffect, useState } from 'react'
import type { WallPhoto } from './types'

/** One appearance of a photo; key is unique even when the same photo comes round again; random is fixed when it appears (position, angle, size). */
export type Shown = { key: number; id: string; url: string; random: [number, number, number] }

type Sequence = { photos: WallPhoto[]; queue: string[]; shown: Omit<Shown, 'url'>[]; count: number }

type Options = {
    /** A new photo appears every everyMs. */
    everyMs: number
    /** How many recent appearances stay on screen. */
    keep: number
    /** Appearances already on screen when the gallery opens. */
    initial: number
}

function advanced(sequence: Sequence, keep: number): Sequence {
    if (sequence.queue.length === 0) {
        return sequence
    }
    const [id, ...rest] = sequence.queue
    return {
        ...sequence,
        queue: [...rest, id],
        shown: [...sequence.shown, { key: sequence.count, id, random: [Math.random(), Math.random(), Math.random()] as Shown['random'] }].slice(-keep),
        count: sequence.count + 1,
    }
}

function started(photos: WallPhoto[], { keep, initial }: Options): Sequence {
    let sequence: Sequence = { photos, queue: photos.map((photo) => photo.id), shown: [], count: 0 }
    for (let i = 0; i < Math.min(initial, photos.length); i++) {
        sequence = advanced(sequence, keep)
    }
    return sequence
}

/** Hidden photos leave the screen at once; new ones go first in line. */
function refreshed(sequence: Sequence, photos: WallPhoto[], keep: number): Sequence {
    const present = new Set(photos.map((photo) => photo.id))
    const known = new Set(sequence.queue)
    const fresh = photos.map((photo) => photo.id).filter((id) => !known.has(id))
    const next = {
        photos,
        queue: [...fresh, ...sequence.queue.filter((id) => present.has(id))],
        shown: sequence.shown.filter((item) => present.has(item.id)),
        count: sequence.count,
    }
    return next.shown.length === 0 ? advanced(next, keep) : next
}

/** The photos a style shows over time: one more every everyMs, cycling forever, new photos first; still while the tab is hidden. */
export function usePhotoSequence(photos: WallPhoto[], options: Options): Shown[] {
    const { everyMs, keep } = options
    const [sequence, setSequence] = useState(() => started(photos, options))
    // New photos from a refresh: adjust during render, as React advises for state that follows a prop.
    if (sequence.photos !== photos) {
        setSequence(refreshed(sequence, photos, keep))
    }

    useEffect(() => {
        const timer = setInterval(() => !document.hidden && setSequence((current) => advanced(current, keep)), everyMs)
        return () => clearInterval(timer)
    }, [everyMs, keep])

    const urls = new Map(sequence.photos.map((photo) => [photo.id, photo.thumbnailUrl]))
    return sequence.shown.map((item) => ({ ...item, url: urls.get(item.id) ?? '' }))
}
