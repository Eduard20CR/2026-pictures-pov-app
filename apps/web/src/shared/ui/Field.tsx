import { type InputHTMLAttributes, type ReactNode, useId } from 'react'

type Props = InputHTMLAttributes<HTMLInputElement> & {
    label: string
    hint?: string
    error?: string
}

/** Labelled text input; the hint and error are announced with the field. */
export function Field({ label, hint, error, id, className = '', ...rest }: Props) {
    const generated = useId()
    const inputId = id ?? generated
    const hintId = hint ? `${inputId}-hint` : undefined
    const errorId = error ? `${inputId}-error` : undefined

    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={inputId} className="text-sm font-semibold break-words">{label}</label>
            <input
                id={inputId}
                aria-invalid={error ? true : undefined}
                aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
                className={`min-h-11 rounded-2xl border border-line bg-white px-4 py-3 aria-invalid:border-red-500 ${className}`}
                {...rest}
            />
            {hint && <p id={hintId} className="text-sm text-muted">{hint}</p>}
            {error && <p id={errorId} role="alert" className="text-sm text-red-700">{error}</p>}
        </div>
    )
}

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { children: ReactNode }

export function Checkbox({ children, className = '', ...rest }: CheckboxProps) {
    return (
        <label className={`flex items-start gap-2.5 text-sm ${className}`}>
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-accent" {...rest} />
            <span>{children}</span>
        </label>
    )
}
