// @vitest-environment node
import { expect, test } from 'vitest'
import { desempacotar, empacotar } from './bagagem.ts'
import { avancarSemana, novaCarreira } from './estado.ts'

test('carreira vai e volta igual, mesmo com quebras de linha no meio', async () => {
  let e = novaCarreira('mala')
  for (let i = 0; i < 40; i++) e = avancarSemana(e).estado
  const codigo = await empacotar(e)
  expect(codigo.length).toBeLessThan(JSON.stringify(e).length / 2)
  expect(await desempacotar(codigo)).toEqual(e)
  expect(await desempacotar(`\n ${codigo.replace(/(.{80})/g, '$1\n')}  `)).toEqual(e)
})

test('texto errado, cortado ou estragado não vira carreira', async () => {
  const codigo = await empacotar(novaCarreira('mala'))
  expect(await desempacotar('oi')).toContain('não é um código')
  expect(await desempacotar(codigo.slice(0, codigo.length / 2))).toContain('incompleto')
  const estragada = await empacotar({ ...novaCarreira('mala'), rivais: undefined as never })
  expect(typeof (await desempacotar(estragada))).toBe('string')
  const futura = await empacotar({ ...novaCarreira('mala'), versao: 99 as never })
  expect(await desempacotar(futura)).toContain('versão mais nova')
})
