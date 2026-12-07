type Color = { value: string; name: string }

type Props = {
    label: string
    name: string
    colors: readonly Color[]
    /** Label of the free color input under the swatches. */
    otherLabel: string
    /** The chosen color: a swatch when it is one of `colors`, otherwise the free color. */
    selected: string
    onSelect: (value: string) => void
}

/** Named color swatches as a radio group, so the choice never depends on color alone, plus any other color. */
export function ColorPicker({ label, name, colors, otherLabel, selected, onSelect }: Props) {
    const isOther = !colors.some((color) => color.value.toLowerCase() === selected.toLowerCase())
    const option = 'flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl border bg-white px-3 py-2 text-sm has-focus-visible:outline-3'

    return (
        <fieldset role="radiogroup" aria-label={label} className="flex flex-col gap-2">
            <legend className="mb-1.5 text-sm font-semibold">{label}</legend>
            <div className="grid grid-cols-3 gap-2">
                {colors.map((color) => (
                    <label key={color.value} className={`${option} border-line has-checked:border-ink has-checked:font-semibold`}>
                        <input type="radio" name={name} value={color.value} checked={!isOther && selected.toLowerCase() === color.value.toLowerCase()}
                               onChange={() => onSelect(color.value)} className="sr-only" />
                        <span aria-hidden className="h-6 w-6 shrink-0 rounded-full" style={{ backgroundColor: color.value }} />
                        {color.name}
                    </label>
                ))}
            </div>
            <label className={`${option} ${isOther ? 'border-ink font-semibold' : 'border-line'}`}>
                <input type="color" value={selected} onChange={(event) => onSelect(event.target.value)}
                       className="h-6 w-6 shrink-0 cursor-pointer rounded-full border-0 bg-transparent p-0" />
                {otherLabel}
            </label>
        </fieldset>
    )
}
