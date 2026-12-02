import type { ReactNode } from 'react'
import { Icon, type IconName } from '../../../shared/ui/Icon'

type PhotoProps = { caption: string; icon: IconName; className: string; delay: string }

/** Decorative instant photo: each guest, a point of view. */
function Photo({ caption, icon, className, delay }: PhotoProps) {
    return (
        <div className={`absolute ${className}`}>
            <div className="rounded-2xl bg-white p-2.5 pb-3 shadow-2xl motion-safe:animate-float" style={{ animationDelay: delay }}>
                <div className="grid aspect-square w-28 place-items-center rounded-xl bg-accent-soft text-accent sm:w-36">
                    <Icon name={icon} className="h-10 w-10" />
                </div>
                <p className="mt-2 text-center text-sm font-semibold text-ink">{caption}</p>
            </div>
        </div>
    )
}

type Props = {
    title: string
    subtitle: string
    /** Actions shown inside the hero from 640 px up; phones use the bottom bar. */
    actions: ReactNode
}

/** Landing page opening (#383): accent surface, headline and a collage of guests' photos. */
export function LandingHero({ title, subtitle, actions }: Props) {
    return (
        <section className="relative overflow-hidden rounded-3xl bg-accent px-6 py-10 text-white sm:px-10 md:py-14">
            <div aria-hidden className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <div aria-hidden className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-white/10 blur-2xl" />

            <div className="relative grid items-center gap-10 md:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <p className="flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold">
                        <Icon name="camera" className="h-4 w-4" />
                        Fotos de eventos
                    </p>
                    <h1 className="text-4xl leading-[1.1] font-extrabold break-words lg:text-5xl">{title}</h1>
                    <p className="max-w-md text-lg opacity-90">{subtitle}</p>
                    <div className="mt-2 hidden flex-wrap gap-3 sm:flex">{actions}</div>
                </div>

                <div aria-hidden className="relative mx-auto h-84 w-full max-w-sm sm:h-80">
                    <Photo caption="Ana" icon="image" className="top-4 left-0 -rotate-8" delay="0s" />
                    <Photo caption="Luis" icon="users" className="top-0 right-0 rotate-6" delay="-2s" />
                    <Photo caption="Sofía" icon="camera" className="right-2 bottom-0 rotate-2 sm:right-auto sm:left-1/2 sm:-translate-x-1/2" delay="-4s" />
                    <p className="absolute bottom-6 -left-2 z-10 flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-ink shadow-xl sm:-left-6">
                        <Icon name="check" className="h-4 w-4 text-accent" />
                        Sin cuenta
                    </p>
                </div>
            </div>
        </section>
    )
}
