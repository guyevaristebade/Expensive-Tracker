import { euros, plural } from '../domain/format'
import { kindOf } from '../domain/objects'
import { lightLevels, sum } from '../domain/stats'
import type { Item, Room, Wish } from '../domain/types'
import { HouseObject } from './HouseObject'
import { houseLayout, slots, WIDTH } from './layout'

export const INK = '#241B3A'

export const Roof = ({
    roofBase,
    left,
    width,
    top,
}: ReturnType<typeof houseLayout>) => {
    const mid = left + width / 2
    return (
        <>
            <rect
                x={left + width - 82}
                y={top - 2}
                width="26"
                height="56"
                fill={INK}
            />
            <path
                d={`M${left - 16} ${roofBase + 7}L${mid} ${top}L${left + width + 16} ${roofBase + 7}z`}
                fill={INK}
                stroke={INK}
                strokeWidth="6"
                strokeLinejoin="round"
            />
            <circle cx={mid} cy={roofBase - 26} r="12" fill="#FFC93C" />
            <path
                d={`M${mid - 12} ${roofBase - 26}h24M${mid} ${roofBase - 38}v24`}
                stroke={INK}
                strokeWidth="2.5"
            />
        </>
    )
}

export const Ground = ({ y }: { y: number }) => (
    <rect x="-3000" y={y} width="6600" height="3000" fill="#3E9C6B" />
)

export const Parcel = ({ x, y }: { x: number; y: number }) => (
    <g transform={`translate(${x} ${y - 40}) scale(.84)`}>
        <HouseObject kind="box" />
    </g>
)

interface Props {
    rooms: Room[]
    items: Item[]
    wishes: Wish[]
    onRoom: (room: Room) => void
    onStep: () => void
    onEmpty: () => void
}

const activate = (fn: () => void) => ({
    role: 'button',
    tabIndex: 0,
    onClick: fn,
    onKeyDown: (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            fn()
        }
    },
})

export const House = ({
    rooms,
    items,
    wishes,
    onRoom,
    onStep,
    onEmpty,
}: Props) => {
    const plan = houseLayout(rooms.length)
    const lights = lightLevels(rooms, items)
    const waiting = wishes.filter((w) => w.status === 'waiting').length

    return (
        <svg
            viewBox={`0 0 ${WIDTH} ${plan.height}`}
            className="house block w-full overflow-visible"
            aria-label="Votre maison en coupe"
            role="group"
        >
            <Ground y={plan.ground} />
            <rect
                x={plan.left}
                y={plan.roofBase}
                width={plan.width}
                height={plan.ground - plan.roofBase}
                fill={INK}
            />
            <Roof {...plan} />
            {rooms.length === 0 && (
                <g
                    {...activate(onEmpty)}
                    aria-label="Ajouter une première pièce"
                >
                    <rect {...rect(plan.cells[0])} fill="#fff" />
                    <text
                        x={plan.cells[0].x + plan.cells[0].w / 2}
                        y={plan.cells[0].y + 58}
                        textAnchor="middle"
                        className="house-label"
                        fill={INK}
                    >
                        Ajouter une première pièce
                    </text>
                </g>
            )}
            {rooms.map((room, i) => {
                const cell = plan.cells[i]
                const own = items
                    .filter((x) => x.room_id === room.id)
                    .sort((a, b) => b.price - a.price)
                const shown = own.slice(0, cell.w > 200 ? 7 : 4)
                const places = slots(cell, shown.length)
                const chars = Math.floor(cell.w / 11)
                return (
                    <g
                        key={room.id}
                        className="house-room"
                        {...activate(() => onRoom(room))}
                        aria-label={`${room.name} : ${euros(sum(own))}, ${plural(own.length, 'achat')}`}
                    >
                        <rect {...rect(cell)} fill={room.color} />
                        <rect
                            {...rect(cell)}
                            fill={INK}
                            className="house-shade"
                            style={{ opacity: (1 - lights[i]) * 0.62 }}
                        />
                        <text
                            x={cell.x + 9}
                            y={cell.y + 20}
                            className="house-label"
                            fill="#fff"
                            stroke={INK}
                            strokeWidth="3"
                            paintOrder="stroke"
                        >
                            {room.name.length > chars
                                ? `${room.name.slice(0, chars - 1)}…`
                                : room.name}
                        </text>
                        <text
                            x={cell.x + 9}
                            y={cell.y + 37}
                            className="house-sum"
                            fill="#fff"
                            stroke={INK}
                            strokeWidth="3"
                            paintOrder="stroke"
                        >
                            {euros(sum(own))}
                        </text>
                        {shown.map((item, k) => (
                            <g key={item.id} className="house-item">
                                <g
                                    transform={`translate(${places[k].x} ${places[k].y}) scale(${places[k].size / 48})`}
                                >
                                    <HouseObject kind={kindOf(item.name)} />
                                </g>
                            </g>
                        ))}
                    </g>
                )
            })}
            {waiting > 0 && (
                <g
                    {...activate(onStep)}
                    aria-label={`Sur le palier : ${plural(waiting, 'envie')}`}
                    className="house-room"
                >
                    <rect
                        x={plan.step.x - 8}
                        y={plan.step.y - 62}
                        width="60"
                        height="66"
                        fill="transparent"
                    />
                    <Parcel {...plan.step} />
                    <circle
                        cx={plan.step.x + 36}
                        cy={plan.step.y - 30}
                        r="10"
                        fill="#C2255C"
                    />
                    <text
                        x={plan.step.x + 36}
                        y={plan.step.y - 25.5}
                        textAnchor="middle"
                        fill="#fff"
                        fontSize="13"
                        fontWeight="700"
                    >
                        {waiting}
                    </text>
                </g>
            )}
        </svg>
    )
}

const rect = ({
    x,
    y,
    w,
    h,
}: {
    x: number
    y: number
    w: number
    h: number
}) => ({ x, y, width: w, height: h })
