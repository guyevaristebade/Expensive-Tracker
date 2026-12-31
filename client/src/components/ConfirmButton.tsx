import { useState } from 'react'

/** Supprimer demande un second appui, au même endroit. */
export const ConfirmButton = ({
    label,
    confirm,
    onConfirm,
}: {
    label: string
    confirm: string
    onConfirm: () => void
}) => {
    const [armed, setArmed] = useState(false)
    return (
        <button
            type="button"
            className={`btn w-full ${armed ? 'bg-berry text-white' : 'text-berry btn-line'}`}
            onClick={() => (armed ? onConfirm() : setArmed(true))}
            onBlur={() => setArmed(false)}
        >
            {armed ? confirm : label}
        </button>
    )
}
