import { expect, test } from 'vitest'
import { gerarRoda } from '../apps/web/src/rivais/aves-ficticias.ts'
import { rodarNoTerminal } from './roda.ts'

test('roda gerada tem nomes e ids únicos, mesmo grande', () => {
  const roda = gerarRoda({ quantidade: 300, media: 35, semente: 'x' })
  expect(new Set(roda.map((a) => a.id)).size).toBe(300)
  expect(new Set(roda.map((a) => a.nome)).size).toBe(300)
})

test('atributos giram em torno da média pedida', () => {
  const fibras = gerarRoda({ quantidade: 300, media: 55, semente: 'x' }).map((a) => a.atributos.fibra)
  expect(Math.abs(fibras.reduce((a, b) => a + b, 0) / 300 - 55)).toBeLessThan(2)
})

test('o mesmo criadouro tem sempre a mesma idade e distância', () => {
  const vistos = new Map<string, string>()
  for (const { criador } of gerarRoda({ quantidade: 300, media: 35, semente: 'x' })) {
    const dados = JSON.stringify(criador)
    expect(vistos.get(criador.nome) ?? dados).toBe(dados)
    vistos.set(criador.nome, dados)
  }
})

test('repete com a mesma semente, inclusive vazia ou com acento', () => {
  for (const semente of ['avô', '']) {
    expect(rodarNoTerminal(['--semente', semente])).toBe(rodarNoTerminal(['--semente', semente]))
  }
  expect(rodarNoTerminal(['--semente', 'avô'])).not.toBe(rodarNoTerminal(['--semente', 'avo']))
})

test('mostra estaca, provas, classificação e a Faísca', () => {
  const texto = rodarNoTerminal([])
  for (const parte of ['CLASSIFICATÓRIA', 'FINAL', 'RESULTADO', 'Faísca', 'Estaca']) expect(texto).toContain(parte)
  expect(texto).not.toMatch(/undefined|NaN|null/)
})

test('duas aves e trezentas aves funcionam', () => {
  for (const n of ['2', '300']) expect(rodarNoTerminal(['--aves', n])).toContain('RESULTADO')
})

test.each([
  [['--especie', 'pardal'], 'coleiro ou trinca'],
  [['--aves', '1'], '2 a 300'],
  [['--aves', 'dez'], '2 a 300'],
  [['--minha', '100'], '5 a 99'],
  [['--media', '0'], '5 a 99'],
  [['--voar'], '--voar'],
])('opção inválida %j explica o uso', (args, trecho) => {
  const texto = rodarNoTerminal(args)
  expect(texto).toContain(trecho)
  expect(texto).toContain('Uso:')
})

test('--ajuda mostra só o uso', () => {
  expect(rodarNoTerminal(['--ajuda'])).toMatch(/^Uso:/)
})

test('placar mostra a ave que só depois é desclassificada', () => {
  const final = rodarNoTerminal(['--semente', 'q63']).split('=== FINAL')[1]!
  expect(final.match(/\[5 min\].*/)![0]).toContain('Faísca')
})

test('placar da classificatória combina com a colocação anunciada', () => {
  let casos = 0
  for (let i = 0; i < 100; i++) {
    const texto = rodarNoTerminal(['--semente', `p${i}`])
    const placar = texto.match(/\[10 min\].*?(\d+)º Faísca (\d+)/)
    const passou = texto.match(/Faísca passou em (\d+)º( no desempate)?/)
    if (!placar || !passou) continue
    casos++
    if (passou[2]) expect(Number(passou[1])).toBeGreaterThanOrEqual(Number(placar[1]))
    else expect(passou[1]).toBe(placar[1])
  }
  expect(casos).toBeGreaterThan(50)
})
