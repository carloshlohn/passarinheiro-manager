// @vitest-environment jsdom
import { criarSorteio, sortearOvos } from '@passarinheiro/motor'
import { expect, test } from 'vitest'
import { arteDe, especiesAbertas, marca, ofertas, type Ave } from './aves.ts'
import { andarEspecies } from './especies.ts'
import { avancarSemana, lerCarreira, novaCarreira, type Estado } from './estado.ts'
import { ranking } from './liga.ts'
import { montarTorneio } from './torneio.ts'

const base = novaCarreira('especies')
const famoso: Estado = { ...base, ano: 3, semana: 26, reputacao: 25 }

test('canário e azulão chegam com a fama, um de cada vez', () => {
  expect(andarEspecies({ ...base, reputacao: 50 }).eventos).toEqual([])
  expect(andarEspecies({ ...famoso, reputacao: 9 }).eventos).toEqual([])
  const a = andarEspecies(famoso)
  const b = andarEspecies(a.estado)
  expect([a, b].flatMap((x) => x.eventos.map((e) => e.especie))).toEqual(['canario', 'azulao'])
  expect(andarEspecies(b.estado).eventos).toEqual([])
  expect(especiesAbertas(base)).toEqual(['coleiro', 'trinca'])
  expect(especiesAbertas(b.estado)).toEqual(['coleiro', 'trinca', 'canario', 'azulao'])
  expect(new Set(ofertas(b.estado).map((o) => o.ave.especie)).has('azulao')).toBe(true)
})

test('cada uma tem campeonato completo, e a roda corre até o fim', () => {
  const e = { ...famoso, avisos: ['canario', 'azulao'] }
  for (const especie of ['canario', 'azulao'] as const) {
    expect(ranking(e, especie)).toHaveLength(30)
    const ave: Ave = { ...base.aves[0]!, id: 'nova', nome: 'Nova', especie }
    const t = montarTorneio(ave, { ...e, aves: [...e.aves, ave] })
    expect(t.correrFinal(false).linhas.filter((l) => l.posicao).length).toBeGreaterThan(5)
    expect(arteDe(ave, e)).toBe(especie)
  }
  expect([marca('canario', 125), marca('azulao', 125)]).toEqual(['2:05', '125'])
})

test('ninho de canário costuma vir com três ovos', () => {
  const tres = (x: 'canario' | 'coleiro') => Array.from({ length: 300 }, (_, i) => sortearOvos(x, criarSorteio('o', i))).filter((n) => n === 3).length
  expect(tres('canario')).toBeGreaterThan(tres('coleiro') * 2)
})

test('save da versão 11 ganha as ligas novas, e as antigas ficam como estavam', () => {
  const semNovas = <T extends object>(x: T) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== 'canario' && k !== 'azulao'))
  const velho = {
    ...base, versao: 11, rivais: base.rivais.filter((r) => r.especie !== 'canario' && r.especie !== 'azulao'),
    divisao: { ...semNovas(base.divisao), coleiro: 'estadual' }, tabela: semNovas(base.tabela), disputadas: semNovas(base.disputadas),
  }
  const e = lerCarreira(JSON.stringify(velho))!
  expect(e).toMatchObject({ versao: 13, divisao: { coleiro: 'estadual', canario: 'bairro', azulao: 'bairro' } })
  expect(e.rivais).toHaveLength(base.rivais.length)
  expect(avancarSemana({ ...e, avisos: ['canario', 'azulao'], semana: 26 }).estado.disputadas.canario).toBeGreaterThan(0)
})

test('o save cabe folgado no navegador', () => {
  let e: Estado = { ...famoso, sitio: true, avisos: ['canario', 'azulao', 'clube'] }
  while (e.semana < 48) e = avancarSemana(e).estado
  expect(JSON.stringify(e).length).toBeLessThan(700_000)
})
