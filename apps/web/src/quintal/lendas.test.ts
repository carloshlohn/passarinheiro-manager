// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { avancarSemana, lerCarreira, novaCarreira, type Estado } from './estado.ts'
import { jornal } from './jornal.ts'
import {
  LENDAS, TODAS_AS_LENDAS, andarLendas, avesDoRolo, buscarHeranca, chamar, porLendas, proporRolo, reacao, vivas, voltaMinima, type Lenda, type Visita,
} from './lendas.ts'
import { referencia } from './negocio.ts'
import { falaDoEvento } from './roteiro.ts'

const base = novaCarreira('lendas')
const visita = (quem: Lenda): Visita => ({ quem, desde: 100, paciencia: LENDAS[quem].paciencia })
const com = (quem: Lenda): Estado => ({ ...base, ano: 2, semana: 4, dinheiro: 90000, lendas: { ...base.lendas, visita: visita(quem) } })
const faisca = base.aves[0]!

test('as cinco lendas estão no Nacional, com a ave famosa, sem mudar o tamanho da liga', () => {
  for (const k of TODAS_AS_LENDAS) {
    const r = base.rivais.find((x) => x.id === LENDAS[k].rival)!
    expect(r).toMatchObject({ nome: LENDAS[k].nome, divisao: 'nacional', especie: LENDAS[k].especie })
    expect(r.aves[0]!.nome).toBe(LENDAS[k].estrela)
  }
  expect(porLendas(base.rivais)).toHaveLength(base.rivais.length)
})

test('o Keko é o primeiro a aparecer, e depois todos vêm', () => {
  let e = base
  const vieram: Lenda[] = []
  while (e.ano < 5) {
    const r = avancarSemana(e)
    e = { ...r.estado, dinheiro: 5000 }
    for (const ev of r.eventos) if (ev.tipo === 'rolo') vieram.push(ev.quem)
  }
  expect(vieram[0]).toBe('keko')
  expect(new Set(vieram).size).toBe(7)
})

test('a volta em dinheiro fecha o rolo, e a troca muda aves, dinheiro e árvore', () => {
  const e = com('geraldo')
  const dela = avesDoRolo(e, e.lendas.visita!)[0]!
  const justo = Math.ceil((referencia(dela, e) - referencia(faisca, e)) / 10) * 10
  const r = proporRolo(e, 'faisca', dela.id, justo)
  if (typeof r === 'string') throw new Error(r)
  expect(r.reacao).toEqual({ tipo: 'fecha' })
  expect(r.estado.aves.map((a) => a.id)).toContain(dela.id)
  expect(r.estado.aves.map((a) => a.id)).not.toContain('faisca')
  expect(r.estado.arquivo.at(-1)).toMatchObject({ id: 'faisca', destino: 'trocada' })
  expect(r.estado.dinheiro).toBe(90000 - justo)
  expect(r.estado.lendas).toMatchObject({ visita: null, rolos: { geraldo: 1 } })
  if (justo > 0) expect(r.estado.casa.perguntas).toEqual([{ ave: dela.nome, preco: justo, tinha: 90000, rolo: true }])
})

test('quase tem contraproposta certa; ofensa gasta a paciência até ele ir embora', () => {
  let e = com('divila')
  const dela = avesDoRolo(e, e.lendas.visita!)[0]!
  const cheio = Math.ceil(referencia(dela, e) - referencia(faisca, e)) + 10
  const perto = reacao(e, e.lendas.visita!, faisca, dela, cheio - Math.round(referencia(dela, e) * 0.1))
  expect(perto.tipo).toBe('quase')
  if (perto.tipo === 'quase') {
    const oferta = cheio - Math.round(referencia(dela, e) * 0.1) + perto.falta
    expect(reacao(e, e.lendas.visita!, faisca, dela, oferta).tipo).toBe('fecha')
  }
  const ruim = voltaMinima(faisca, e)
  const um = proporRolo(e, 'faisca', dela.id, ruim)
  if (typeof um === 'string') throw new Error(um)
  expect([um.reacao.tipo, um.foiEmbora]).toEqual(['ofende', false])
  e = um.estado
  const dois = proporRolo(e, 'faisca', dela.id, ruim)
  if (typeof dois === 'string') throw new Error(dois)
  expect([dois.foiEmbora, dois.estado.lendas.visita]).toEqual([true, null])
  expect(dois.estado.aves).toEqual(e.aves)
})

test('o Sérgio cobra mais que o Keko, e a amizade amacia', () => {
  const dela = avesDoRolo(com('geraldo'), visita('geraldo'))[0]!
  const falta = (quem: Lenda, rolos = 0) => {
    const e = { ...com(quem), lendas: { ...base.lendas, visita: visita(quem), rolos: { [quem]: rolos } } }
    let v = -5000
    while (reacao(e, visita(quem), faisca, dela, v).tipo !== 'fecha') v += 10
    return v
  }
  expect(falta('sergio')).toBeGreaterThan(falta('geraldo'))
  expect(falta('geraldo')).toBeGreaterThan(falta('keko'))
  expect(falta('sergio', 5)).toBeLessThan(falta('sergio'))
})

test('rolo sem dinheiro, com ave doente ou pedindo volta demais não passa', () => {
  const e = com('keko')
  const dela = avesDoRolo(e, e.lendas.visita!)[0]!.id
  expect(proporRolo({ ...e, dinheiro: 10 }, 'faisca', dela, 500)).toContain('Faltam')
  expect(proporRolo(e, 'faisca', dela, voltaMinima(faisca, e) - 50)).toContain('no máximo')
  const doente = { ...e, aves: e.aves.map((a) => ({ ...a, doenca: { tipo: 'acaro' as const, desde: 1 } })) }
  expect(proporRolo(doente, 'faisca', dela, 0)).toContain('doente')
})

test('o Keko morre uma vez, no meio do quinto ano, e deixa o Parceiro', () => {
  const antes: Estado = { ...base, ano: 5, semana: 35, lendas: { ...base.lendas, conheceu: { keko: 72 } } }
  const r = andarLendas(antes)
  expect(r.eventos).toEqual([{ tipo: 'adeusKeko' }])
  expect(r.estado.lendas.heranca!.nome).toBe('Parceiro')
  expect(vivas(r.estado)).not.toContain('keko')
  expect(r.estado.rivais.find((x) => x.id === LENDAS.keko.rival)!.nome).toBe('Família do Keko')
  expect(jornal(r.estado).manchete.titulo).toBe('Adeus, Keko')
  expect(falaDoEvento(r.eventos[0]!, r.estado).texto).toContain('infarto')
  expect(andarLendas(r.estado).eventos).toEqual([])
  expect(chamar({ ...r.estado, semana: 40 }, 'keko')).toContain('telefone')
  const e = buscarHeranca(r.estado) as Estado
  expect(e.aves.at(-1)!.nome).toBe('Parceiro')
  expect(e.lendas.heranca).toBeNull()
  // quem ainda não conhecia o Keko, ou conheceu há pouco, não vive a despedida
  expect(andarLendas({ ...antes, lendas: base.lendas }).eventos.map((x) => x.tipo)).toEqual(['rolo'])
  expect(andarLendas({ ...antes, lendas: { ...base.lendas, conheceu: { keko: 5 * 48 + 30 } } }).eventos.map((x) => x.tipo)).not.toContain('adeusKeko')
})

test('save da versão 12 ganha a Renata e as lendas sem perder nada', () => {
  const velho: Partial<Estado> = { ...base, dinheiro: 777 }
  delete velho.casa
  delete velho.lendas
  const e = lerCarreira(JSON.stringify({ ...velho, versao: 12 }))!
  expect(e).toMatchObject({ versao: 14, dinheiro: 777, casa: { confianca: 70 }, lendas: { visita: null } })
})

test('Carlos Lohn e Murilo Mattos são os mais fortes do Nacional nas suas espécies', () => {
  for (const k of ['carlos', 'murilo'] as const) {
    const liga = novaCarreira('topo').rivais.filter((r) => r.especie === LENDAS[k].especie)
    expect(Math.max(...liga.map((r) => r.nivel))).toBe(LENDAS[k].nivel)
    expect(liga.find((r) => r.nivel === LENDAS[k].nivel)!.nome).toBe(LENDAS[k].nome)
  }
})
