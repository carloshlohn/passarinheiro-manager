// @vitest-environment jsdom
import { beforeEach, expect, test } from 'vitest'
import {
  OFERTAS, avancarSemana, carregar, comecarObra, comprar, data, ehEtapa, faixa, fecharTorneio, gravar, novaCarreira,
  proximaEtapa, type Estado,
} from './estado.ts'

const e = novaCarreira('t')
const varias = (s: Estado, n: number) => Array.from({ length: n }).reduce<Estado>((x) => avancarSemana(x), s)
beforeEach(() => localStorage.clear())

test('calendário começa em julho e a primeira etapa é na segunda semana de agosto', () => {
  expect(data(21)).toBe('Julho, semana 1')
  expect(data(26)).toBe('Agosto, semana 2')
  expect(data(48)).toBe('Janeiro, semana 4')
  expect([25, 26, 27, 48, 50].map(ehEtapa)).toEqual([false, true, false, true, false])
  expect(proximaEtapa(e)).toBe('Em 5 semanas')
})

test('avançar a semana treina, paga as contas e para no fim da temporada', () => {
  const s = avancarSemana(e)
  expect(s.semana).toBe(22)
  expect(s.dinheiro).toBe(2500 + 400 - 150 - 18)
  expect(s.aves[0]!.atributos!.folego).toBeGreaterThan(e.aves[0]!.atributos!.folego)
  expect(varias(e, 60).semana).toBe(48)
})

test('obra cobra na hora, leva duas semanas e não se repete', () => {
  const s = comecarObra(e, 'voadeira') as Estado
  expect(s.dinheiro).toBe(1000)
  expect(avancarSemana(s).voadeira.nivel).toBe(0)
  expect(varias(s, 2).voadeira).toEqual({ nivel: 1, semanas: 0 })
  expect(typeof comecarObra(s, 'voadeira')).toBe('string')
  expect(comecarObra({ ...e, dinheiro: 100 }, 'escuta')).toContain('1.400')
})

test('comprar respeita saldo e vagas', () => {
  const s = comprar(e, OFERTAS[0]!) as Estado
  expect(s.dinheiro).toBe(1520)
  expect(s.aves.at(-1)!.nome).toBe('Pingo')
  expect(typeof comprar({ ...e, dinheiro: 10 }, OFERTAS[0]!)).toBe('string')
  expect(typeof comprar({ ...e, aves: [...e.aves, ...e.aves] }, OFERTAS[0]!)).toBe('string')
})

test('torneio paga prêmio, dá reputação e cansa a ave', () => {
  const s = fecharTorneio(e, 'faisca', { posicao: 2, pontos: 29, cantos: 90, minutosFrios: 0, foiFinal: true })
  expect(s.dinheiro).toBe(2500 - 50 + 350)
  expect(s.reputacao).toBe(2)
  expect(s.aves[0]!.estados).toEqual({ forma: 62, energia: 62, fogo: 64 })
  const fora = fecharTorneio(e, 'faisca', { posicao: null, pontos: 0, cantos: 0, minutosFrios: 4, foiFinal: false })
  expect(fora.aves[0]!.estados).toEqual({ forma: 62, energia: 69, fogo: 52 })
})

test('a faixa sempre contém o potencial', () => {
  for (const a of [...e.aves, ...OFERTAS.map((o) => o.ave)])
    for (const c of ['fibra', 'ritmo', 'folego', 'regularidade', 'temperamento'] as const) {
      const [de, ate] = faixa(a, c)
      expect(a.potencial[c]).toBeGreaterThanOrEqual(de)
      expect(a.potencial[c]).toBeLessThanOrEqual(ate)
    }
})

test('save volta igual, e save estragado é ignorado', () => {
  expect(carregar()).toBeNull()
  expect(gravar(e)).toBe(true)
  expect(carregar()).toEqual(e)
  localStorage.setItem('passarinheiro.carreira', '{quebrado')
  expect(carregar()).toBeNull()
})
