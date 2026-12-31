import { addDays, addMonths, toDay } from '../domain/format'
import type { HomeData } from '../domain/types'

/** Une maison d'exemple, datée par rapport à aujourd'hui pour rester vivante. */
export const demoHome = (today = toDay(new Date())): HomeData => {
    const ago = (months: number, days = 0) =>
        addDays(addMonths(today, -months), -days)
    const rooms = [
        {
            id: 'r-salon',
            name: 'Salon',
            color: '#F2789F',
            description: 'Là où on s’affale',
        },
        {
            id: 'r-cuisine',
            name: 'Cuisine',
            color: '#F58A3C',
            description: 'Café, repas, courses',
        },
        {
            id: 'r-chambre',
            name: 'Chambre',
            color: '#7C8CF0',
            description: 'Dormir et s’habiller',
        },
        {
            id: 'r-bureau',
            name: 'Bureau',
            color: '#2FA58B',
            description: 'Travail et études',
        },
    ]
    let n = 0
    const item = (
        room_id: string,
        name: string,
        price: number,
        purchase_date: string,
        uses: number | null,
        warranty_months: number | null
    ) => ({
        id: `i-${++n}`,
        room_id,
        name,
        price,
        purchase_date,
        uses,
        warranty_months,
        description: '',
    })

    return {
        rooms,
        items: [
            item('r-salon', 'Canapé', 640, ago(10, 4), 286, 60),
            item('r-salon', 'Télé', 429, ago(23, 12), 410, 24),
            item('r-salon', 'Lampe', 59, ago(7, 2), 180, 24),
            item('r-salon', 'Plante', 34, ago(5), null, null),
            item('r-cuisine', 'Machine à café', 189, ago(9, 9), 360, 24),
            item('r-cuisine', 'Robot de cuisine', 249, ago(8, 1), 4, 24),
            item('r-cuisine', 'Frigo', 520, ago(18), null, 24),
            item('r-cuisine', 'Courses', 86.4, ago(0, 3), null, null),
            item('r-chambre', 'Matelas', 390, ago(11, 20), 335, 120),
            item('r-chambre', 'Manteau', 145, ago(2, 6), 38, 24),
            item('r-bureau', 'Ordinateur', 899, ago(6, 15), 160, 24),
            item('r-bureau', 'Chaise de bureau', 169, ago(4, 3), 82, 24),
            item('r-bureau', 'Livres de cours', 72, ago(3, 8), 21, null),
        ],
        wishes: [
            {
                id: 'w-1',
                name: 'Casque sans fil',
                price: 229,
                room_id: 'r-bureau',
                created_on: addDays(today, -7),
                decide_on: today,
                status: 'waiting',
            },
            {
                id: 'w-2',
                name: 'Friteuse à air',
                price: 119,
                room_id: 'r-cuisine',
                created_on: addDays(today, -11),
                decide_on: addDays(today, 19),
                status: 'waiting',
            },
            {
                id: 'w-3',
                name: 'Vélo d’appartement',
                price: 310,
                room_id: 'r-salon',
                created_on: addDays(today, -48),
                decide_on: addDays(today, -18),
                status: 'dropped',
            },
        ],
        hourlyRate: 12,
    }
}

export const emptyHome = (): HomeData => ({
    rooms: [],
    items: [],
    wishes: [],
    hourlyRate: null,
})
