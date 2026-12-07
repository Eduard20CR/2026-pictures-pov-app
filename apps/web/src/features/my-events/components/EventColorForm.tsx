import { useState, type SubmitEvent } from 'react'
import { EVENT_COLORS, isReadableColor } from '../../../shared/eventColors'
import { useEditEvent } from '../hooks/useEditEvent'
import { Button } from '../../../shared/ui/Button'
import { Card } from '../../../shared/ui/Card'
import { ColorPicker } from '../../../shared/ui/ColorPicker'
import { ErrorText } from '../../../shared/ui/ErrorText'

/** Picks the event color shown on the guest page (RF-ORG-08). Organizer only: the server answers 403 to a moderator (RN-05). */
export default function EventColorForm({ eventId, color }: { eventId: string; color: string }) {
    const editing = useEditEvent(eventId)
    const [selected, setSelected] = useState(color)
    const [saved, setSaved] = useState(false)

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!isReadableColor(selected)) return
        setSaved(false)
        editing.mutate({ color: selected }, { onSuccess: () => setSaved(true) })
    }

    return (
        <Card>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <ColorPicker label="Color del evento" name="color" colors={EVENT_COLORS} otherLabel="Otro color" selected={selected}
                             onSelect={(value) => { setSelected(value); setSaved(false) }} />
                <p className="text-sm text-muted">Se usa en la página de los invitados.</p>
                {!isReadableColor(selected) && <ErrorText>Este color no se lee bien con texto blanco. Elige uno más oscuro.</ErrorText>}
                {editing.isError && <ErrorText>No se pudo guardar el color. Intenta de nuevo.</ErrorText>}
                <Button type="submit" disabled={editing.isPending || !isReadableColor(selected)} fullWidth>
                    {editing.isPending ? 'Guardando...' : 'Guardar color'}
                </Button>
                {saved && <p role="status" className="text-sm">Color guardado.</p>}
            </form>
        </Card>
    )
}
