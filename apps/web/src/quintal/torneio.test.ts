import { expect, test } from 'vitest'
import { novaCarreira } from './estado.ts'
import { montarTorneio } from './torneio.ts'

const [faisca, estrela] = novaCarreira('t').aves
const criador = { nome: 'Criadouro do Avô', distanciaKm: 30, idade: 35 }

test('nenhuma rival tem o nome de uma ave do jogador', () => {
  const meus = ['Faísca', 'Trovão', 'Pingo']
  for (let i = 0; i < 40; i++) {
    const t = montarTorneio(faisca!, criador, `s${i}`, meus)
    const rivais = [...t.nomes].filter(([id]) => id !== 'faisca').map(([, n]) => n)
    expect(rivais.filter((n) => meus.includes(n))).toEqual([])
    expect(rivais).toHaveLength(39)
  }
})

test('poupar tira a ave da final', () => {
  const s = Array.from({ length: 30 }, (_, i) => montarTorneio(faisca!, criador, `p${i}`)).find((t) => t.lugarNaClassificatoria)!
  expect(s.correrFinal(true).linhas.find((l) => l.aveId === 'faisca')!.situacao).toBe('retirada')
  expect(s.correrFinal(false).prova.resultado.desempenhos.some((d) => d.aveId === 'faisca')).toBe(true)
})

test('fêmea não compete', () => expect(() => montarTorneio(estrela!, criador, 'x')).toThrow(/Estrela/))
