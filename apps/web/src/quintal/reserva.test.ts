// @vitest-environment jsdom
import { expect, test } from 'vitest'
import type { Ave } from './aves.ts'
import { avancarSemana, lerCarreira, novaCarreira, type Estado } from './estado.ts'
import {
  LEGADO, abrirPortas, abrirReserva, andarReserva, candidatos, enviarCasal, faltaParaAReserva, melhorarFrente, prontosParaSoltar, type Reserva,
} from './reserva.ts'
import { falaDoEvento } from './roteiro.ts'

const base = novaCarreira('reserva')
const bicudo = (id: string, sexo: Ave['sexo'], mais: Partial<Ave> = {}): Ave => ({ ...base.aves[0]!, id, nome: id, sexo, especie: 'bicudo', nasc: 4 * 48, ...mais })
const rico: Estado = { ...base, ano: 9, semana: 24, sitio: true, reputacao: 50, dinheiro: 90000, avisos: ['clube', 'reserva'], aves: [...base.aves, bicudo('Rei', 'macho'), bicudo('Lua', 'femea')] }
const aberta = abrirReserva(rico) as Estado
const com = (r: Partial<Reserva>, e = aberta): Estado => ({ ...e, reserva: { ...e.reserva!, ...r } })

test('a parceria pede sítio, reputação e dinheiro', () => {
  expect(faltaParaAReserva({ ...rico, sitio: false })).toContain('sítio')
  expect(faltaParaAReserva({ ...rico, reputacao: 10 })).toContain('reputação')
  expect(abrirReserva({ ...rico, dinheiro: 10 })).toContain('Faltam')
  expect(aberta).toMatchObject({ dinheiro: 82000, reserva: { povo: 0, viveiro: [] } })
  expect(abrirReserva(aberta)).toContain('já é')
})

test('casal sai do quintal, passa quatro semanas no viveiro e só sai na época', () => {
  let e = enviarCasal(aberta, 'Rei', 'Lua') as Estado
  expect(e.aves.map((a) => a.id)).not.toContain('Rei')
  expect(e.arquivo.filter((a) => a.destino === 'solta')).toHaveLength(2)
  expect(e.dinheiro).toBe(82000 - 300)
  e = { ...e, semana: 27 }
  expect(abrirPortas(e)).toContain('setembro')
  e = { ...e, semana: 28 }
  expect(prontosParaSoltar(e)).toEqual([])
  e = { ...e, semana: 29 }
  expect(andarReserva(e).eventos).toEqual([{ tipo: 'prontos', casais: 1 }])
  const r = abrirPortas(e)
  if (typeof r === 'string') throw new Error(r)
  expect(r.estado.reserva).toMatchObject({ viveiro: [], soltos: 2, povo: r.soltura.firmaram, linhagens: ['Rei', 'Lua'] })
  expect(abrirPortas({ ...e, semana: 29, reserva: { ...e.reserva!, viveiro: [{ ...e.reserva!.viveiro[0]!, entrada: 9 * 48 + 27 }] } })).toContain('acostumando')
})

test('parente, doente, sem registro e outra espécie não vão', () => {
  const irmaos: Estado = { ...aberta, aves: [...base.aves, bicudo('A', 'macho', { paiId: 'p', maeId: 'm' }), bicudo('B', 'femea', { paiId: 'p', maeId: 'm' })] }
  expect(enviarCasal(irmaos, 'A', 'B')).toContain('parentes')
  expect(enviarCasal(aberta, 'faisca', 'estrela')).toContain('não pode')
  const ruins: Estado = { ...aberta, aves: [bicudo('C', 'macho', { semRegistro: true }), bicudo('D', 'macho', { doenca: { tipo: 'acaro', desde: 1 } })] }
  expect(candidatos(ruins, 'macho')).toEqual([])
})

const rodar = (frentes: Reserva['frentes'], anos: number) => {
  const fim = Array.from({ length: 20 }, (_, i) => {
    let e = com({ frentes, povo: 24, soltos: 24, linhagens: Array.from({ length: 12 }, (_, k) => `f${k}`) }, { ...aberta, semente: `r${i}` })
    for (let a = 0; a < anos; a++) for (const semana of [41, 9]) e = andarReserva({ ...e, ano: 9 + a + (semana === 9 ? 1 : 0), semana }).estado
    return e.reserva!.povo
  })
  return fim.reduce((a, b) => a + b, 0) / fim.length
}
test('sem cuidado a população some; com as três frentes, ela cresce sozinha', () => {
  expect(rodar({ vereda: 0, guarda: 0, escola: 0 }, 8)).toBeLessThan(8)
  expect(rodar({ vereda: 3, guarda: 3, escola: 3 }, 8)).toBeGreaterThan(50)
})

test('cada frente vai até o nível 3 e cobra mais a cada passo', () => {
  let e = aberta
  for (const custo of [4000, 8000, 16000]) {
    const antes = e.dinheiro
    e = melhorarFrente(e, 'vereda') as Estado
    expect(antes - e.dinheiro).toBe(custo)
  }
  expect(melhorarFrente(e, 'vereda')).toContain('completa')
  expect(melhorarFrente({ ...aberta, dinheiro: 5 }, 'guarda')).toContain('Faltam')
})

test('o legado vem uma vez, com população e famílias suficientes', () => {
  const linhagens = Array.from({ length: LEGADO.linhagens }, (_, i) => `${i}`)
  expect(andarReserva(com({ povo: 60, linhagens: ['a'] })).eventos).toEqual([])
  const r = andarReserva(com({ povo: 60, linhagens }))
  expect(r.eventos).toEqual([{ tipo: 'legado' }])
  expect(r.estado.titulos.at(-1)).toMatchObject({ tipo: 'legado' })
  expect(andarReserva(r.estado).eventos).toEqual([])
})

test('a Iara aparece uma vez, e o ano inteiro roda com falas completas', () => {
  const sem = { ...rico, avisos: ['clube'] }
  const chegou = andarReserva(sem)
  expect(chegou.eventos).toEqual([{ tipo: 'podeReserva' }])
  expect(andarReserva(chegou.estado).eventos).toEqual([])
  let e = com({ povo: 30, soltos: 30, linhagens: ['a', 'b'] })
  const tipos = new Set<string>()
  for (let i = 0; i < 48; i++) {
    const r = avancarSemana(e)
    e = r.estado
    for (const ev of r.eventos) {
      tipos.add(ev.tipo)
      expect(falaDoEvento(ev, e).texto).not.toMatch(/undefined|NaN/)
    }
  }
  expect([...tipos]).toEqual(expect.arrayContaining(['nasceuLivre', 'censo']))
})

test('save da versão 10 abre sem reserva', () => {
  const velho: Partial<Estado> = { ...base, dinheiro: 777 }
  delete velho.reserva
  expect(lerCarreira(JSON.stringify({ ...velho, versao: 10 }))).toMatchObject({ versao: 13, dinheiro: 777, reserva: null })
})
