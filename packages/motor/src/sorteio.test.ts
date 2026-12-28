import { expect, test } from 'vitest'
import { criarSorteio, type Sorteio } from './sorteio.ts'

const serie = (s: Sorteio) => Array.from({ length: 5 }, () => s.uniforme())

test('mesma chave repete a série', () => {
  expect(serie(criarSorteio('avô', 1, 'roda'))).toEqual(serie(criarSorteio('avô', 1, 'roda')))
})

test('partes não se confundem ao juntar', () => {
  expect(serie(criarSorteio('a', 12))).not.toEqual(serie(criarSorteio('a1', 2)))
})

test('chave vazia funciona', () => {
  const v = criarSorteio('').uniforme()
  expect(v).toBeGreaterThanOrEqual(0)
  expect(v).toBeLessThan(1)
})

test('médias corretas em 20.000 sorteios', () => {
  const s = criarSorteio('medias')
  const n = 20000
  const media = (f: () => number) => Array.from({ length: n }, f).reduce((a, b) => a + b, 0) / n
  expect(media(() => s.uniforme())).toBeCloseTo(0.5, 1)
  expect(Math.abs(media(() => s.normal(10, 2)) - 10)).toBeLessThan(0.1)
  expect(Math.abs(media(() => s.poisson(9)) - 9)).toBeLessThan(0.15)
})

test('normal respeita o desvio', () => {
  const s = criarSorteio('desvio')
  const n = 20000
  const v = Array.from({ length: n }, () => s.normal(0, 2) ** 2).reduce((a, b) => a + b, 0) / n
  expect(Math.abs(Math.sqrt(v) - 2)).toBeLessThan(0.05)
})

test('poisson de média zero ou negativa é zero', () => {
  expect(criarSorteio('p').poisson(0)).toBe(0)
  expect(criarSorteio('p').poisson(-3)).toBe(0)
})

test('inteiro cobre só o intervalo pedido', () => {
  const s = criarSorteio('i')
  expect([...new Set(Array.from({ length: 200 }, () => s.inteiro(3)))].sort()).toEqual([0, 1, 2])
})

test('embaralhar preserva itens e entrada, e muda a ordem', () => {
  const a = Array.from({ length: 20 }, (_, i) => i)
  const b = criarSorteio('e').embaralhar(a)
  expect([...b].sort((x, y) => x - y)).toEqual(a)
  expect(b).not.toEqual(a)
  expect(a).toEqual(Array.from({ length: 20 }, (_, i) => i))
})
