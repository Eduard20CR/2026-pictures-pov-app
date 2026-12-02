import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from './Icon'

type Props = {
    /** guest: white background, narrow centered column. app: cream background, wide column for card grids. */
    tone?: 'guest' | 'app'
    title?: ReactNode
    /** Link target of the back button; no button when absent. */
    backTo?: string
    /** Small elements next to the title, e.g. a badge or an icon button. */
    headerActions?: ReactNode
    /** The screen's main action, fixed at the bottom within thumb reach. */
    bottomAction?: ReactNode
    /** Hide the bottom bar from 640 px up, when the page shows its action elsewhere (the landing hero). */
    bottomActionMobileOnly?: boolean
    children: ReactNode
}

/** Mobile-first page: header, content and a fixed bottom action. */
export function PageLayout({ tone = 'app', title, backTo, headerActions, bottomAction, bottomActionMobileOnly = false, children }: Props) {
    const guest = tone === 'guest'
    const width = guest ? 'max-w-md' : 'max-w-5xl'

    return (
        <div className={`flex flex-1 flex-col ${guest ? 'bg-white' : 'bg-cream'}`}>
            <main className={`mx-auto flex w-full ${width} flex-1 flex-col gap-5 px-4 pt-5 pb-8`}>
                {(title || backTo || headerActions) && (
                    <header className="flex items-center gap-3">
                        {backTo && (
                            <Link to={backTo} aria-label="Atrás" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-card">
                                <Icon name="back" />
                            </Link>
                        )}
                        {title && <h1 className="min-w-0 flex-1 text-2xl font-extrabold break-words">{title}</h1>}
                        {headerActions}
                    </header>
                )}
                {children}
            </main>
            {bottomAction && (
                // sticky, not fixed: it stays at the bottom while scrolling and rests above the footer at the end.
                <div className={`sticky bottom-0 z-30 ${bottomActionMobileOnly ? 'sm:hidden' : ''} px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] backdrop-blur ${guest ? 'bg-white/90' : 'bg-cream/90'}`}>
                    {/* Guest: the action keeps the full column width; app screens use normal-size actions from 640 px up. */}
                    <div className={`mx-auto flex ${guest ? 'max-w-md' : 'max-w-md sm:max-w-5xl sm:justify-end sm:[&>*]:flex-none'} gap-2 [&>*]:flex-1`}>
                        {bottomAction}
                    </div>
                </div>
            )}
        </div>
    )
}
