import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export const Sheet = ({
    title,
    onClose,
    children,
}: {
    title: string
    onClose: () => void
    children: ReactNode
}) => {
    const ref = useRef<HTMLDialogElement>(null)
    useEffect(() => {
        const dialog = ref.current
        if (dialog && !dialog.open) dialog.showModal()
        return () => dialog?.close()
    }, [])
    return (
        <dialog
            ref={ref}
            className="sheet"
            aria-label={title}
            onCancel={(e) => {
                e.preventDefault()
                onClose()
            }}
            onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="mb-4 flex items-center justify-between gap-4">
                <h2 className="text-2xl font-extrabold">{title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fermer"
                    className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-mist"
                >
                    <X aria-hidden />
                </button>
            </div>
            {children}
        </dialog>
    )
}
