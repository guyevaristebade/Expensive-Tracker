import type { ReactNode } from 'react'

export const Page = ({
    title,
    intro,
    action,
    children,
}: {
    title: string
    intro?: ReactNode
    action?: ReactNode
    children: ReactNode
}) => (
    <div className="mx-auto max-w-4xl px-5 py-8 lg:py-12">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1 className="text-4xl font-extrabold md:text-5xl">{title}</h1>
                {intro && (
                    <p className="mt-2 max-w-[60ch] text-lg text-soft">
                        {intro}
                    </p>
                )}
            </div>
            {action}
        </header>
        {children}
    </div>
)

export const Empty = ({
    title,
    text,
    action,
}: {
    title: string
    text: string
    action?: ReactNode
}) => (
    <div className="rounded-2xl bg-mist px-6 py-10 text-center">
        <h2 className="text-2xl font-extrabold">{title}</h2>
        <p className="mx-auto mt-2 max-w-[48ch] text-soft">{text}</p>
        {action && <div className="mt-5">{action}</div>}
    </div>
)
