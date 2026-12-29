// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { PREMIO_DO_DESAFIO } from './clube.ts'
import { abs } from './aves.ts'
import { avancarSemana, carregar, novaCarreira, type Estado } from './estado.ts'
import {
  MODELOS, aceitar, andarEncomendas, bicoDaSemana, comecarGaiola, dispensar, entregar, mudarFolga, nivelDaMao, valorDaGaiola, venderGaiola,
  type Encomenda, type Pedido,
} from './oficina.ts'

const e = novaCarreira('oficina')
const ok = (x: Estado | string): Estado => {
  if (typeof x === 'string') throw new Error(x)
  return x
}
const com = (pedido: Pedido, aceita = true, base = e): Estado => ({
  ...base, encomendas: [{ id: 'x', cliente: 'Dona Cida', pedido, paga: 500, prazo: abs(base) + 2, aceita } satisfies Encomenda],
})
const semana = (s: Estado) => avancarSemana(s).estado

test('cada fim de semana rende uma coisa só', () => {
  const [aves, bico, parado] = (['aves', 'bico', 'oficina'] as const).map((f) => semana(mudarFolga(e, f)))
  const semPremio = (s: Estado) => s.dinheiro - s.desafios * PREMIO_DO_DESAFIO
  expect(semPremio(bico!) - semPremio(aves!)).toBe(bicoDaSemana(e).paga)
  expect(aves!.aves[0]!.estados.energia).toBeGreaterThan(bico!.aves[0]!.estados.energia)
  expect(semPremio(parado!)).toBe(semPremio(aves!))
})

test('gaiola gasta material, leva o tempo do modelo e vende', () => {
  let s = ok(comecarGaiola(e, 'simples'))
  expect(s).toMatchObject({ dinheiro: e.dinheiro - 40, folga: 'oficina' })
  expect(typeof comecarGaiola(s, 'simples')).toBe('string')
  const r = avancarSemana(s)
  expect(r.eventos.map((x) => x.tipo)).toContain('gaiolaPronta')
  s = r.estado
  const g = s.bancada.prontas[0]!
  expect(s.bancada.emObra).toBeNull()
  const v = ok(venderGaiola(s, g.id))
  expect(v.dinheiro - s.dinheiro).toBe(valorDaGaiola(g))
  expect(v.bancada).toMatchObject({ prontas: [], vendidas: 1 })
  expect(typeof venderGaiola(v, g.id)).toBe('string')
})

test('modelo melhor pede mão treinada, e oficina reformada anda mais rápido', () => {
  expect(comecarGaiola(e, 'torneio')).toContain('nível 2')
  expect([0, 4, 12, 26, 50].map(nivelDaMao)).toEqual([1, 2, 3, 4, 5])
  const bom: Estado = { ...e, bancada: { ...e.bancada, feito: 26 } }
  const semanas = (s: Estado) => {
    let n = 0
    for (s = ok(comecarGaiola(s, 'exposicao')); s.bancada.emObra; n++) s = semana(s)
    return n
  }
  expect(semanas(bom)).toBe(MODELOS.exposicao.trabalho)
  expect(semanas({ ...bom, obras: { ...bom.obras, oficina: { nivel: 3, semanas: 0 } } })).toBe(3)
})

test('encomenda de gaiolas só sai completa e leva as mais simples', () => {
  const s = com({ tipo: 'gaiola', modelo: 'simples', quantas: 2 })
  const g = (id: string, qualidade: 0 | 1 | 2) => ({ id, modelo: 'simples' as const, qualidade })
  expect(entregar({ ...s, bancada: { ...s.bancada, prontas: [g('a', 2)] } }, 'x')).toContain('Faltam 1')
  const r = ok(entregar({ ...s, bancada: { ...s.bancada, prontas: [g('a', 2), g('b', 0), g('c', 1)] } }, 'x'))
  expect(r.bancada.prontas.map((x) => x.id)).toEqual(['a'])
  expect(r).toMatchObject({ dinheiro: e.dinheiro + 500, reputacao: 0.25, encomendas: [], encomendasEntregues: 1 })
})

test('apresentação e gravação pedem a ave certa e cansam um pouco', () => {
  const r = ok(entregar(com({ tipo: 'apresentacao', especie: 'coleiro', minimo: 20 }), 'x'))
  expect(r.aves[0]!.estados.energia).toBe(e.aves[0]!.estados.energia - 12)
  expect(entregar(com({ tipo: 'apresentacao', especie: 'coleiro', minimo: 95 }), 'x')).toContain('Nenhuma')
  expect(entregar(com({ tipo: 'gravacao', especie: 'trinca', minimo: 95 }), 'x')).toContain('Nenhuma')
  expect(typeof entregar(com({ tipo: 'gravacao', especie: 'trinca', minimo: 50 }), 'x')).toBe('object')
  expect(entregar(com({ tipo: 'gravacao', especie: 'trinca', minimo: 50 }, false), 'x')).toContain('Aceite')
  const cansado = { ...e, aves: e.aves.map((a) => ({ ...a, estados: { ...a.estados, energia: 10 } })) }
  expect(entregar(com({ tipo: 'gravacao', especie: 'trinca', minimo: 50 }, true, cansado), 'x')).toContain('energia 30')
})

test('perder prazo aceito custa reputação; o não aceito só some', () => {
  const famoso = { ...e, reputacao: 10 }
  for (const [aceita, reputacao] of [[true, 9], [false, 10]] as const) {
    const s = com({ tipo: 'gaiola', modelo: 'simples', quantas: 1 }, aceita, famoso)
    expect(andarEncomendas({ ...s, semana: s.semana + 2 }).estado.encomendas.some((x) => x.id === 'x')).toBe(true)
    const r = andarEncomendas({ ...s, semana: s.semana + 3 })
    expect(r.estado.encomendas.some((x) => x.id === 'x')).toBe(false)
    expect(r.estado.reputacao).toBe(reputacao)
    expect(r.eventos.some((x) => x.tipo === 'prazoPerdido')).toBe(aceita)
  }
  expect(dispensar(com({ tipo: 'gaiola', modelo: 'simples', quantas: 1 }), 'x').encomendas).toEqual([])
})

test('clientes aparecem ao longo do ano, no máximo três por vez e com pedidos possíveis', () => {
  const tipos = new Set<string>()
  let total = 0
  for (let i = 0; i < 20; i++) {
    let s = novaCarreira(`c${i}`)
    for (let k = 0; k < 27; k++) {
      const r = avancarSemana(s)
      s = r.estado
      expect(s.encomendas.length).toBeLessThanOrEqual(3)
      for (const ev of r.eventos) {
        if (ev.tipo !== 'encomenda') continue
        total++
        tipos.add(ev.encomenda.pedido.tipo)
        expect(ev.encomenda.paga).toBeGreaterThan(50)
        if (ev.encomenda.pedido.tipo === 'gaiola') expect(ev.encomenda.pedido.modelo).toBe('simples')
        s = aceitar(s, ev.encomenda.id)
      }
    }
  }
  expect(tipos.size).toBe(3)
  expect(total / 20).toBeGreaterThan(2)
})

test('save da terceira versão ganha a oficina e mantém as obras', () => {
  const { folga, bancada, encomendas, encomendasEntregues, ...resto } = e
  expect([folga, bancada.vendidas, encomendas.length, encomendasEntregues]).toEqual(['aves', 0, 0, 0])
  const { oficina, ...obras } = e.obras
  expect(oficina.nivel).toBe(0)
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({ ...resto, versao: 3, obras: { ...obras, voadeira: { nivel: 1, semanas: 0 } } }))
  const s = carregar()!
  expect(s).toMatchObject({ versao: 11, folga: 'aves', encomendas: [] })
  expect(s.obras).toMatchObject({ voadeira: { nivel: 1 }, oficina: { nivel: 0 } })
})
