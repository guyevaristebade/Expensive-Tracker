import { useId, type ComponentProps, type ReactNode } from 'react'

const Wrap = ({
    id,
    label,
    error,
    hint,
    children,
}: {
    id: string
    label: string
    error?: string
    hint?: string
    children: ReactNode
}) => (
    <div>
        <label htmlFor={id} className="mb-1 block font-semibold">
            {label}
        </label>
        {children}
        {error ? (
            <p
                id={`${id}-note`}
                className="mt-1 text-sm font-semibold text-berry"
            >
                {error}
            </p>
        ) : (
            hint && (
                <p id={`${id}-note`} className="mt-1 text-sm text-soft">
                    {hint}
                </p>
            )
        )}
    </div>
)

type Extra = { label: string; error?: string; hint?: string }

export const Field = ({
    label,
    error,
    hint,
    ...props
}: Extra & ComponentProps<'input'>) => {
    const id = useId()
    return (
        <Wrap {...{ id, label, error, hint }}>
            <input
                id={id}
                className="field"
                aria-invalid={!!error}
                aria-describedby={error || hint ? `${id}-note` : undefined}
                {...props}
            />
        </Wrap>
    )
}

export const SelectField = ({
    label,
    error,
    hint,
    children,
    ...props
}: Extra & ComponentProps<'select'>) => {
    const id = useId()
    return (
        <Wrap {...{ id, label, error, hint }}>
            <select
                id={id}
                className="field"
                aria-invalid={!!error}
                aria-describedby={error || hint ? `${id}-note` : undefined}
                {...props}
            >
                {children}
            </select>
        </Wrap>
    )
}
