// DESIGN REFERENCE (#375): style A "Crema cálida" on /design, dev only. Every screen as it should look.
// ?screen=<key> (see SCREENS) and ?accent=<hex> for the guest page's event color.
import { useSearchParams } from 'react-router'
import { ACCENTS, SCREENS, type Screen } from './mockData'
import { StyleA } from './StyleA'

export default function DesignReferencePage() {
    const [params, setParams] = useSearchParams()
    const screen = (params.get('screen') ?? 'home') as Screen
    const accent = params.get('accent') ?? ACCENTS[1]

    const set = (key: string, value: string) => {
        const next = new URLSearchParams(params)
        next.set(key, value)
        setParams(next, { replace: true })
    }

    return (
        <>
            <StyleA screen={screen} accent={accent} />
            {/* Reference toolbar, not part of the design. */}
            <nav className="fixed bottom-24 left-1/2 z-[100] flex w-[calc(100%-1rem)] max-w-3xl -translate-x-1/2 flex-wrap items-center justify-center gap-1 rounded-3xl bg-black/90 p-1.5 font-mono text-xs text-white shadow-2xl">
                {SCREENS.map((s) => (
                    <button
                        key={s.key}
                        type="button"
                        onClick={() => set('screen', s.key)}
                        className={`rounded-full px-2 py-1 ${s.key === screen ? 'bg-white text-black' : 'text-white/70'}`}
                    >
                        {s.name}
                    </button>
                ))}
                {ACCENTS.map((c) => (
                    <button
                        key={c}
                        type="button"
                        aria-label={`Color del evento ${c}`}
                        onClick={() => set('accent', c)}
                        className={`h-4 w-4 rounded-full ${c === accent ? 'ring-2 ring-white ring-offset-1 ring-offset-black' : ''}`}
                        style={{ background: c }}
                    />
                ))}
            </nav>
        </>
    )
}
