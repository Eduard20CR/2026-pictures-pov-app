import { useEffect, useState } from 'react'

export type WallPhoto = { id: string; thumbnailUrl: string }

// Tiles on screen: 3 × 6 upright, 6 × 3 on a landscape screen (TV, laptop).
const TILES = 18
// Every SWAP_MS one tile fades to the next photo waiting.
const SWAP_MS = 4000

/** Ids on the wall, ids waiting their turn (new photos first), and the tile that changes next. */
type Wall = { photos: WallPhoto[]; tiles: string[]; waiting: string[]; turn: number }

function firstWall(photos: WallPhoto[]): Wall {
    const ids = photos.map((photo) => photo.id)
    return { photos, tiles: ids.slice(0, TILES), waiting: ids.slice(TILES), turn: 0 }
}

/** A photo that left (hidden) gives its own tile to the first one waiting, so no other tile moves; new photos wait first in line, or take a free tile. */
function refreshed(wall: Wall, photos: WallPhoto[]): Wall {
    const present = new Set(photos.map((photo) => photo.id))
    const known = new Set([...wall.tiles, ...wall.waiting])
    const fresh = photos.map((photo) => photo.id).filter((id) => !known.has(id))
    const waiting = [...fresh, ...wall.waiting.filter((id) => present.has(id))]
    const tiles: string[] = []
    for (const id of wall.tiles) {
        const next = present.has(id) ? id : waiting.shift()
        if (next) {
            tiles.push(next)
        }
    }
    while (tiles.length < TILES && waiting.length > 0) {
        tiles.push(waiting.shift()!)
    }
    return { photos, tiles, waiting, turn: wall.turn }
}

/** The next tile shows the first photo waiting; the photo it showed goes to the back of the line. */
function swapped(wall: Wall): Wall {
    if (wall.waiting.length === 0) {
        return wall
    }
    const index = wall.turn % wall.tiles.length
    const tiles = wall.tiles.with(index, wall.waiting[0])
    return { ...wall, tiles, waiting: [...wall.waiting.slice(1), wall.tiles[index]], turn: wall.turn + 1 }
}

/** The gallery's base animation: a full-screen mosaic whose tiles fade, one by one, to the photos not shown yet. */
export function PhotoWall({ photos, label }: { photos: WallPhoto[]; label: string }) {
    const [wall, setWall] = useState(() => firstWall(photos))
    // New photos from a refresh: adjust during render, as React advises for state that follows a prop.
    if (wall.photos !== photos) {
        setWall(refreshed(wall, photos))
    }

    useEffect(() => {
        // Still while the tab is hidden: its links may expire (P-13) before the gallery refreshes on return.
        const timer = setInterval(() => !document.hidden && setWall(swapped), SWAP_MS)
        return () => clearInterval(timer)
    }, [])

    const urls = new Map(wall.photos.map((photo) => [photo.id, photo.thumbnailUrl]))
    return (
        <ul aria-label={label} className="grid h-full w-full grid-cols-3 grid-rows-6 gap-1 landscape:grid-cols-6 landscape:grid-rows-3">
            {wall.tiles.map((id, index) => (
                <li key={index} className="overflow-hidden bg-stone-900">
                    {/* Keyed by photo: a new photo mounts a new image, which fades in. */}
                    <img key={id} src={urls.get(id)} alt="Foto del evento" className="h-full w-full object-cover motion-safe:animate-fade-in" />
                </li>
            ))}
        </ul>
    )
}
