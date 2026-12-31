import { useCallback, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type Notify } from './contexts'

export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [toast, setToast] = useState<{
        message: string
        kind: 'ok' | 'error'
    } | null>(null)
    const timer = useRef(0)

    const notify = useCallback<Notify>((message, kind = 'ok') => {
        clearTimeout(timer.current)
        setToast({ message, kind })
        timer.current = window.setTimeout(
            () => setToast(null),
            kind === 'error' ? 7000 : 3200
        )
    }, [])

    return (
        <ToastContext value={notify}>
            {children}
            <div
                role="status"
                className="pointer-events-none fixed inset-x-4 top-4 z-50 flex justify-center"
            >
                {toast && (
                    <p
                        className={`max-w-md rounded-lg px-4 py-3 font-semibold text-white shadow-xl ${
                            toast.kind === 'error' ? 'bg-berry' : 'bg-ink'
                        }`}
                    >
                        {toast.message}
                    </p>
                )}
            </div>
        </ToastContext>
    )
}
