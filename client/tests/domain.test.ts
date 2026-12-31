import { describe, expect, it } from 'vitest'
import { demoHome } from '../src/data/demo'
import { addMonths, daysBetween, workTime } from '../src/domain/format'
import { kindOf } from '../src/domain/objects'
import { parseExpense } from '../src/domain/parse'
import {
    asleep,
    costPerUse,
    lightLevels,
    monthly,
    warranties,
} from '../src/domain/stats'

const today = '2026-12-31' // un jeudi
const { rooms, items } = demoHome(today)
const parse = (s: string) => parseExpense(s, rooms, today)

describe('parseExpense', () => {
    it('lit une phrase complète', () => {
        expect(parse('canapé 640 salon hier garantie 5 ans')).toMatchObject({
            name: 'Canapé',
            price: 640,
            purchase_date: '2026-12-30',
            warranty_months: 60,
            uses: 0,
            room: { id: 'r-salon' },
        })
    })
    it('garde les nombres du nom et prend le dernier comme prix', () => {
        expect(parse('télé 55 pouces 499')).toMatchObject({
            name: 'Télé 55 pouces',
            price: 499,
        })
    })
    it('préfère le nombre suivi de €', () => {
        expect(parse('casque 89,90€ modèle 700')).toMatchObject({
            name: 'Casque modèle 700',
            price: 89.9,
        })
    })
    it('lit les milliers', () => {
        expect(parse('ordinateur 1 299 €')).toMatchObject({
            name: 'Ordinateur',
            price: 1299,
        })
    })
    it('devine la pièce à partir de l’objet', () => {
        expect(parse('matelas 390').room?.id).toBe('r-chambre')
    })
    it('ne suit ni garantie ni usage pour les courses', () => {
        expect(parse('courses 45,20')).toMatchObject({
            price: 45.2,
            uses: null,
            warranty_months: null,
        })
    })
    it('comprend les dates', () => {
        expect(parse('lampe 20 lundi').purchase_date).toBe('2026-12-28')
        expect(parse('lampe 20 jeudi').purchase_date).toBe('2026-12-24')
        expect(parse('lampe 20 le 12/03').purchase_date).toBe('2026-03-12')
        expect(parse('lampe 20 il y a 3 jours').purchase_date).toBe(
            '2026-12-28'
        )
        expect(parse('lampe 20 31/02').purchase_date).toBe(today)
    })
    it('ne plante pas sur une phrase vide ou un nom de pièce piégé', () => {
        expect(parse('')).toMatchObject({ name: '', price: null, room: null })
        const odd = [{ ...rooms[0], name: 'Coin (tv' }]
        expect(parseExpense('pouf 20 coin (tv', odd, today).room?.name).toBe(
            'Coin (tv'
        )
    })
})

describe('stats', () => {
    it('calcule le coût par utilisation', () => {
        const coffee = items.find((i) => i.name === 'Machine à café')!
        expect(costPerUse(coffee)).toBeCloseTo(0.525)
        expect(costPerUse({ ...coffee, uses: 0 })).toBeNull()
    })
    it('repère les objets qui dorment', () => {
        expect(asleep(items, today).map((i) => i.name)).toEqual([
            'Robot de cuisine',
        ])
    })
    it('trie les garanties par échéance', () => {
        const list = warranties(items, today)
        expect(list[0].item.name).toBe('Télé')
        expect(list[0].left).toBeGreaterThan(0)
    })
    it('couvre chaque mois sans trou et sans perdre un euro', () => {
        const months = monthly(items, today)
        expect(months.at(-1)?.month).toBe('2026-12')
        expect(months.reduce((t, m) => t + m.total, 0)).toBeCloseTo(
            items.reduce((t, i) => t + i.price, 0)
        )
    })
    it('éteint les pièces vides', () => {
        expect(lightLevels(rooms, [])).toEqual([0, 0, 0, 0])
    })
})

describe('dates et textes', () => {
    it('ne déborde pas en fin de mois', () => {
        expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
        expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
    })
    it('convertit en temps de travail', () => {
        expect(workTime(6, 12)).toBe('30 min')
        expect(workTime(42, 12)).toBe('3 h 30')
        expect(workTime(640, 12)).toBe('53 h')
    })
    it('dessine un carton par défaut', () => {
        expect(kindOf('Truc mystérieux')).toBe('box')
        expect(kindOf('Vélo')).toBe('bike')
        expect(kindOf('Courses')).toBe('basket')
    })
})
