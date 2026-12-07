import CopyEventLinkButton from './CopyEventLinkButton'
import { eventLink } from './eventLink'
import { Card } from './ui/Card'

// The event's public guest link and its copy button (RF-ORG-02, RF-MOD-05, RF-ADM-16).
export default function GuestLinkCard({ publicCode }: { publicCode: string }) {
    return (
        <Card className="flex flex-col gap-3">
            <h2 className="text-lg font-bold">Enlace para invitados</h2>
            <p className="rounded-2xl bg-stone-100 px-4 py-3 text-sm break-all">{eventLink(publicCode)}</p>
            <CopyEventLinkButton publicCode={publicCode} fullWidth />
        </Card>
    )
}
