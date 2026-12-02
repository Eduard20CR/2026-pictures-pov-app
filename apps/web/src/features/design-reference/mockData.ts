// DESIGN REFERENCE (#375): fake data for style A.
// Accent candidates: all keep ≥ 4.5:1 contrast with white text.
export const ACCENTS = ['#e11d48', '#7c3aed', '#0f766e', '#c2410c', '#2563eb', '#be185d']

export const EVENT = {
    name: 'Cumpleaños de Sofía',
    date: 'Sáb 20 dic 2026',
    status: 'Abierto',
    photos: 128,
    guests: 42,
    storage: '1,2 GB',
    perDevice: 20,
    remaining: 14,
    guestName: 'Carlos',
}

export const MY_EVENTS = [
    { name: 'Cumpleaños de Sofía', date: '20 dic 2026', status: 'Abierto', role: 'Organizador', photos: 128 },
    { name: 'Boda Ana & Luis', date: '10 ene 2027', status: 'Abierto', role: 'Moderador', photos: 0 },
    { name: 'Graduación 2026', date: '28 nov 2026', status: 'Cerrado', role: 'Organizador', photos: 342 },
]

export const MODERATORS = [
    { email: 'maria@correo.com', status: 'Aceptada' },
    { email: 'jose@correo.com', status: 'Pendiente' },
]

export const UPLOADS = [
    { name: 'IMG_2041.jpg', status: 'Subida', progress: 100 },
    { name: 'IMG_2042.jpg', status: 'Subiendo', progress: 60 },
    { name: 'IMG_2043.jpg', status: 'En cola', progress: 0 },
]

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

export const PHOTOS = GRADIENTS.map((g, i) => ({ id: i, gradient: g, guest: ['Carlos', 'Ana', 'Pedro'][i % 3], hidden: i === 4 }))

export type Screen = 'guest' | 'dialog' | 'events' | 'event'

export const SCREENS: { key: Screen; name: string }[] = [
    { key: 'guest', name: 'Invitado' },
    { key: 'dialog', name: 'Modal' },
    { key: 'events', name: 'Mis eventos' },
    { key: 'event', name: 'Evento' },
]
