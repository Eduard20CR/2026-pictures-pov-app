import type { ChangeEvent } from 'react'
import { buttonClasses } from '../../../shared/ui/buttonClasses'
import { Icon } from '../../../shared/ui/Icon'

const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp,image/heic'

type Props = {
    disabled: boolean
    onSelect: (files: File[]) => void
}

export function PhotoPicker({ disabled, onSelect }: Props) {
    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(event.target.files ?? []).slice(0, 1)
        event.target.value = ''

        if (files.length > 0) {
            onSelect(files)
        }
    }

    // A label styled as the primary button: tapping it opens the camera.
    return (
        <label className={`${buttonClasses('primary', true, true)} cursor-pointer has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent has-[:focus-visible]:ring-offset-2`}>
            <Icon name="camera" />
            Tomar foto
            <input
                type="file"
                accept={ACCEPTED_TYPES}
                capture="environment"
                // sr-only, not hidden: the input stays reachable by keyboard.
                className="sr-only"
                disabled={disabled}
                onChange={handleChange}
            />
        </label>
    )
}
