// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { MAXIMO, amigosGuardados, cartaoDe, codigoDaRoda, codigoDoCartao, disputar, guardarAmigos, juntar, lerMensagem, podemMandar, type Cartao } from './amigos.ts'
import { novaCarreira } from './estado.ts'

const e = novaCarreira('amigos')
const meu = cartaoDe(e.aves[0]!, e)
const amigo = (n: number, forca = 60): Cartao => ({ ...meu, clube: `Quintal ${n}`, ave: `Ave ${n}`, valores: [forca, forca, forca, forca, forca] })

test('só macho adulto vira cartão, e o cartão volta igual do meio de uma conversa', () => {
  expect(podemMandar(e).map((a) => a.id)).toEqual(['faisca', 'trovao'])
  const conversa = `[12:03] Zé: olha aí https://x.io/#${codigoDoCartao(meu)}\n[12:04] Ana: e o meu ${codigoDoCartao(amigo(1))} kkk`
  expect(lerMensagem(conversa)).toEqual({ cartoes: [meu, amigo(1)], roda: null, estragados: 0 })
  expect(codigoDoCartao(meu).length).toBeLessThan(260)
})

test('código cortado, trocado ou fora do limite não entra', () => {
  const c = codigoDoCartao(meu)
  expect(lerMensagem(c.slice(0, -3))).toMatchObject({ cartoes: [], estragados: 1 })
  const ruins = [{ valores: [999, 1, 1, 1, 1] }, { valores: [1] }, { ave: 'x'.repeat(99) }, { especie: 'toString' }, { canto: -1 }, { escudo: { ...meu.escudo, cor: 40 } }]
  for (const r of ruins) expect(lerMensagem(codigoDoCartao({ ...meu, ...r } as Cartao))).toMatchObject({ cartoes: [], estragados: 1 })
  expect(lerMensagem(codigoDaRoda({ numero: 1, cartoes: [meu, { ...amigo(1), especie: 'curio' }] })).roda).toBeNull()
  expect(lerMensagem(codigoDaRoda({ numero: 1, cartoes: [meu] })).roda).toBeNull()
  expect(lerMensagem('oi, tudo bem?')).toEqual({ cartoes: [], roda: null, estragados: 0 })
})

test('todos veem a mesma disputa, em qualquer ordem de cartões', () => {
  const cartoes = [meu, amigo(1), amigo(2, 70)]
  const recebida = lerMensagem(codigoDaRoda({ numero: 4, cartoes })).roda!
  const a = disputar({ numero: 4, cartoes }).tabela(3)
  expect(disputar(recebida).tabela(3)).toEqual(a)
  expect(disputar({ numero: 4, cartoes: [...cartoes].reverse() }).tabela(3)).toEqual(a)
  expect(disputar({ numero: 5, cartoes }).tabela(3).map((c) => c.cantos)).not.toEqual(a.map((c) => c.cantos))
})

test('ave melhor vence mais, e a conta de pontos fecha', () => {
  let forte = 0
  for (let numero = 0; numero < 60; numero++) {
    const t = disputar({ numero, cartoes: [amigo(1, 45), amigo(2, 80)] }).tabela(3)
    expect(t.reduce((n, c) => n + c.pontos, 0)).toBeLessThanOrEqual(54)
    if (t[0]!.ave === 'Ave 2') forte++
  }
  expect(forte).toBeGreaterThan(50)
  const cheia = disputar({ numero: 1, cartoes: Array.from({ length: MAXIMO }, (_, i) => amigo(i)) })
  expect(cheia.tabela(3)).toHaveLength(MAXIMO)
})

test('aves de mesmo nome aparecem com o criadouro', () => {
  const nomes = [...disputar({ numero: 1, cartoes: [meu, { ...meu, clube: 'Outro' }] }).nomes.values()]
  expect(nomes).toContain('Faísca, Outro')
})

test('a agenda guarda os amigos e troca o cartão antigo pelo novo', () => {
  localStorage.clear()
  const lista = juntar([amigo(1, 40), amigo(2)], [amigo(1, 66)])
  expect(lista).toHaveLength(2)
  guardarAmigos(lista)
  expect(amigosGuardados()).toEqual(lista)
  localStorage.setItem('passarinheiro.amigos', '{estragado')
  expect(amigosGuardados()).toEqual([])
})
