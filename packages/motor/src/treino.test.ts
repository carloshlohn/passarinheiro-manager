import { expect, test } from 'vitest'
import { semanaDeMuda, treinarSemana, type AveEmTreino } from './treino.ts'

const cinco = (n: number) => ({ fibra: n, ritmo: n, folego: n, regularidade: n, temperamento: n })
const ave = (e: Partial<AveEmTreino> = {}): AveEmTreino => ({
  atributos: cinco(30),
  potencial: cinco(80),
  estados: { forma: 60, energia: 60, fogo: 50 },
  ...e,
})

test('cada turno fecha 4,5% do que falta no principal e 1,5% no secundário', () => {
  const { atributos } = treinarSemana(ave(), ['voadeira', 'descanso'])
  expect(atributos!.folego).toBeCloseTo(32.25)
  expect(atributos!.regularidade).toBeCloseTo(30.75)
  expect(atributos!.fibra).toBe(30)
})

test('repetir a atividade treina de novo, e a instalação multiplica', () => {
  expect(treinarSemana(ave(), ['voadeira', 'voadeira']).atributos!.folego).toBeCloseTo(34.39875)
  expect(treinarSemana(ave(), ['voadeira', 'descanso'], { voadeira: 1.25 }).atributos!.folego).toBeCloseTo(32.8125)
})

test('forma, energia e fogo seguem a tabela e o fim de semana', () => {
  // forma 60+4+2-3; energia 60-6-8+10; fogo 50+0+5, depois 10% em direção a 50
  expect(treinarSemana(ave(), ['voadeira', 'parelha']).estados).toEqual({ forma: 63, energia: 56, fogo: 54.5 })
})

test('estados ficam entre 0 e 100, e o atributo não passa do potencial', () => {
  const cheia = ave({ atributos: cinco(80), estados: { forma: 100, energia: 98, fogo: 0 } })
  const r = treinarSemana(cheia, ['voadeira', 'descanso'])
  expect(r.estados.energia).toBeLessThanOrEqual(100)
  expect(r.atributos).toEqual(cinco(80))
  expect(treinarSemana(ave({ estados: { forma: 1, energia: 2, fogo: 1 } }), ['descanso', 'descanso']).estados.forma).toBe(0)
})

test('fêmea só ganha forma e não tem fogo nem atributos', () => {
  const r = treinarSemana({ estados: { forma: 60, energia: 60, fogo: 0 } }, ['voadeira', 'descanso'])
  expect(r).toEqual({ estados: { forma: 61, energia: 74, fogo: 0 } })
  expect(() => treinarSemana({ estados: { forma: 60, energia: 60, fogo: 0 } }, ['parelha', 'descanso'])).toThrow(/parelha/)
})

test('não altera a ave recebida', () => {
  const a = ave()
  treinarSemana(a, ['parelha', 'parelha'])
  expect(a).toEqual(ave())
})

test('na muda a ave só descansa e a forma cai 5, até 30', () => {
  const r = semanaDeMuda(ave())
  expect(r.estados).toEqual({ forma: 55, energia: 90, fogo: 42.8 })
  expect(r.atributos).toEqual(cinco(30))
  expect(semanaDeMuda(ave({ estados: { forma: 32, energia: 60, fogo: 50 } })).estados.forma).toBe(30)
  expect(semanaDeMuda(ave({ estados: { forma: 20, energia: 60, fogo: 50 } })).estados.forma).toBe(20)
})
