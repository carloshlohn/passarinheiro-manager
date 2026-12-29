import { expect, test } from 'vitest'
import { chanceDeEsfriar, simularProva, vizinhasDe } from './prova.ts'
import { criarSorteio, type Sorteio } from './sorteio.ts'
import type { Concorrente } from './tipos.ts'

type Parcial = Partial<Concorrente['atributos'] & Concorrente['estados'] & { canto: number }>

function ave(id: string, p: Parcial = {}): Concorrente {
  return {
    id,
    nome: id,
    criador: { nome: 'Criadouro Teste', distanciaKm: 10, idade: 40 },
    atributos: {
      fibra: p.fibra ?? 50,
      ritmo: p.ritmo ?? 50,
      folego: p.folego ?? 50,
      regularidade: p.regularidade ?? 50,
      temperamento: p.temperamento ?? 50,
    },
    estados: { forma: p.forma ?? 80, energia: p.energia ?? 90, fogo: p.fogo ?? 70 },
    canto: p.canto ?? 60,
  }
}

const dez = Array.from({ length: 10 }, (_, i) => ave(`ave${i}`))
const prova = (semente: string, roda: Concorrente[] = dez) =>
  simularProva({ especie: 'coleiro', minutos: 15, roda, sorteio: criarSorteio(semente) })
const totalDe = (roda: Concorrente[], especie: 'coleiro' | 'trinca' = 'coleiro') => {
  let total = 0
  for (let i = 0; i < 200; i++) {
    const r = simularProva({ especie, minutos: 15, roda, sorteio: criarSorteio('total', i) })
    total += r.desempenhos[0]!.cantos
  }
  return total
}

test('vizinhas formam círculo', () => {
  expect(vizinhasDe(0, 4)).toEqual([3, 1])
  expect(vizinhasDe(3, 4)).toEqual([2, 0])
  expect(vizinhasDe(0, 2)).toEqual([1])
  expect(vizinhasDe(0, 1)).toEqual([])
})

test('chance de esfriar segue a fórmula', () => {
  const a = ave('a')
  const v = (fibra: number, fria = false) => ({ fibra, fria })
  expect(chanceDeEsfriar(a, [v(50), v(50)])).toBeCloseTo(0.035)
  expect(chanceDeEsfriar(a, [v(90), v(90)])).toBeCloseTo(0.095)
  // vizinha fria contagia e não entra na pressão
  expect(chanceDeEsfriar(a, [v(90, true), v(50)])).toBeCloseTo(0.085)
  // sem nenhuma cantando, a pressão é 40
  expect(chanceDeEsfriar(a, [])).toBeCloseTo(0.02)
})

test('fogo baixo e fogo demais atrapalham', () => {
  const v = [{ fibra: 50, fria: false }]
  expect(chanceDeEsfriar(ave('a', { fogo: 30 }), v)).toBeCloseTo(0.095)
  expect(chanceDeEsfriar(ave('a', { fogo: 95 }), v)).toBeCloseTo(0.095)
})

test('chance de esfriar fica entre 0,5% e 40%', () => {
  const forte = ave('a', { fibra: 100, temperamento: 100 })
  const fraca = ave('b', { fibra: 0, temperamento: 0, fogo: 0 })
  expect(chanceDeEsfriar(forte, [])).toBe(0.005)
  expect(chanceDeEsfriar(fraca, [{ fibra: 100, fria: false }, { fibra: 100, fria: true }])).toBe(0.4)
})

test('mesma semente, mesma prova', () => {
  expect(prova('x')).toEqual(prova('x'))
  expect(prova('x')).not.toEqual(prova('y'))
})

test('soma dos minutos é o total', () => {
  for (const d of prova('x').desempenhos) {
    expect(d.porMinuto).toHaveLength(15)
    expect(d.porMinuto.reduce((a, b) => a + b, 0)).toBe(d.cantos)
  }
})

test('cada atributo e estado melhora a contagem', () => {
  for (const campo of ['fibra', 'ritmo', 'folego', 'temperamento', 'forma', 'energia', 'canto'] as const) {
    const roda = (n: number) => [ave('eu', { [campo]: n }), ...dez.slice(1)]
    expect(totalDe(roda(95)), campo).toBeGreaterThan(totalDe(roda(10)))
  }
})

test('canto mal aprendido custa mais ao trinca', () => {
  const perda = (e: 'coleiro' | 'trinca') =>
    totalDe([ave('eu', { canto: 0 })], e) / totalDe([ave('eu', { canto: 100 })], e)
  expect(perda('coleiro')).toBeGreaterThan(0.9)
  expect(perda('trinca')).toBeLessThan(0.86)
})

test('ave desclassificada não canta depois', () => {
  const frias = Array.from({ length: 10 }, (_, i) => ave(`f${i}`, { fibra: 1, temperamento: 1 }))
  let casos = 0
  for (let s = 0; s < 200; s++) {
    const r = prova(`dq${s}`, frias)
    for (const e of r.eventos) {
      if (e.tipo !== 'desclassificada') continue
      casos++
      const d = r.desempenhos.find((x) => x.aveId === e.aveId)!
      expect(d.desclassificada).toBe(true)
      expect(d.porMinuto.slice(e.minuto - 1).every((n) => n === 0)).toBe(true)
      expect(r.eventos.some((o) => 'aveId' in o && o.aveId === e.aveId && o.minuto > e.minuto)).toBe(false)
    }
  }
  expect(casos).toBeGreaterThan(0)
})

test('reta final é avisada uma vez, no 13º minuto', () => {
  expect(prova('x').eventos.filter((e) => e.tipo === 'retaFinal')).toEqual([{ tipo: 'retaFinal', minuto: 13 }])
})

test('quem assume a ponta lidera sozinha naquele minuto', () => {
  const r = prova('x')
  const pontas = r.eventos.flatMap((e) => (e.tipo === 'assumiuPonta' ? [e] : []))
  expect(pontas.length).toBeGreaterThan(0)
  for (const e of pontas) {
    const ate = r.desempenhos.map((d) => ({
      id: d.aveId,
      n: d.porMinuto.slice(0, e.minuto).reduce((a, b) => a + b, 0),
    }))
    const maior = Math.max(...ate.map((x) => x.n))
    expect(ate.filter((x) => x.n === maior).map((x) => x.id)).toEqual([e.aveId])
  }
})

test('rodas de zero, uma e duas aves funcionam', () => {
  expect(prova('x', []).desempenhos).toEqual([])
  expect(prova('x', [ave('só')]).desempenhos).toHaveLength(1)
  expect(prova('x', [ave('a'), ave('b')]).desempenhos).toHaveLength(2)
})

test('valor inválido aponta a ave', () => {
  expect(() => prova('x', [ave('ruim', { ritmo: NaN })])).toThrow(/ruim/)
  expect(() => prova('x', [ave('ruim', { fibra: 101 })])).toThrow(/ruim/)
  expect(() => prova('x', [ave('ruim', { energia: -1 })])).toThrow(/ruim/)
  expect(() => prova('x', [ave('ruim', { canto: Infinity })])).toThrow(/ruim/)
})

test('ids repetidos são recusados', () => {
  expect(() => prova('x', [ave('a'), ave('a')])).toThrow(/repetid/)
})

/** Sorteio com roteiro: cada ave gasta um `uniforme` por minuto, na ordem das estacas. */
function roteiro(uniformes: number[], piados: number, cantos: number): Sorteio {
  return {
    uniforme: () => uniformes.shift() ?? 0.99,
    normal: () => 1,
    poisson: (media) => (media < 2 ? piados : cantos),
    inteiro: () => 0,
    embaralhar: (itens) => [...itens],
  }
}
const comRoteiro = (roda: Concorrente[], minutos: number, sorteio: Sorteio) =>
  simularProva({ especie: 'coleiro', minutos, roda, sorteio })
const FICA = 0.99
const MUDA = 0

test('voltar a cantar zera os piados, e os minutos frios são contados', () => {
  // esfria, pia 4 vezes, volta, esfria, pia 4 vezes
  const r = comRoteiro([ave('a')], 5, roteiro([MUDA, FICA, MUDA, MUDA, FICA], 4, 7))
  expect(r.desempenhos[0]).toMatchObject({ desclassificada: false, minutosFrios: 4, porMinuto: [0, 0, 7, 0, 0] })
  expect(r.eventos.flatMap((e) => (e.tipo === 'piouFrio' ? [e.minuto] : []))).toEqual([2, 5])
})

test('cinco piados desclassificam', () => {
  const r = comRoteiro([ave('a')], 3, roteiro([MUDA, FICA], 5, 7))
  expect(r.eventos).toContainEqual({ tipo: 'desclassificada', minuto: 2, aveId: 'a' })
})

test('vizinha que esfria só contagia no minuto seguinte', () => {
  // 0,05 fica acima da chance com vizinha cantando (0,035) e abaixo com vizinha fria (0,07)
  const r = comRoteiro([ave('a'), ave('b')], 2, roteiro([MUDA, 0.05, FICA, 0.05], 0, 7))
  expect(r.eventos.filter((e) => e.tipo === 'esfriou')).toEqual([
    { tipo: 'esfriou', minuto: 1, aveId: 'a' },
    { tipo: 'esfriou', minuto: 2, aveId: 'b' },
  ])
})

test('desclassificada deixa de ser vizinha', () => {
  const r = comRoteiro([ave('a'), ave('b')], 3, roteiro([MUDA, FICA, FICA, FICA, 0.05], 5, 7))
  expect(r.desempenhos[0]!.desclassificada).toBe(true)
  expect(r.desempenhos[1]!.minutosFrios).toBe(0)
})

test('minuto forte exige 1,35 vez o esperado', () => {
  // esperado no primeiro minuto: cerca de 8,3 cantos; o corte fica perto de 11,2
  const fortes = (n: number) =>
    comRoteiro([ave('a')], 1, roteiro([FICA], 0, n)).eventos.filter((e) => e.tipo === 'minutoForte')
  expect(fortes(11)).toEqual([])
  expect(fortes(12)).toEqual([{ tipo: 'minutoForte', minuto: 1, aveId: 'a', cantos: 12 }])
})

test('curió e bicudo contam segundos: nunca mais de 60 por minuto, e a melhor ave canta mais', () => {
  const ave = (id: string, n: number) => ({
    id, nome: id, criador: { nome: 'x', distanciaKm: 1, idade: 30 },
    atributos: { fibra: n, ritmo: n, folego: n, regularidade: n, temperamento: n }, estados: { forma: 90, energia: 95, fogo: 70 }, canto: 80,
  })
  for (const especie of ['curio', 'bicudo'] as const) {
    let boa = 0
    let fraca = 0
    for (let i = 0; i < 40; i++) {
      const { desempenhos } = simularProva({ especie, minutos: 15, roda: [ave('boa', 90), ave('fraca', 40)], sorteio: criarSorteio('tempo', especie, i) })
      for (const d of desempenhos) for (const s of d.porMinuto) expect(s).toBeLessThanOrEqual(60)
      boa += desempenhos[0]!.cantos
      fraca += desempenhos[1]!.cantos
    }
    expect(boa / 40).toBeGreaterThan(400)
    expect(boa).toBeGreaterThan(fraca * 1.3)
  }
})

test('vizinha fria abala mais o azulão e menos o canário', () => {
  const a = ave('a', {})
  const fria = [{ fibra: 50, fria: true }, { fibra: 50, fria: false }]
  const [canario, coleiro, azulao] = (['canario', 'coleiro', 'azulao'] as const).map((x) => chanceDeEsfriar(a, fria, x))
  expect(canario).toBeLessThan(coleiro!)
  expect(azulao).toBeGreaterThan(coleiro!)
})
