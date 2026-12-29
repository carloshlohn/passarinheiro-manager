import { expect, test } from 'vitest'
import { avancarSemana, lerCarreira, mudarAve, novaCarreira, previsao, type Estado } from './estado.ts'
import { geral, ganhosDaSemana, marcos } from './evolucao.ts'

const passar = (e: Estado, n: number) => {
  for (let i = 0; i < n; i++) e = avancarSemana(e).estado
  return e
}
const faisca = (e: Estado) => e.aves.find((a) => a.id === 'faisca')!

test('a semana de treino fica anotada, com o ganho de cada atributo', () => {
  const antes = novaCarreira('evo')
  const a = faisca(passar(antes, 1))
  expect(a.evolucao!.inicio).toEqual(faisca(antes).atributos)
  expect(a.evolucao!.ganho.folego).toBeCloseTo(a.atributos!.folego - faisca(antes).atributos!.folego)
  expect(a.evolucao!.ganho.fibra).toBe(0)
  expect(ganhosDaSemana(a).map(([c]) => c)).toEqual(['folego', 'temperamento', 'regularidade'])
})

test('o ponto de partida não muda, e a série guarda só as últimas 24 semanas', () => {
  const antes = novaCarreira('evo')
  const a = faisca(passar(antes, 27))
  expect(a.evolucao!.inicio).toEqual(faisca(antes).atributos)
  expect(a.evolucao!.serie).toHaveLength(24)
  expect(a.evolucao!.serie.at(-1)).toBeCloseTo(geral(a.atributos!), 1)
})

test('semana de descanso não mostra ganho da semana anterior', () => {
  const e = passar(novaCarreira('evo'), 1)
  const parada = mudarAve(e, 'faisca', (a) => ({ ...a, plano: ['descanso', 'descanso'] }))
  expect(ganhosDaSemana(faisca(passar(parada, 1)))).toEqual([])
})

test('fêmea não tem evolução de roda, e o registro sobrevive ao save', () => {
  const e = passar(novaCarreira('evo'), 1)
  expect(e.aves.find((a) => a.id === 'estrela')!.evolucao).toBeUndefined()
  expect(faisca(lerCarreira(JSON.stringify(e))!).evolucao).toEqual(faisca(e).evolucao)
})

test('na primeira semana, a previsão usa só a faixa estimada do potencial', () => {
  const e = novaCarreira('evo')
  const p = previsao(faisca(e), e)
  expect(p.folego).toBeGreaterThan(0.5)
  expect(p.fibra).toBe(0)
  const real = faisca(passar(e, 1)).evolucao!.ganho
  expect(Math.abs(p.folego - real.folego)).toBeLessThan(0.6)
})

test('passar de uma dezena vira notícia', () => {
  const e = novaCarreira('evo')
  const quase = mudarAve(e, 'faisca', (a) => ({ ...a, atributos: { ...a.atributos!, folego: 39.8 } }))
  expect(marcos(quase, passar(quase, 1))).toEqual([{ nome: 'Faísca', campo: 'folego', valor: 40 }])
  expect(marcos(e, e)).toEqual([])
})

test('depois de uma semana de treino, a previsão acerta o ganho da próxima', () => {
  const e = passar(novaCarreira('evo'), 1)
  const p = previsao(faisca(e), e)
  const real = faisca(passar(e, 1)).evolucao!.ganho
  for (const c of ['folego', 'temperamento', 'regularidade'] as const) expect(p[c]).toBeCloseTo(real[c])
})
