// DESIGN REFERENCE (#375): fake data for the reference screens.
import { EVENT_COLORS } from '../../shared/eventColors'

/** The event colors the reference switches between (RF-ORG-08). */
export const ACCENTS = EVENT_COLORS.map((color) => color.value)

export const EVENT = {
    name: 'Cumpleaños de Sofía',
    date: 'sábado, 20 de diciembre de 2026',
    shortDate: '2026-12-20',
    perDevice: 20,
    remaining: 14,
    expectedGuests: 40,
    guestName: 'Carlos',
    link: 'https://picturespov.app/e/K7P2QX',
}

export const MY_EVENTS = [
    { name: 'Cumpleaños de Sofía', date: '2026-12-20', status: 'Abierto', role: 'Organizador' },
    { name: 'Boda Ana & Luis', date: '2027-01-10', status: 'Abierto', role: 'Moderador' },
    { name: 'Graduación 2026', date: '2026-11-28', status: 'Cerrado', role: 'Organizador' },
]

export const INVITATIONS = [{ eventName: 'Bautizo de Mateo', role: 'Moderador' }]

export const MODERATORS = [
    { email: 'maria@correo.com', status: 'Aceptada' },
    { email: 'jose@correo.com', status: 'Pendiente' },
]

export const UPLOADS = [
    { name: 'IMG_2041.jpg', label: 'Lista ✓', tone: 'success' },
    { name: 'IMG_2042.jpg', label: 'Subiendo...', tone: 'warning' },
    { name: 'IMG_2043.jpg', label: 'Falló', tone: 'danger', error: 'No pudimos subir la foto. Intenta de nuevo.' },
] as const

export const GUESTS = [
    { name: 'Carlos', photos: 6, banned: false },
    { name: 'Ana', photos: 3, banned: false },
    { name: 'Invitado sin nombre', photos: 1, banned: true },
]

export const ADMIN_EVENTS = [
    { name: 'Cumpleaños de Sofía', date: '2026-12-20', organizer: 'oscar@correo.com', status: 'Abierto' },
    { name: 'Boda Ana & Luis', date: '2027-01-10', organizer: 'ana@correo.com', status: 'Abierto' },
    { name: 'Graduación 2026', date: '2026-11-28', organizer: null, status: 'Cerrado' },
]

export const USERS = [
    { email: 'oscar@correo.com', created: '2/12/2026', admin: true },
    { email: 'ana@correo.com', created: '28/11/2026', admin: false },
    { email: 'maria@correo.com', created: '15/11/2026', admin: false },
]

// Stand-ins for photo thumbnails.
const GRADIENTS = [
    'from-amber-200 to-rose-300',
    'from-sky-200 to-indigo-300',
    'from-emerald-200 to-teal-400',
    'from-fuchsia-200 to-purple-300',
    'from-orange-200 to-red-300',
    'from-lime-200 to-green-300',
    'from-slate-200 to-slate-400',
    'from-pink-200 to-rose-400',
    'from-cyan-200 to-blue-300',
]

export const PHOTOS = GRADIENTS.map((gradient, i) => ({ id: i, gradient, hidden: i === 4, processing: i === 8 }))

// Stand-ins for gallery thumbnails: more than the wall's 18 tiles, so tiles keep changing.
const WALL_COLORS = ['#fbbf24', '#fb7185', '#38bdf8', '#818cf8', '#34d399', '#2dd4bf', '#e879f9', '#a78bfa', '#fb923c', '#f87171', '#a3e635', '#94a3b8']
export const WALL_PHOTOS = Array.from({ length: 24 }, (_, i) => {
    const [from, to] = [WALL_COLORS[i % 12], WALL_COLORS[(i * 5 + 3) % 12]]
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><linearGradient id="g" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient><rect width="4" height="3" fill="url(#g)"/></svg>`
    return { id: `w${i}`, thumbnailUrl: `data:image/svg+xml,${encodeURIComponent(svg)}` }
})

export type Screen =
    | 'home' | 'guest' | 'dialog' | 'closed'
    | 'events' | 'event' | 'photos' | 'gallery' | 'galleryEmpty' | 'guests' | 'moderators' | 'share' | 'qr' | 'settings'
    | 'admin' | 'users' | 'notfound'

export const SCREENS: { key: Screen; name: string }[] = [
    { key: 'home', name: 'Inicio' },
    { key: 'guest', name: 'Invitado' },
    { key: 'dialog', name: 'Nombre' },
    { key: 'closed', name: 'Cerrado' },
    { key: 'events', name: 'Mis eventos' },
    { key: 'event', name: 'Evento' },
    { key: 'photos', name: 'Fotos' },
    { key: 'gallery', name: 'Galería' },
    { key: 'galleryEmpty', name: 'Galería vacía' },
    { key: 'guests', name: 'Por invitado' },
    { key: 'moderators', name: 'Moderadores' },
    { key: 'share', name: 'QR' },
    { key: 'qr', name: 'Mostrar QR' },
    { key: 'settings', name: 'Ajustes' },
    { key: 'admin', name: 'Admin' },
    { key: 'users', name: 'Usuarios' },
    { key: 'notfound', name: '404' },
]
