// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { ofertas } from './aves.ts'
import { PARTILHA_MAXIMA, PRAZO_DO_ULTIMATO, andarCasa, anotarCompra, confessar, ditoEm, jantar, peso, responder, type Segredo } from './casa.ts'
import { comprar, contasDaSemana, novaCarreira, type Estado } from './estado.ts'
import { perguntaDaRenata } from './roteiro.ts'

const base: Estado = { ...novaCarreira('casa'), avisos: ['renata'] }
const comprei = comprar(base, ofertas(base)[0]!) as Estado
const com = (casa: Partial<Estado['casa']>, e = base): Estado => ({ ...e, casa: { ...e.casa, ...casa } })
const segredo: Segredo = { ave: 'Pingo', preco: 1000, tinha: 2000, dito: 0, desde: 69 }

test('toda compra vira pergunta, com o preço de verdade', () => {
  expect(comprei.casa.perguntas).toEqual([{ ave: 'Pingo', preco: 980, tinha: 2500 }])
  const f = perguntaDaRenata(comprei)!
  expect(f.quem).toBe('renata')
  expect(f.opcoes.map((o) => o.texto)).toEqual(['A verdade: R$ 980', '"Só R$ 490"', '"Ganhei de presente"'])
  expect(perguntaDaRenata(base)).toBeNull()
})

test('gasto grande pesa mais, e mentira pesa menos na hora', () => {
  expect(peso(100, 10000)).toBeLessThan(peso(1000, 2000))
  expect(peso(2000, 2000)).toBeGreaterThan(peso(1000, 2000))
  const queda = (r: 'verdade' | 'metade' | 'presente') => 70 - responder(comprei, r).casa.confianca
  expect(queda('verdade')).toBeGreaterThan(queda('metade'))
  expect(queda('metade')).toBeGreaterThan(queda('presente'))
  expect(queda('presente')).toBe(0)
  expect(responder(comprei, 'verdade').casa.segredos).toEqual([])
  expect(responder(comprei, 'metade').casa.segredos[0]).toMatchObject({ preco: 980, dito: ditoEm(comprei.casa.perguntas[0]!, 'metade') })
})

const descobertas = (dito: number) => {
  let n = 0
  for (let i = 0; i < 300; i++) {
    let e = com({ segredos: [{ ...segredo, dito }] }, { ...base, semente: `d${i}` })
    for (let k = 0; k < 24; k++) {
      const r = andarCasa({ ...e, semana: e.semana + 1 })
      e = r.estado
      if (r.eventos.some((x) => x.tipo === 'descobriu')) n++
    }
  }
  return n / 300
}
test('presente inventado é descoberto mais vezes que preço pela metade', () => {
  expect(descobertas(500)).toBeGreaterThan(0.3)
  expect(descobertas(500)).toBeLessThan(0.6)
  expect(descobertas(0)).toBeGreaterThan(0.6)
})

test('confessar dói menos que ser descoberto', () => {
  const e = confessar(com({ segredos: [segredo] }), 0) as Estado
  expect(e.casa).toMatchObject({ confianca: 65, segredos: [] })
  expect(confessar(base, 0)).toContain('nada')
})

test('quem não responde perde mais que quem conta', () => {
  const r = andarCasa(comprei)
  expect(r.eventos).toEqual([{ tipo: 'calou', ave: 'Pingo' }])
  expect(r.estado.casa.confianca).toBeLessThan(responder(comprei, 'verdade').casa.confianca)
  expect(r.estado.casa.perguntas).toEqual([])
})

test('ninguém termina sem ultimato, e a separação leva metade e o salário dela', () => {
  let e = com({ confianca: 0 }, { ...base, dinheiro: 3000 })
  const aviso = andarCasa(e)
  expect(aviso.eventos).toEqual([{ tipo: 'ultimato' }])
  expect(aviso.estado.casa.confianca).toBeGreaterThan(0)
  e = com({ confianca: -5 }, { ...aviso.estado, semana: aviso.estado.semana + PRAZO_DO_ULTIMATO, dinheiro: 3000 })
  e = com({ confianca: 0 }, { ...e, dinheiro: -1 })
  const quebrado = andarCasa(e)
  expect(quebrado.eventos).toEqual([{ tipo: 'separou', partilha: 0, definitivo: false }])
  const rico = andarCasa(com({ confianca: 0, ultimato: 1, perguntas: [{ ave: 'X', preco: 9000, tinha: 9000 }] }, { ...base, dinheiro: 90000 }))
  expect(rico.eventos.at(-1)).toEqual({ tipo: 'separou', partilha: PARTILHA_MAXIMA, definitivo: false })
  expect(rico.estado.dinheiro).toBe(90000 - PARTILHA_MAXIMA)
  const nomes = (x: Estado) => contasDaSemana(x).linhas.map(([n]) => n)
  expect(nomes(base)).toContain('Salário [da Renata/do Rafael]')
  expect(nomes(rico.estado)).not.toContain('Salário [da Renata/do Rafael]')
  expect(anotarCompra(rico.estado, 'Y', 500, 900).casa.perguntas).toEqual([])
})

test('dá para reconquistar uma vez, depois de um tempo e seis fins de semana', () => {
  let e = com({ separado: true, separouEm: 70, separacoes: 1, confianca: 0 }, { ...base, ano: 2, semana: 13 })
  expect(andarCasa({ ...com({ separouEm: 105 }, e) }).eventos).toEqual([])
  const liga = andarCasa(e)
  expect(liga.eventos).toEqual([{ tipo: 'renataLiga' }])
  e = { ...liga.estado, folga: 'familia' }
  const eventos = []
  for (let i = 0; i < 6; i++) {
    const r = andarCasa({ ...e, semana: e.semana + 1 })
    e = r.estado
    eventos.push(...r.eventos)
  }
  expect(eventos).toEqual([{ tipo: 'renataVoltou' }])
  expect(e.casa).toMatchObject({ separado: false, confianca: 45 })
  expect(andarCasa(com({ separado: true, separacoes: 2, separouEm: 1 }, { ...e, avisos: [] })).eventos).toEqual([])
})

test('jantar ajuda, custa e não se repete na mesma semana', () => {
  const e = jantar(base) as Estado
  expect(e).toMatchObject({ dinheiro: 2350, casa: { confianca: 74 } })
  expect(jantar(e)).toContain('Espere')
  expect(jantar({ ...base, dinheiro: 10 })).toContain('Faltam')
})

test('confiança alta faz sobrar mais dinheiro', () => {
  expect(contasDaSemana(com({ confianca: 85 })).sobra).toBe(contasDaSemana(base).sobra + 40)
})
