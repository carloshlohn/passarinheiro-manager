import { expect, test } from 'vitest'
import { novaCarreira, type Estado } from './estado.ts'
import { montarTorneio } from './torneio.ts'

const naEtapa = (semente: string): Estado => ({ ...novaCarreira(semente), semana: 26 })

test('nenhuma rival tem o nome de uma ave do jogador', () => {
  for (let i = 0; i < 30; i++) {
    const e = naEtapa(`s${i}`)
    const meu = { ...e.aves[0]!, nome: 'Pingo' }
    const t = montarTorneio(meu, { ...e, aves: [meu, ...e.aves.slice(1)] })
    expect([...t.nomes.values()].filter((n) => n === 'Pingo')).toHaveLength(1)
  }
})

test('o Nestor nunca falta, com o Faraó no coleiro e o Barão no trinca', () => {
  for (let i = 0; i < 20; i++) {
    const e = naEtapa(`n${i}`)
    expect([...montarTorneio(e.aves[0]!, e).nomes.values()]).toContain('Faraó')
    expect([...montarTorneio(e.aves[2]!, e).nomes.values()]).toContain('Barão')
  }
})

test('poupar tira a ave da final', () => {
  const t = Array.from({ length: 30 }, (_, i) => naEtapa(`p${i}`)).map((e) => montarTorneio(e.aves[0]!, e)).find((x) => x.lugarNaClassificatoria)!
  expect(t.correrFinal(true).linhas.find((l) => l.aveId === 'faisca')!.situacao).toBe('retirada')
  expect(t.correrFinal(false).prova.resultado.desempenhos.some((d) => d.aveId === 'faisca')).toBe(true)
})

test('fêmea não compete', () => {
  const e = naEtapa('f')
  expect(() => montarTorneio(e.aves[1]!, e)).toThrow(/Estrela/)
})
