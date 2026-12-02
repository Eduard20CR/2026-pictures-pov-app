// DESIGN REFERENCE (#375): style A "Crema cálida" on /design, dev only. Compare a real screen with it.
// ?screen=guest|dialog|events|event and ?accent=<hex>.
import './styleA.css'
import type { CSSProperties } from 'react'
import { useSearchParams } from 'react-router'
import { ACCENTS, SCREENS, type Screen } from './mockData'
import { StyleA } from './StyleA'

export default function DesignReferencePage() {
    const [params, setParams] = useSearchParams()
    const screen = (params.get('screen') ?? 'guest') as Screen
    const accent = params.get('accent') ?? ACCENTS[0]

    const set = (key: string, value: string) => {
        const next = new URLSearchParams(params)
        next.set(key, value)
        setParams(next, { replace: true })
    }

    return (
        <div className="proto" style={{ '--accent': accent } as CSSProperties}>
            <StyleA screen={screen} />
            <nav className="fixed top-3 left-1/2 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/90 p-1.5 font-mono text-xs text-white shadow-2xl">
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
                        aria-label={`Color ${c}`}
                        onClick={() => set('accent', c)}
                        className={`h-4 w-4 rounded-full ${c === accent ? 'ring-2 ring-white ring-offset-1 ring-offset-black' : ''}`}
                        style={{ background: c }}
                    />
                ))}
            </nav>
        </div>
    )
}
