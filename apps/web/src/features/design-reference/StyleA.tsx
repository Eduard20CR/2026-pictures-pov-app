// DESIGN REFERENCE (#375): style A "Crema cálida", the prototype the user picked. Cream admin,
// white cards with soft shadow, accent hero card on the guest page, centered dialog. Kept as is.
import { Icon, type IconName } from './icons'
import { EVENT, MODERATORS, MY_EVENTS, PHOTOS, UPLOADS, type Screen } from './mockData'

const card = 'rounded-3xl bg-white shadow-[0_2px_12px_rgba(60,40,20,0.06)]'

function Guest({ dialog }: { dialog: boolean }) {
    return (
        <div className="min-h-dvh bg-white">
            <main className="mx-auto flex max-w-md flex-col gap-5 px-4 pt-6 pb-32">
                <p className="text-sm font-semibold text-stone-500">Hola, {EVENT.guestName} 👋</p>
                <section className="p-accent rounded-3xl p-6">
                    <p className="text-sm opacity-80">{EVENT.date}</p>
                    <h1 className="mt-1 text-3xl font-extrabold leading-tight">{EVENT.name}</h1>
                    <div className="mt-6 flex items-end justify-between">
                        <div>
                            <p className="text-4xl font-extrabold">{EVENT.remaining}</p>
                            <p className="text-sm opacity-80">fotos disponibles de {EVENT.perDevice}</p>
                        </div>
                        <button type="button" className="rounded-full bg-white/20 px-4 py-2 text-sm font-semibold">Cambiar nombre</button>
                    </div>
                </section>

                <h2 className="text-lg font-bold">Tus fotos</h2>
                <ul className="flex flex-col gap-3">
                    {UPLOADS.map((u) => (
                        <li key={u.name} className="flex items-center gap-3 rounded-2xl border border-stone-200 p-3">
                            <span className="p-soft p-accent-text grid h-11 w-11 place-items-center rounded-full"><Icon name="image" /></span>
                            <div className="flex-1">
                                <p className="font-semibold">{u.name}</p>
                                <div className="mt-1 h-1.5 rounded-full bg-stone-100">
                                    <div className="p-accent h-1.5 rounded-full" style={{ width: `${u.progress}%` }} />
                                </div>
                            </div>
                            <span className="text-xs font-semibold text-stone-500">{u.status}</span>
                        </li>
                    ))}
                </ul>
                <p className="flex items-center justify-center gap-1 text-sm text-stone-500"><Icon name="lock" className="h-4 w-4" /> Acerca de la privacidad</p>
            </main>
            <ActionBar white label="Tomar foto" icon="camera" />
            {dialog && <Dialog />}
        </div>
    )
}

function Dialog() {
    return (
        <div className="fixed inset-0 z-40 grid place-items-center bg-stone-900/40 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center">
                <span className="p-soft p-accent-text mx-auto grid h-14 w-14 place-items-center rounded-full"><Icon name="user" className="h-7 w-7" /></span>
                <h2 className="mt-4 text-xl font-extrabold">¿Cómo te llamas?</h2>
                <p className="mt-1 text-sm text-stone-500">Así el organizador sabe quién tomó cada foto.</p>
                <input defaultValue="" placeholder="Tu nombre" className="p-ring mt-5 w-full rounded-2xl border border-stone-200 px-4 py-3" />
                <label className="mt-4 flex items-start gap-2 text-left text-sm text-stone-600">
                    <input type="checkbox" className="mt-1" /> Acepto los <u>términos de uso</u> y el <u>aviso de privacidad</u>.
                </label>
                <button type="button" className="p-accent mt-5 w-full rounded-full py-3.5 font-bold">Continuar</button>
            </div>
        </div>
    )
}

function ActionBar({ label, icon, white }: { label: string; icon: IconName; white?: boolean }) {
    return (
        <div className={`fixed inset-x-0 bottom-0 z-30 px-4 pt-3 pb-5 ${white ? 'bg-white/90' : 'bg-[#FAF6EF]/90'} backdrop-blur`}>
            <button type="button" className="p-accent mx-auto flex w-full max-w-md items-center justify-center gap-2 rounded-full py-4 text-lg font-bold">
                <Icon name={icon} /> {label}
            </button>
        </div>
    )
}

function Header({ title, back }: { title: string; back?: boolean }) {
    return (
        <header className="flex items-center gap-3 py-4">
            {back && <button type="button" aria-label="Atrás" className={`${card} grid h-11 w-11 place-items-center`}><Icon name="back" /></button>}
            <h1 className="flex-1 text-2xl font-extrabold">{title}</h1>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-stone-800 font-bold text-white">O</span>
        </header>
    )
}

function Badge({ text }: { text: string }) {
    const open = text === 'Abierto' || text === 'Aceptada'
    return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${open ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-600'}`}>{text}</span>
}

function MyEvents() {
    return (
        <div className="min-h-dvh bg-[#FAF6EF]">
            <main className="mx-auto max-w-5xl px-4 pb-32">
                <Header title="Mis eventos" />
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {MY_EVENTS.map((e) => (
                        <article key={e.name} className={`${card} flex flex-col gap-4 p-5`}>
                            <div className="flex items-start justify-between gap-2">
                                <span className="p-soft p-accent-text grid h-12 w-12 place-items-center rounded-2xl"><Icon name="calendar" /></span>
                                <Badge text={e.status} />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">{e.name}</h2>
                                <p className="text-sm text-stone-500">{e.date} · {e.role}</p>
                            </div>
                            <div className="flex items-center justify-between">
                                <p className="text-sm"><b>{e.photos}</b> fotos</p>
                                <span className="rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold">Abrir</span>
                            </div>
                        </article>
                    ))}
                </div>
            </main>
        </div>
    )
}

function Stat({ label, value, icon }: { label: string; value: string | number; icon: IconName }) {
    return (
        <div className={`${card} flex flex-col gap-3 p-4`}>
            <span className="p-soft p-accent-text grid h-10 w-10 place-items-center rounded-full"><Icon name={icon} /></span>
            <div>
                <p className="text-2xl font-extrabold">{value}</p>
                <p className="text-sm text-stone-500">{label}</p>
            </div>
        </div>
    )
}

function Row({ icon, title, sub }: { icon: IconName; title: string; sub: string }) {
    return (
        <li className="flex items-center gap-3 p-4">
            <span className="p-soft p-accent-text grid h-11 w-11 place-items-center rounded-full"><Icon name={icon} /></span>
            <div className="flex-1">
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-stone-500">{sub}</p>
            </div>
            <Icon name="chevron" className="h-5 w-5 text-stone-400" />
        </li>
    )
}

function EventDetail() {
    return (
        <div className="min-h-dvh bg-[#FAF6EF]">
            <main className="mx-auto max-w-5xl px-4 pb-32">
                <Header title={EVENT.name} back />
                <div className="flex items-center gap-2 pb-4 text-sm text-stone-600"><Badge text={EVENT.status} /> {EVENT.date} · Organizador</div>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <Stat label="Fotos" value={EVENT.photos} icon="image" />
                    <Stat label="Invitados" value={EVENT.guests} icon="users" />
                    <Stat label="Por dispositivo" value={EVENT.perDevice} icon="camera" />
                    <Stat label="Espacio" value={EVENT.storage} icon="download" />
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    <ul className={`${card} divide-y divide-stone-100`}>
                        <Row icon="image" title="Revisar fotos" sub="Ocultar o eliminar fotos" />
                        <Row icon="qr" title="Código QR y enlace" sub="Compártelo con tus invitados" />
                        <Row icon="download" title="Descargar todas" sub="ZIP con todas las fotos" />
                    </ul>
                    <section className={`${card} p-5`}>
                        <h2 className="font-bold">Moderadores</h2>
                        <ul className="mt-3 flex flex-col gap-3">
                            {MODERATORS.map((m) => (
                                <li key={m.email} className="flex items-center justify-between gap-2 text-sm">{m.email} <Badge text={m.status} /></li>
                            ))}
                        </ul>
                        <div className="mt-4 grid grid-cols-3 gap-2">
                            {PHOTOS.slice(0, 3).map((p) => <div key={p.id} className={`aspect-square rounded-2xl bg-gradient-to-br ${p.gradient}`} />)}
                        </div>
                    </section>
                </div>
            </main>
            <ActionBar label="Invitar moderador" icon="plus" />
        </div>
    )
}

export function StyleA({ screen }: { screen: Screen }) {
    if (screen === 'events') return <MyEvents />
    if (screen === 'event') return <EventDetail />
    return <Guest dialog={screen === 'dialog'} />
}
