type Tab<T extends string> = { value: T; label: string }

type Props<T extends string> = {
    label: string
    tabs: readonly Tab<T>[]
    selected: T
    onSelect: (value: T) => void
}

/** Segmented pill tabs, e.g. two views of the same list. */
export function Tabs<T extends string>({ label, tabs, selected, onSelect }: Props<T>) {
    return (
        <div role="tablist" aria-label={label} className="flex gap-1 self-start rounded-full bg-white p-1 shadow-card">
            {tabs.map((tab) => (
                <button key={tab.value} type="button" role="tab" aria-selected={selected === tab.value}
                        onClick={() => onSelect(tab.value)}
                        className={`min-h-11 rounded-full px-4 text-sm font-semibold ${selected === tab.value ? 'bg-accent text-white' : 'text-muted'}`}>
                    {tab.label}
                </button>
            ))}
        </div>
    )
}
