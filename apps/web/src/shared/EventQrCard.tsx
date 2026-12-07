import { useState } from 'react'
import DownloadEventQrButtons from './DownloadEventQrButtons'
import { eventLink } from './eventLink'
import { eventQrSvgPath } from './eventQrCode'
import { Button } from './ui/Button'
import { Card } from './ui/Card'
import { FullScreenDialog } from './ui/FullScreenDialog'
import { Icon } from './ui/Icon'

// The event's QR code: shown large to scan it at once, or downloaded to print it (RF-ORG-03, RF-MOD-05, RF-ADM-17).
export default function EventQrCard({ publicCode, eventName }: { publicCode: string; eventName: string }) {
    const [isShown, setIsShown] = useState(false)

    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Código QR</h2>
            <p className="text-sm text-muted">Imprímelo o compártelo: lleva a los invitados a la página del evento.</p>
            <Button fullWidth onClick={() => setIsShown(true)}>
                <Icon name="qr" />
                Mostrar QR
            </Button>
            <DownloadEventQrButtons publicCode={publicCode} eventName={eventName} />
            {isShown && (
                <FullScreenDialog title={eventName} onClose={() => setIsShown(false)}>
                    <EventQrImage link={eventLink(publicCode)} />
                </FullScreenDialog>
            )}
        </Card>
    )
}

// Fills FullScreenDialog's square card, so a 360 px phone or a laptop shows it whole.
export function EventQrImage({ link }: { link: string }) {
    const { path, size, quietZone } = eventQrSvgPath(link)
    const side = size + quietZone * 2

    return (
        <svg role="img" aria-label={`Código QR de ${link}`} viewBox={`${-quietZone} ${-quietZone} ${side} ${side}`}
             shapeRendering="crispEdges" className="size-full">
            {/* Black on white, never the accent: scanners need the contrast. */}
            <path d={path} fill="#000" />
        </svg>
    )
}
