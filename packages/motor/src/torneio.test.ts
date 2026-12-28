import { expect, test } from 'vitest'
import type { Concorrente } from './tipos.ts'
import {
  compararFinal,
  pontosDaPosicao,
  simularClassificatoria,
  simularFinal,
  vagasNaFinal,
  type Entrada,
} from './torneio.ts'

function ave(i: number, valor = 50): Concorrente {
  return {
    id: `ave${i}`,
    nome: `Ave ${i}`,
    criador: { nome: `Criadouro ${i}`, distanciaKm: i, idade: 20 + (i % 50) },
    atributos: { fibra: valor, ritmo: valor, folego: valor, regularidade: valor, temperamento: valor },
    estados: { forma: 80, energia: 90, fogo: 70 },
    canto: 60,
  }
}
const entrada = (n: number, semente = 't', valor = 50): Entrada => ({
  especie: 'coleiro',
  inscritos: Array.from({ length: n }, (_, i) => ave(i, valor)),
  semente,
})

test.each([
  [1, 1], [20, 17], [40, 34], [50, 43], [51, 40], [79, 40], [80, 50], [99, 50], [100, 60], [149, 60],
  [150, 70], [199, 70], [200, 80], [299, 80], [300, 90], [500, 90],
])('%i inscritos dão %i vagas', (n, vagas) => expect(vagasNaFinal(n)).toBe(vagas))

test('pontos vão de 30 a 1', () => {
  expect([1, 2, 30, 31, null].map(pontosDaPosicao)).toEqual([30, 29, 1, 0, 0])
})

test('empate: classificatória, depois distância, idade e id', () => {
  const base = { id: 'b', cantosFinal: 80, cantosClassificatoria: 50, distanciaKm: 100, idade: 40 }
  const vence = (a: Partial<typeof base>, b: Partial<typeof base>) =>
    expect(compararFinal({ ...base, ...a }, { ...base, ...b })).toBeLessThan(0)
  vence({ cantosFinal: 81 }, { cantosClassificatoria: 99, distanciaKm: 999, idade: 99 })
  vence({ cantosClassificatoria: 51 }, { distanciaKm: 999, idade: 99 })
  vence({ distanciaKm: 101 }, { idade: 99 })
  vence({ idade: 41 }, { id: 'a' })
  vence({ id: 'a' }, { id: 'b' })
})

test('finalistas são quem mais cantou, em ordem', () => {
  const c = simularClassificatoria(entrada(40))
  const cantos = new Map(c.prova.desempenhos.map((d) => [d.aveId, d.cantos]))
  const dos = c.finalistas.map((id) => cantos.get(id)!)
  expect(c.finalistas).toHaveLength(34)
  expect(dos).toEqual([...dos].sort((a, b) => b - a))
  const fora = c.prova.desempenhos.filter((d) => !d.desclassificada && !c.finalistas.includes(d.aveId))
  for (const d of fora) expect(d.cantos).toBeLessThanOrEqual(dos.at(-1)!)
})

test('provas duram 10 e 15 minutos, com estacas sorteadas de novo', () => {
  const e = entrada(40)
  const c = simularClassificatoria(e)
  const a = simularFinal(e, c, [])
  expect(c.prova.desempenhos[0]!.porMinuto).toHaveLength(10)
  expect(a.final.desempenhos[0]!.porMinuto).toHaveLength(15)
  expect(c.prova.desempenhos.map((d) => d.aveId)).not.toEqual(e.inscritos.map((i) => i.id))
  expect(a.final.desempenhos.map((d) => d.aveId)).not.toEqual(c.finalistas)
})

test('apuração traz cada ave uma vez, classificada pela final', () => {
  const e = entrada(60)
  const a = simularFinal(e, simularClassificatoria(e), [])
  expect(new Set(a.linhas.map((l) => l.aveId)).size).toBe(60)
  expect(a.linhas).toHaveLength(60)
  const com = a.linhas.filter((l) => l.posicao !== null)
  expect(com.map((l) => l.posicao)).toEqual(com.map((_, i) => i + 1))
  const cantos = com.map((l) => l.cantosFinal!)
  expect(cantos).toEqual([...cantos].sort((x, y) => y - x))
  expect(com.map((l) => l.pontos)).toEqual(com.map((l) => pontosDaPosicao(l.posicao)))
  expect(a.linhas.slice(0, com.length)).toEqual(com)
})

test('retirada não abre vaga e não pontua', () => {
  const e = entrada(40)
  const c = simularClassificatoria(e)
  const id = c.finalistas[0]!
  const a = simularFinal(e, c, [id])
  expect(a.final.desempenhos).toHaveLength(33)
  expect(a.linhas.find((l) => l.aveId === id)).toMatchObject({
    situacao: 'retirada', posicao: null, pontos: 0, cantosFinal: null,
  })
})

test('desclassificada na classificatória não vai à final', () => {
  let casos = 0
  for (let i = 0; i < 50; i++) {
    const e = entrada(40, `d${i}`, 5)
    const c = simularClassificatoria(e)
    const dq = c.prova.desempenhos.filter((d) => d.desclassificada).map((d) => d.aveId)
    casos += dq.length
    expect(c.finalistas.filter((id) => dq.includes(id))).toEqual([])
    const linhas = simularFinal(e, c, []).linhas
    for (const id of dq) {
      expect(linhas.find((l) => l.aveId === id)).toMatchObject({ situacao: 'desclassificada', pontos: 0 })
    }
  }
  expect(casos).toBeGreaterThan(0)
})

test('desclassificada na final fica sem posição', () => {
  let casos = 0
  for (let i = 0; i < 50; i++) {
    const e = entrada(40, `f${i}`, 5)
    const a = simularFinal(e, simularClassificatoria(e), [])
    for (const d of a.final.desempenhos.filter((x) => x.desclassificada)) {
      casos++
      expect(a.linhas.find((l) => l.aveId === d.aveId)).toMatchObject({
        situacao: 'desclassificada', posicao: null, pontos: 0, cantosFinal: d.cantos,
      })
    }
  }
  expect(casos).toBeGreaterThan(0)
})

test('sem finalistas a final fica vazia, sem erro', () => {
  const e = entrada(10)
  const c = simularClassificatoria(e)
  const a = simularFinal(e, c, c.finalistas)
  expect(a.final.desempenhos).toEqual([])
  expect(a.linhas).toHaveLength(10)
  expect(a.linhas.every((l) => l.posicao === null)).toBe(true)
  // todas desclassificadas na primeira prova
  const vazia = { ...c, finalistas: [], prova: { ...c.prova, desempenhos: c.prova.desempenhos.map((d) => ({ ...d, desclassificada: true })) } }
  expect(simularFinal(e, vazia, []).linhas.every((l) => l.situacao === 'desclassificada')).toBe(true)
})

test('retirar quem não é finalista é erro', () => {
  const e = entrada(10)
  expect(() => simularFinal(e, simularClassificatoria(e), ['fantasma'])).toThrow(/fantasma/)
})

test('sem inscritos é erro', () => {
  expect(() => simularClassificatoria(entrada(0))).toThrow(/inscrit/)
})

test('mesma semente, mesmo torneio', () => {
  const todo = (s: string) => {
    const e = entrada(40, s)
    return simularFinal(e, simularClassificatoria(e), [])
  }
  expect(todo('a')).toEqual(todo('a'))
  expect(todo('a')).not.toEqual(todo('b'))
})
