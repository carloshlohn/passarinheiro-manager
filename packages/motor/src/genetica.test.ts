import { expect, test } from 'vitest'
import {
  aprenderCanto, chanceDeVingar, consanguinidade, gerarFilhote, parentesco, sortearOvos, type Pedigree,
} from './genetica.ts'
import { criarSorteio } from './sorteio.ts'

const cinco = (n: number) => ({ fibra: n, ritmo: n, folego: n, regularidade: n, temperamento: n })
// a e b fundadores; c e d irmãos completos; e filho de c com d; m meio-irmão de c
const P: Pedigree = new Map([
  ['a', {}], ['b', {}], ['x', {}],
  ['c', { pai: 'a', mae: 'b' }], ['d', { pai: 'a', mae: 'b' }],
  ['m', { pai: 'a', mae: 'x' }], ['e', { pai: 'c', mae: 'd' }],
])
const media = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length

test('consanguinidade dos casos clássicos', () => {
  expect(parentesco('a', 'b', P)).toBe(0)
  expect(parentesco('c', 'd', P)).toBe(0.25) // irmãos completos
  expect(parentesco('c', 'm', P)).toBe(0.125) // meio-irmãos
  expect(parentesco('a', 'c', P)).toBe(0.25) // pai com filha
  expect(consanguinidade('e', P)).toBe(0.25)
  expect(consanguinidade('a', P)).toBe(0)
  expect(parentesco('e', 'e', P)).toBe(0.625)
  expect(parentesco('e', 'a', P)).toBe(parentesco('a', 'e', P))
})

test('ave fora do pedigree conta como fundadora', () => {
  expect(parentesco('ninguem', 'c', P)).toBe(0)
})

test('filhote gira em torno da média dos pais, com a variação do GDD', () => {
  const s = criarSorteio('filhotes')
  const f = Array.from({ length: 4000 }, () => gerarFilhote({ genesPai: cinco(60), genesMae: cinco(40), fPai: 0, fMae: 0, f: 0 }, s))
  const genes = f.map((x) => x.genes.fibra)
  expect(Math.abs(media(genes) - 50)).toBeLessThan(0.6)
  expect(Math.abs(Math.sqrt(media(genes.map((g) => (g - 50) ** 2))) - 8.5)).toBeLessThan(0.4)
  expect(Math.abs(media(f.map((x) => Number(x.sexo === 'macho'))) - 0.5)).toBeLessThan(0.03)
  for (const x of f) {
    const razao = x.atributos.ritmo / x.potencial.ritmo
    expect(razao).toBeGreaterThanOrEqual(0.5 - 1e-9)
    expect(razao).toBeLessThanOrEqual(0.7 + 1e-9)
  }
})

test('filhote de irmãos perde cerca de 10 pontos de potencial', () => {
  const pot = (f: number) => {
    const s = criarSorteio('f', f)
    return media(Array.from({ length: 3000 }, () => gerarFilhote({ genesPai: cinco(60), genesMae: cinco(60), fPai: 0, fMae: 0, f }, s).potencial.fibra))
  }
  expect(Math.abs(pot(0) - pot(0.25) - 10)).toBeLessThan(0.8)
})

test('potencial fica entre 1 e 100', () => {
  const s = criarSorteio('limites')
  for (let i = 0; i < 300; i++) {
    const alto = gerarFilhote({ genesPai: cinco(99), genesMae: cinco(99), fPai: 0, fMae: 0, f: 0 }, s).potencial.fibra
    const baixo = gerarFilhote({ genesPai: cinco(2), genesMae: cinco(2), fPai: 0, fMae: 0, f: 0.25 }, s).potencial.fibra
    expect(alto).toBeLessThanOrEqual(100)
    expect(baixo).toBeGreaterThanOrEqual(1)
  }
})

test('ovos: dois ou três, com a proporção de cada espécie', () => {
  const dois = (e: 'coleiro' | 'trinca') => {
    const s = criarSorteio('ovos', e)
    const v = Array.from({ length: 4000 }, () => sortearOvos(e, s))
    expect([...new Set(v)].sort()).toEqual([2, 3])
    return v.filter((n) => n === 2).length / v.length
  }
  expect(dois('coleiro')).toBeCloseTo(0.8, 1)
  expect(dois('trinca')).toBeCloseTo(0.6, 1)
})

test('chance de vingar cai com a consanguinidade e sobe com o viveiro', () => {
  expect(chanceDeVingar(0, 0)).toBeCloseTo(0.65)
  expect(chanceDeVingar(0, 1)).toBeCloseTo(0.68)
  expect(chanceDeVingar(0.25, 0)).toBeCloseTo(0.5)
})

test('encarte caminha para a qualidade do professor', () => {
  expect(aprenderCanto(30, 75)).toBeCloseTo(33.6)
  expect(aprenderCanto(30, 75, 1.3)).toBeCloseTo(34.68)
  expect(aprenderCanto(80, 40)).toBeCloseTo(76.8)
  let c = 30
  for (let i = 0; i < 28; i++) c = aprenderCanto(c, 75)
  expect(c).toBeGreaterThan(70)
})
