import { useState } from 'react'
import { eventLink } from './eventLink'
import { downloadEventQrPdf, downloadEventQrPng } from './eventQrCode'
import { Button } from './ui/Button'
import { Icon } from './ui/Icon'
import { ErrorText } from './ui/ErrorText'

// Printable QR code of the event link, for organizers, moderators and administrators alike (RF-ORG-03, RF-MOD-05, RF-ADM-17).
export default function DownloadEventQrButtons({ publicCode, eventName }: { publicCode: string; eventName: string }) {
    const [failed, setFailed] = useState(false)
    const fileBase = `qr-${publicCode}`

    async function download(save: (link: string) => Promise<void>) {
        setFailed(false)
        try {
            await save(eventLink(publicCode))
        } catch {
            setFailed(true)
        }
    }

    return (
        <div className="flex flex-col gap-2">
            <Button
                variant="secondary"
                fullWidth
                onClick={() => download((link) => downloadEventQrPng(link, `${fileBase}.png`))}
            >
                <Icon name="download" />
                Descargar QR (PNG)
            </Button>
            <Button
                variant="secondary"
                fullWidth
                onClick={() => download((link) => downloadEventQrPdf(link, eventName, `${fileBase}.pdf`))}
            >
                <Icon name="download" />
                Descargar QR (PDF)
            </Button>
            {failed && <ErrorText>No se pudo generar el código QR. Intenta de nuevo.</ErrorText>}
        </div>
    )
}
