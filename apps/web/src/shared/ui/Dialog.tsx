import { type ReactNode, type SubmitEvent, useId } from 'react'
import { IconBadge, type IconName } from './Icon'

type Props = {
    title: string
    description?: ReactNode
    icon?: IconName
    children?: ReactNode
    /** Buttons at the bottom; the primary one goes last. */
    actions?: ReactNode
    /** Called when Enter or a submit button submits the dialog. */
    onSubmit?: (event: SubmitEvent<HTMLFormElement>) => void
}

/**
 * Centered modal card over a dimmed page. The page behind must be `inert` while it is open.
 * Fits a 360 px screen and scrolls when its content is taller than the viewport.
 */
export function Dialog({ title, description, icon, children, actions, onSubmit }: Props) {
    const titleId = useId()

    return (
        <div className="fixed inset-0 z-40 flex justify-center overflow-y-auto bg-stone-900/40 p-4">
            <form
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onSubmit={onSubmit ?? ((e) => e.preventDefault())}
                // my-auto, not items-center: a card taller than the screen scrolls from its top instead of losing it.
                className="my-auto flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-white p-6 text-ink"
            >
                <div className="flex flex-col items-center gap-2 text-center">
                    {icon && <IconBadge name={icon} size="lg" />}
                    <h2 id={titleId} className="text-xl font-extrabold">{title}</h2>
                    {description && <p className="text-sm text-muted">{description}</p>}
                </div>
                {children}
                {actions && <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{actions}</div>}
            </form>
        </div>
    )
}
