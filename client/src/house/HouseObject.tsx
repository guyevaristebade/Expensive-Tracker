import type { ReactNode } from 'react'
import type { ObjectKind } from '../domain/objects'

const K = '#241B3A' // encre
const W = '#FFFFFF'
const Y = '#FFC93C' // lampe

/* Chaque objet tient dans 48 × 48, posé sur la ligne du bas. */
const SHAPES: Record<ObjectKind, ReactNode> = {
    sofa: (
        <>
            <rect x="5" y="16" width="38" height="22" rx="7" fill={W} />
            <path d="M24 17v14" stroke={K} strokeWidth="1.5" />
            <path
                d="M1 29a5 5 0 0 1 10 0v3h26v-3a5 5 0 0 1 10 0v14H1z"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path d="M6 43v5M42 43v5" stroke={K} strokeWidth="3" />
        </>
    ),
    lamp: (
        <>
            <path d="M14 4h20l6 17H8z" fill={Y} />
            <path d="M24 21v24" stroke={K} strokeWidth="2.5" />
            <rect x="14" y="45" width="20" height="3" rx="1.5" fill={K} />
        </>
    ),
    tv: (
        <>
            <rect x="2" y="8" width="44" height="28" rx="3" fill={K} />
            <rect x="5" y="11" width="38" height="22" rx="1" fill={W} />
            <path d="M5 33l12-12 8 7 6-5 12 10z" fill={Y} />
            <path d="M24 36v8M12 46.5h24" stroke={K} strokeWidth="3" />
        </>
    ),
    plant: (
        <>
            <path
                d="M24 34C10 32 7 20 9 13c9 1 15 9 15 21zM24 34c13-1 17-12 16-20-9 0-16 8-16 20zM24 30c-5-9-4-19 0-25 5 6 5 16 0 25z"
                fill="#2E7D57"
                stroke={K}
                strokeWidth="1.5"
            />
            <path
                d="M13 34h22l-3 14H16z"
                fill={W}
                stroke={K}
                strokeWidth="1.5"
            />
        </>
    ),
    fridge: (
        <>
            <rect
                x="10"
                y="1"
                width="28"
                height="46"
                rx="4"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path d="M10 18h28M15 8v5M15 24v9" stroke={K} strokeWidth="2.5" />
            <rect x="24" y="23" width="8" height="8" fill={Y} />
        </>
    ),
    coffee: (
        <>
            <path d="M8 10h32v9H26v3h-7v-3h-3v21h24v8H8z" fill={K} />
            <circle cx="34" cy="14.5" r="2" fill={Y} />
            <path d="M20 29h13v5a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z" fill={W} />
            <path
                d="M33 31h2a2 2 0 0 1 0 5h-2"
                stroke={W}
                strokeWidth="2"
                fill="none"
            />
        </>
    ),
    bed: (
        <>
            <path d="M2 14v34M46 30v18" stroke={K} strokeWidth="3.5" />
            <rect x="4" y="30" width="42" height="12" rx="3" fill={W} />
            <rect x="6" y="23" width="13" height="8" rx="3.5" fill={Y} />
            <path d="M22 28h20a4 4 0 0 1 4 4v7H22z" fill={K} />
        </>
    ),
    bike: (
        <g fill="none" stroke={K} strokeWidth="2.5">
            <circle cx="11" cy="37" r="9.5" stroke={W} />
            <circle cx="37" cy="37" r="9.5" stroke={W} />
            <path d="M11 37l8-17h13l5 17M19 20l6 17h-14M25 37l8-15M16 16h7M31 15h6" />
        </g>
    ),
    books: (
        <>
            <rect
                x="6"
                y="16"
                width="9"
                height="32"
                fill={W}
                stroke={K}
                strokeWidth="1.5"
            />
            <rect
                x="15"
                y="10"
                width="8"
                height="38"
                fill={Y}
                stroke={K}
                strokeWidth="1.5"
            />
            <rect x="23" y="20" width="7" height="28" fill={K} />
            <path
                d="M31 21l8-2 6 28-8 1z"
                fill={W}
                stroke={K}
                strokeWidth="1.5"
            />
        </>
    ),
    laptop: (
        <>
            <rect x="8" y="17" width="32" height="22" rx="2.5" fill={K} />
            <rect x="11" y="20" width="26" height="16" fill={W} />
            <path d="M14 25h12M14 29h17" stroke={K} strokeWidth="2" />
            <path d="M2 40h44l-3 5H5z" fill={W} stroke={K} strokeWidth="1.5" />
        </>
    ),
    table: (
        <>
            <rect
                x="2"
                y="24"
                width="44"
                height="5"
                rx="1.5"
                fill={W}
                stroke={K}
                strokeWidth="1.5"
            />
            <path d="M7 29v19M41 29v19" stroke={K} strokeWidth="3" />
            <path d="M20 14h9v10h-9z" fill={Y} />
        </>
    ),
    chair: (
        <>
            <rect
                x="13"
                y="3"
                width="21"
                height="21"
                rx="6"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <rect
                x="10"
                y="27"
                width="28"
                height="7"
                rx="3.5"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path
                d="M24 34v8M12 46l12-5 12 5"
                stroke={K}
                strokeWidth="3"
                fill="none"
            />
        </>
    ),
    washer: (
        <>
            <rect
                x="6"
                y="6"
                width="36"
                height="42"
                rx="4"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path d="M11 12h10" stroke={K} strokeWidth="2.5" />
            <circle cx="36" cy="12" r="2.5" fill={Y} />
            <circle cx="24" cy="30" r="11" fill={K} />
            <path d="M16 31q4-4 8 0t8 0a8 8 0 0 1-16 0" fill="#9ED0F4" />
        </>
    ),
    pot: (
        <>
            <path
                d="M8 24h32v16a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path d="M3 29h5M40 29h5" stroke={K} strokeWidth="3.5" />
            <path
                d="M7 23a17 9 0 0 1 34 0z"
                fill={Y}
                stroke={K}
                strokeWidth="2"
            />
            <circle cx="24" cy="12" r="2.5" fill={K} />
        </>
    ),
    clothes: (
        <>
            <path
                d="M24 10V6a3 3 0 1 1 3 3"
                stroke={K}
                strokeWidth="2"
                fill="none"
            />
            <path
                d="M18 11h12l12 8-4 9-4-2v22H14V26l-4 2-4-9z"
                fill={W}
                stroke={K}
                strokeWidth="2"
            />
            <path d="M24 12v36" stroke={K} strokeWidth="1.5" />
            <circle cx="28" cy="25" r="1.6" fill={K} />
            <circle cx="28" cy="34" r="1.6" fill={K} />
        </>
    ),
    basket: (
        <>
            <path
                d="M12 26q4-15 9 0M24 26V9l6 17"
                fill="#2E7D57"
                stroke={K}
                strokeWidth="1.5"
            />
            <circle cx="35" cy="22" r="6" fill={Y} />
            <path d="M5 25h38l-4 23H9z" fill={W} stroke={K} strokeWidth="2" />
            <path
                d="M8 34h32M17 26l2 21M31 26l-2 21"
                stroke={K}
                strokeWidth="1.2"
            />
        </>
    ),
    box: (
        <>
            <rect
                x="6"
                y="17"
                width="36"
                height="31"
                rx="2"
                fill="#E3B47C"
                stroke={K}
                strokeWidth="2"
            />
            <rect x="20" y="17" width="8" height="12" fill={Y} />
            <path d="M12 41h9" stroke={K} strokeWidth="2.5" />
        </>
    ),
}

export const HouseObject = ({ kind }: { kind: ObjectKind }) => SHAPES[kind]

/** Le même objet, hors de la maison : listes, fiches. */
export const ObjectIcon = ({
    kind,
    color,
    size = 48,
}: {
    kind: ObjectKind
    color: string
    size?: number
}) => (
    <svg
        width={size}
        height={size}
        viewBox="-8 -10 64 64"
        aria-hidden
        className="shrink-0 rounded-lg"
        style={{ background: color }}
    >
        {SHAPES[kind]}
    </svg>
)
