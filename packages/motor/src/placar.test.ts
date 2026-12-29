import { expect, test } from 'vitest'
import { placarNoMinuto } from './placar.ts'
import type { ResultadoProva } from './tipos.ts'

const d = (aveId: string, porMinuto: number[], desclassificada = false) => ({
  aveId, estaca: 1, porMinuto, desclassificada, minutosFrios: 0, cantos: porMinuto.reduce((a, b) => a + b, 0),
})
const prova: ResultadoProva = {
  desempenhos: [d('a', [5, 1, 9]), d('b', [5, 3, 0]), d('sai', [9, 0, 0], true)],
  eventos: [{ tipo: 'desclassificada', minuto: 2, aveId: 'sai' }],
}

test('quem sai depois ainda aparece no placar de antes', () => {
  expect(placarNoMinuto(prova, 1).map((l) => l.aveId)).toEqual(['sai', 'a', 'b'])
  expect(placarNoMinuto(prova, 2).map((l) => l.aveId)).toEqual(['b', 'a'])
})

test('empatadas dividem a posição', () => {
  expect(placarNoMinuto(prova, 1).map((l) => l.posicao)).toEqual([1, 2, 2])
  expect(placarNoMinuto(prova, 3)).toEqual([
    { aveId: 'a', cantos: 15, posicao: 1 },
    { aveId: 'b', cantos: 8, posicao: 2 },
  ])
})
