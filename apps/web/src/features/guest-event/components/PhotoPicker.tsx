import type { ChangeEvent } from 'react'

const ACCEPTED_TYPES = 'image/jpeg,image/png,image/webp,image/heic'

type Props = {
    color: string
    disabled: boolean
    onSelect: (files: File[]) => void
}

export function PhotoPicker({ color, disabled, onSelect }: Props) {
    function handleChange(event: ChangeEvent<HTMLInputElement>) {
        const files = Array.from(event.target.files ?? []).slice(0, 1)
        event.target.value = ''

        if (files.length > 0) {
            onSelect(files)
        }
    }

    return (
        <div className="mt-auto flex flex-col gap-3">
            <label
                className="cursor-pointer rounded-lg py-3 text-center font-semibold text-white has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
                style={{ backgroundColor: color }}
            >
                Tomar foto
                <input
                    type="file"
                    accept={ACCEPTED_TYPES}
                    capture="environment"
                    className="hidden"
                    disabled={disabled}
                    onChange={handleChange}
                />
            </label>
        </div>
    )
}
