type Color = { value: string; name: string }

type Props = {
    label: string
    name: string
    colors: readonly Color[]
    /** The checked color; a value outside `colors` checks none. */
    selected: string | null
    onSelect: (value: string) => void
}

/** Radio group of color swatches, each named so the choice never depends on color alone. */
export function ColorPicker({ label, name, colors, selected, onSelect }: Props) {
    return (
        <fieldset role="radiogroup" aria-label={label} className="flex flex-col gap-1.5">
            <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
            <div className="grid grid-cols-3 gap-2">
                {colors.map((color) => (
                    <label key={color.value}
                           className="flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border border-line bg-white px-3 py-2 text-sm has-checked:border-ink has-checked:font-semibold has-focus-visible:outline-3">
                        <input type="radio" name={name} value={color.value} checked={selected === color.value}
                               onChange={() => onSelect(color.value)} className="sr-only" />
                        <span aria-hidden className="h-6 w-6 shrink-0 rounded-full" style={{ backgroundColor: color.value }} />
                        {color.name}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}
