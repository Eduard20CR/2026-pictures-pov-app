// DESIGN REFERENCE (#375): style A "Crema cálida", one copy of every screen as the app shows it today.
// Built only from shared/ui with fake data, so it cannot drift from the components. A real screen
// that changes its layout updates its copy here in the same change.
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { LandingHero } from '../general/components/LandingHero'
import { EVENT_COLORS } from '../../shared/eventColors'
import { EventQrImage } from '../../shared/EventQrCard'
import { AccentScope } from '../../shared/ui/AccentScope'
import { Badge, type BadgeTone } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { buttonClasses } from '../../shared/ui/buttonClasses'
import { Card, List, ListItem, Stat } from '../../shared/ui/Card'
import { Dialog } from '../../shared/ui/Dialog'
import { FullScreenDialog } from '../../shared/ui/FullScreenDialog'
import { EmptyState } from '../../shared/ui/EmptyState'
import { ErrorText } from '../../shared/ui/ErrorText'
import { ColorPicker } from '../../shared/ui/ColorPicker'
import { Checkbox, Field } from '../../shared/ui/Field'
import { HeroCard, HeroStat } from '../../shared/ui/HeroCard'
import { Icon, IconBadge, type IconName } from '../../shared/ui/Icon'
import { IconButton } from '../../shared/ui/IconButton'
import { NavItem } from '../../shared/ui/NavItem'
import { PhotoWall } from '../../shared/ui/PhotoWall'
import { PageLayout } from '../../shared/ui/PageLayout'
import { StatusScreen } from '../../shared/ui/StatusScreen'
import { Tabs } from '../../shared/ui/Tabs'
import {
    ADMIN_EVENTS, EVENT, GUESTS, INVITATIONS, MODERATORS, MY_EVENTS, PHOTOS, UPLOADS, USERS, WALL_PHOTOS, type Screen,
} from './mockData'

const to = (screen: Screen) => `/design?screen=${screen}`
const statusTone = (status: string): BadgeTone => (status === 'Abierto' ? 'success' : 'neutral')

type Nav = 'none' | 'events' | 'admin'

/** Copy of app/AppLayout: header with navigation and footer. Guests (no session) see only the name. */
function Shell({ nav, children }: { nav: Nav; children: ReactNode }) {
    return (
        <div className="flex min-h-dvh flex-col">
            <header className="border-b border-line bg-white">
                <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-2 px-4">
                    <Link to={to('home')} className="mr-auto flex min-h-11 items-center gap-2 font-extrabold">
                        <Icon name="camera" className="h-6 w-6 text-accent" />
                        Pictures POV
                    </Link>
                    {nav !== 'none' && (
                        <nav aria-label="Principal" className="flex items-center gap-1">
                            {/* NavLink marks every /design link as current, so the other one points to the real route. */}
                            <NavItem to={nav === 'events' ? to('events') : '/my-events'} icon="calendar" label="Mis eventos" />
                            <NavItem to={nav === 'admin' ? to('admin') : '/admin/events'} icon="shield" label="Administrar" />
                            <IconButton icon="logout" aria-label="Cerrar sesión" />
                        </nav>
                    )}
                </div>
            </header>
            <div className="flex flex-1 flex-col">{children}</div>
            <footer className="border-t border-line bg-white p-4 text-center text-sm text-muted">© 2026 Pictures POV</footer>
        </div>
    )
}

// ---------- Public ----------

const STEPS: { icon: IconName; title: string; text: string }[] = [
    { icon: 'qr', title: 'Escanean el código QR', text: 'Los invitados entran desde su teléfono, sin crear una cuenta.' },
    { icon: 'camera', title: 'Toman fotos', text: 'Las suben al momento; no las ven después.' },
    { icon: 'eye', title: 'Revisas las fotos', text: 'Tú y tus moderadores ocultan las que sobran.' },
    { icon: 'download', title: 'Descargas todo', text: 'Todas las fotos en un archivo ZIP.' },
]

/** features/general/HomePage, signed out. */
function Home() {
    return (
        <PageLayout bottomAction={<Button fullWidth big>Iniciar sesión</Button>} bottomActionMobileOnly>
            <LandingHero
                title="Las fotos de tu evento, desde el punto de vista de cada invitado."
                subtitle="Tus invitados toman fotos escaneando el código QR. Tú las revisas y las descargas todas."
                actions={<Button variant="light">Iniciar sesión</Button>}
            />
            <section className="mt-6 flex flex-col gap-4">
                <h2 className="text-2xl font-extrabold">Cómo funciona</h2>
                <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {STEPS.map((step, i) => (
                        <li key={step.title}>
                            <Card className="h-full">
                                <div className="flex items-center justify-between">
                                    <IconBadge name={step.icon} />
                                    <span aria-hidden className="text-4xl font-extrabold text-accent/20">0{i + 1}</span>
                                </div>
                                <h3 className="mt-4 font-bold">{step.title}</h3>
                                <p className="mt-1 text-sm text-muted">{step.text}</p>
                            </Card>
                        </li>
                    ))}
                </ol>
            </section>
            <Card className="mt-2 flex items-start gap-4">
                <IconBadge name="calendar" size="lg" />
                <div>
                    <h2 className="text-lg font-bold">¿Organizas un evento?</h2>
                    <p className="mt-1 text-muted">Un administrador lo crea con tu correo. Crea tu cuenta con ese correo para entrar.</p>
                </div>
            </Card>
            <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-muted">
                <Icon name="lock" className="h-4 w-4" />
                <span className="underline">Aviso de privacidad</span>·<span className="underline">Términos de uso</span>
            </p>
        </PageLayout>
    )
}

/** features/general/NotFoundPage. */
function NotFound() {
    return (
        <StatusScreen icon="search" title="Página no encontrada" text="La dirección no existe o cambió."
                      action={<Link to={to('home')} className={buttonClasses('primary')}>Volver al inicio</Link>} />
    )
}

// ---------- Guest (event color) ----------

/** features/guest-event/pages/GuestEventPage, with uploads; `dialog` adds the first-visit GuestNameDialog. */
function Guest({ dialog }: { dialog: boolean }) {
    return (
        <>
            <div inert={dialog} className="contents">
                <PageLayout
                    tone="guest"
                    bottomAction={
                        <div className="flex flex-col gap-4">
                            <p className="flex items-center justify-center gap-1.5 text-sm text-muted">
                                <Icon name="lock" className="h-4 w-4" />
                                <span className="underline">Acerca de la privacidad</span>
                            </p>
                            <Button fullWidth big><Icon name="camera" />Tomar foto</Button>
                        </div>
                    }
                >
                    {!dialog && (
                        <div className="flex items-center gap-2">
                            <p className="min-w-0 flex-1 truncate text-xl font-bold">Hola, {EVENT.guestName} 👋</p>
                            <IconButton icon="edit" size="sm" aria-label="Cambiar nombre" />
                        </div>
                    )}
                    <HeroCard eyebrow={EVENT.date} title={EVENT.name}>
                        <HeroStat value={EVENT.remaining} label={`fotos disponibles de ${EVENT.perDevice}`} />
                    </HeroCard>
                    {!dialog && (
                        <section className="flex flex-col gap-3">
                            <h2 className="text-lg font-bold">Tus fotos</h2>
                            <List label="Tus fotos" outlined>
                                {UPLOADS.map((u) => (
                                    <li key={u.name} className="flex flex-col gap-2 p-3">
                                        <div className="flex items-center gap-3">
                                            <IconBadge name="image" />
                                            <span className="min-w-0 flex-1 truncate font-semibold">{u.name}</span>
                                            <Badge tone={u.tone}>{u.label}</Badge>
                                            {'error' in u && <IconButton icon="close" size="sm" aria-label={`Quitar ${u.name}`} />}
                                        </div>
                                        {'error' in u && (
                                            <>
                                                <ErrorText>{u.error}</ErrorText>
                                                <Button variant="secondary" className="self-start">Reintentar</Button>
                                            </>
                                        )}
                                    </li>
                                ))}
                            </List>
                        </section>
                    )}
                </PageLayout>
            </div>
            {dialog && (
                <Dialog title="¿Cómo te llamas?" description="Así los organizadores sabrán quién tomó tus fotos." icon="user"
                        actions={<Button type="submit">Continuar</Button>}>
                    <Field label="Tu nombre" name="name" />
                    <Checkbox>
                        Acepto los <span className="underline">términos de uso</span> y leí el <span className="underline">aviso de privacidad</span>
                    </Checkbox>
                </Dialog>
            )}
        </>
    )
}

/** features/guest-event/components/EventStatusScreen: closed or unknown event. */
function GuestClosed() {
    return (
        <PageLayout tone="guest">
            <EmptyState icon="calendar" title="Este evento ya cerró" text="Ya no se reciben fotos. ¡Gracias por participar!" />
        </PageLayout>
    )
}

// ---------- Organizer and moderator ----------

/** features/my-events/pages/MyEventsPage, with a pending invitation. */
function MyEvents() {
    return (
        <PageLayout title="Mis eventos">
            <section className="flex flex-col gap-3">
                <h2 className="text-lg font-bold">Invitaciones pendientes</h2>
                <List>
                    {INVITATIONS.map((i) => (
                        <ListItem key={i.eventName} icon="shield" title={i.eventName} subtitle={i.role} trailing={<Button>Aceptar</Button>} />
                    ))}
                </List>
            </section>
            <List label="Mis eventos">
                {MY_EVENTS.map((e) => (
                    <ListItem key={e.name} icon="calendar" title={e.name} subtitle={`${e.date} · ${e.role}`}
                              trailing={<Badge tone={statusTone(e.status)}>{e.status}</Badge>} to={to('event')} />
                ))}
            </List>
            <p className="truncate text-sm text-muted">Sesión iniciada como oscar@correo.com</p>
        </PageLayout>
    )
}

/** features/my-events/components/EventScreen: a section of the event, its name under the title. */
function EventSection({ title, bottomAction, children }: { title: string; bottomAction?: ReactNode; children: ReactNode }) {
    return (
        <PageLayout title={title} backTo={to('event')} bottomAction={bottomAction}>
            <p className="-mt-3 truncate text-muted">{EVENT.name}</p>
            {children}
        </PageLayout>
    )
}

/** features/my-events/pages/MyEventPage, as organizer. */
function EventHub() {
    return (
        <PageLayout title={EVENT.name} backTo={to('events')}>
            <div className="-mt-2 flex flex-wrap gap-2">
                <Badge tone="success">Abierto</Badge>
                <Badge>Organizador</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                <Stat icon="calendar" label="Fecha" value={<span className="text-lg">{EVENT.shortDate}</span>} />
                <Stat icon="camera" label="Fotos por dispositivo" value={EVENT.perDevice} />
                <Stat icon="users" label="Invitados esperados" value={EVENT.expectedGuests} />
            </div>
            <List label="Secciones">
                <ListItem icon="image" title="Fotos" to={to('photos')} />
                <ListItem icon="eye" title="Galería" to={to('gallery')} />
                <ListItem icon="users" title="Moderadores" to={to('moderators')} />
                <ListItem icon="qr" title="QR y enlace" to={to('share')} />
                <ListItem icon="settings" title="Ajustes" to={to('settings')} />
            </List>
        </PageLayout>
    )
}

/** features/my-events/components/ReviewPhotos: tiles with actions over the photo (organizer). */
function PhotoGrid({ count = PHOTOS.length }: { count?: number }) {
    return (
        <ul aria-label="Fotos" className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {PHOTOS.slice(0, count).map((p, i) => (
                <li key={p.id} className="relative aspect-square overflow-hidden rounded-2xl bg-stone-200">
                    {p.processing ? (
                        <span className="flex h-full items-center justify-center p-1 text-center text-xs text-muted">Procesando foto</span>
                    ) : (
                        <div className={`h-full w-full bg-gradient-to-br ${p.gradient} ${p.hidden ? 'opacity-50' : ''}`} />
                    )}
                    {p.hidden && <span className="absolute top-1.5 left-1.5"><Badge>Oculta</Badge></span>}
                    <IconButton size="sm" icon={p.hidden ? 'eye' : 'eyeOff'} aria-label={`${p.hidden ? 'Mostrar' : 'Ocultar'} foto ${i + 1}`}
                                className="absolute bottom-1.5 left-1.5" />
                    {!p.processing && (
                        <>
                            <IconButton size="sm" icon="download" aria-label={`Descargar foto ${i + 1}`} className="absolute right-1.5 bottom-1.5" />
                            <IconButton size="sm" icon="trash" danger aria-label={`Eliminar foto ${i + 1}`} className="absolute top-1.5 right-1.5" />
                        </>
                    )}
                </li>
            ))}
        </ul>
    )
}

/** features/my-events/pages/GalleryPage: full screen, outside the app layout; the wall, or the event name and an empty message. */
function Gallery({ empty }: { empty: boolean }) {
    return (
        <main className="relative flex h-dvh flex-col bg-stone-950 text-white">
            <h1 className={empty ? 'px-4 pt-16 text-center text-3xl font-extrabold' : 'sr-only'}>{EVENT.name}</h1>
            {empty ? (
                <div className="mx-auto w-full max-w-sm px-4 pt-6">
                    <EmptyState icon="image" title="Aún no hay fotos" text="Las fotos que suban los invitados aparecerán aquí." />
                </div>
            ) : (
                <PhotoWall photos={WALL_PHOTOS} label="Galería" />
            )}
            <div className="absolute top-3 right-3 flex gap-2 opacity-40 transition-opacity hover:opacity-100 focus-within:opacity-100">
                <IconButton icon="expand" aria-label="Pantalla completa" />
                <IconButton icon="close" aria-label="Salir de la galería" />
            </div>
        </main>
    )
}

const REVIEW_TABS = [{ value: 'all', label: 'Todas' }, { value: 'guests', label: 'Por invitado' }] as const

/** features/my-events/pages/ReviewPage: All and By guest tabs, ZIP download as the bottom action. */
function Review({ view }: { view: 'all' | 'guests' }) {
    return (
        <EventSection title="Fotos" bottomAction={<Button><Icon name="download" />Descargar todas</Button>}>
            <div className="flex flex-col gap-4">
                <Tabs label="Vista" tabs={REVIEW_TABS} selected={view} onSelect={() => undefined} />
                {view === 'all' ? <PhotoGrid /> : (
                    <ul className="flex flex-col gap-3">
                        {GUESTS.map((g, i) => (
                            <li key={g.name}>
                                <Card className="flex flex-col gap-3">
                                    <div className="flex items-center gap-2">
                                        <h2 className="min-w-0 flex-1 font-semibold">
                                            <span className="flex min-h-11 items-center gap-2">
                                                <Icon name="chevron" className={`h-5 w-5 shrink-0 text-stone-400 ${i === 0 ? 'rotate-90' : ''}`} />
                                                <span className="min-w-0 break-words">{g.name} · {g.photos} {g.photos === 1 ? 'foto' : 'fotos'}</span>
                                            </span>
                                        </h2>
                                        {g.banned && <Badge tone="danger">Baneado</Badge>}
                                        <Button variant={g.banned ? 'secondary' : 'danger'}>{g.banned ? 'Desbanear' : 'Banear'}</Button>
                                    </div>
                                    {i === 0 && (
                                        <>
                                            <PhotoGrid count={g.photos} />
                                            <Button variant="secondary" className="self-end"><Icon name="eyeOff" />Ocultar todas</Button>
                                        </>
                                    )}
                                </Card>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </EventSection>
    )
}

/** features/my-events/pages/EventModeratorsPage. */
function Moderators() {
    return (
        <EventSection title="Moderadores">
            <Card className="flex flex-col gap-4">
                <h2 className="text-lg font-bold">Invitar moderador</h2>
                <div className="flex flex-col gap-3">
                    <Field label="Correo del moderador" type="email" />
                    <Button fullWidth>Invitar moderador</Button>
                </div>
            </Card>
            <List label="Moderadores">
                {MODERATORS.map((m) => (
                    <ListItem key={m.email} icon="user" title={m.email}
                              subtitle={<Badge tone={m.status === 'Aceptada' ? 'success' : 'warning'}>{m.status}</Badge>}
                              trailing={<Button variant="danger">Quitar</Button>} />
                ))}
            </List>
        </EventSection>
    )
}

/** features/my-events/pages/EventSharePage (shared/EventQrCard, also on the admin event page); `qr` adds the QR shown large. */
function Share({ qr }: { qr: boolean }) {
    return (
        <EventSection title="QR y enlace">
            <Card className="flex flex-col gap-3">
                <h2 className="text-lg font-bold">Enlace para invitados</h2>
                <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm break-all">{EVENT.link}</p>
                <Button fullWidth><Icon name="link" />Copiar enlace</Button>
            </Card>
            <Card className="flex flex-col gap-3">
                <h2 className="text-lg font-bold">Código QR</h2>
                <p className="text-sm text-muted">Imprímelo o compártelo: lleva a los invitados a la página del evento.</p>
                <Button fullWidth><Icon name="qr" />Mostrar QR</Button>
                <Button variant="secondary" fullWidth><Icon name="download" />Descargar QR (PNG)</Button>
                <Button variant="secondary" fullWidth><Icon name="download" />Descargar QR (PDF)</Button>
            </Card>
            {qr && (
                <FullScreenDialog title={EVENT.name} onClose={() => {}}>
                    <EventQrImage link={EVENT.link} />
                </FullScreenDialog>
            )}
        </EventSection>
    )
}

/** features/my-events/pages/EventSettingsPage. */
function Settings() {
    return (
        <EventSection title="Ajustes">
            <Card className="flex flex-col gap-3">
                <Field label="Nombre del evento" defaultValue={EVENT.name} />
                <Button fullWidth>Guardar nombre</Button>
            </Card>
            <Card className="flex flex-col gap-3">
                <ColorPicker label="Color del evento" name="color" colors={EVENT_COLORS} otherLabel="Otro color" selected={EVENT_COLORS[0].value} onSelect={() => {}} />
                <p className="text-sm text-muted">Se usa en la página de los invitados.</p>
                <Button fullWidth>Guardar color</Button>
            </Card>
        </EventSection>
    )
}

// ---------- Admin ----------

function Pager() {
    return (
        <nav aria-label="Páginas" className="flex items-center justify-between gap-2">
            <Button variant="secondary" disabled>Anterior</Button>
            <span className="min-w-0 text-center text-sm text-muted">Página 1 de 3</span>
            <Button variant="secondary">Siguiente</Button>
        </nav>
    )
}

/** features/admin/pages/AdminEventsPage. */
function AdminEvents() {
    return (
        <PageLayout title="Eventos" bottomAction={<Button big><Icon name="plus" />Crear evento</Button>}>
            <List label="Eventos">
                {ADMIN_EVENTS.map((e) => (
                    <ListItem key={e.name} icon="calendar" title={e.name} subtitle={`${e.date} · ${e.organizer ?? 'Sin organizador'}`}
                              trailing={<Badge tone={statusTone(e.status)}>{e.status}</Badge>} to={to('admin')} />
                ))}
            </List>
            <Pager />
            <List label="Más">
                <ListItem icon="trash" title="Eventos eliminados" to={to('admin')} />
                <ListItem icon="users" title="Usuarios" to={to('users')} />
            </List>
        </PageLayout>
    )
}

/** features/admin/pages/AdminUsersPage. */
function AdminUsers() {
    return (
        <PageLayout title="Usuarios" backTo={to('admin')}>
            <div role="search" className="flex items-end gap-2">
                <div className="min-w-0 flex-1"><Field label="Buscar por email" type="search" /></div>
                <Button variant="secondary">Buscar</Button>
            </div>
            <List label="Usuarios">
                {USERS.map((u) => (
                    <ListItem key={u.email} icon="user" title={u.email} subtitle={`Creado el ${u.created}`}
                              trailing={u.admin ? <Badge>Administrador</Badge> : undefined} />
                ))}
            </List>
            <Pager />
        </PageLayout>
    )
}

/** bare: a screen outside the app layout (no header or footer). */
const SCREENS: Record<Screen, { nav: Nav; guest?: boolean; bare?: boolean; render: () => ReactNode }> = {
    home: { nav: 'none', render: () => <Home /> },
    notfound: { nav: 'none', render: () => <NotFound /> },
    guest: { nav: 'none', guest: true, render: () => <Guest dialog={false} /> },
    dialog: { nav: 'none', guest: true, render: () => <Guest dialog /> },
    closed: { nav: 'none', guest: true, render: () => <GuestClosed /> },
    events: { nav: 'events', render: () => <MyEvents /> },
    event: { nav: 'events', render: () => <EventHub /> },
    photos: { nav: 'events', render: () => <Review view="all" /> },
    gallery: { nav: 'none', bare: true, render: () => <Gallery empty={false} /> },
    galleryEmpty: { nav: 'none', bare: true, render: () => <Gallery empty /> },
    guests: { nav: 'events', render: () => <Review view="guests" /> },
    moderators: { nav: 'events', render: () => <Moderators /> },
    share: { nav: 'events', render: () => <Share qr={false} /> },
    qr: { nav: 'events', render: () => <Share qr /> },
    settings: { nav: 'events', render: () => <Settings /> },
    admin: { nav: 'admin', render: () => <AdminEvents /> },
    users: { nav: 'admin', render: () => <AdminUsers /> },
}

/** The guest screens take the event color (`accent`); every other screen keeps the app's own accent. */
export function StyleA({ screen, accent }: { screen: Screen; accent: string }) {
    const { nav, guest, bare, render } = SCREENS[screen] ?? SCREENS.home
    if (bare) {
        return render()
    }
    // As in the app, the header and footer keep the app's accent; only the page takes the event color.
    return (
        <Shell nav={nav}>
            <AccentScope color={guest ? accent : null}>{render()}</AccentScope>
        </Shell>
    )
}
