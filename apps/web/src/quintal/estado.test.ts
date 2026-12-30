// @vitest-environment jsdom
import { beforeEach, expect, test } from 'vitest'
import { CAMPOS, faixa, ofertas } from './aves.ts'
import {
  avancarSemana, carregar, comecarObra, comprar, data, doar, ehEtapa, fecharTorneio, gravar, novaCarreira, proximaEtapa,
  type Estado, vagas
} from './estado.ts'

const e = novaCarreira('t')
const varias = (s: Estado, n: number) => Array.from({ length: n }).reduce<Estado>((x) => avancarSemana(x).estado, s)
beforeEach(() => localStorage.clear())

test('calendário começa em julho e a primeira etapa é na segunda semana de agosto', () => {
  expect(data(21)).toBe('Julho, semana 1')
  expect(data(26)).toBe('Agosto, semana 2')
  expect(data(48)).toBe('Janeiro, semana 4')
  expect([25, 26, 27, 48, 50].map(ehEtapa)).toEqual([false, true, false, true, false])
  expect(proximaEtapa(e)).toBe('Em 5 semanas')
})

test('avançar a semana treina, paga as contas e vira o ano depois de janeiro', () => {
  const s = avancarSemana(e).estado
  expect(s.semana).toBe(22)
  expect(s.dinheiro).toBe(2500 + 400 - 150 - 18)
  expect(s.aves[0]!.atributos!.folego).toBeGreaterThan(e.aves[0]!.atributos!.folego)
  expect(varias(e, 27)).toMatchObject({ ano: 1, semana: 48 })
  expect(varias(e, 28)).toMatchObject({ ano: 2, semana: 1 })
})

test('obra cobra na hora, leva duas semanas e não se repete enquanto dura', () => {
  const s = comecarObra(e, 'voadeira') as Estado
  expect(s.dinheiro).toBe(1000)
  expect(avancarSemana(s).estado.obras.voadeira.nivel).toBe(0)
  expect(varias(s, 2).obras.voadeira).toEqual({ nivel: 1, semanas: 0 })
  expect(typeof comecarObra(s, 'voadeira')).toBe('string')
  expect(comecarObra({ ...e, dinheiro: 100 }, 'escuta')).toContain('1.400')
  let r: Estado = { ...e, dinheiro: 30000 }
  for (let i = 0; i < 3; i++) r = varias(comecarObra(r, 'gaiolas') as Estado, 2)
  expect(r.obras.gaiolas).toEqual({ nivel: 3, semanas: 0 })
  expect(vagas(r)).toBe(30)
  expect(comecarObra({ ...r, dinheiro: 99999 }, 'gaiolas')).toContain('Não tem mais')
})

test('comprar respeita saldo e vagas', () => {
  const s = comprar(e, ofertas(e)[0]!) as Estado
  expect(s.dinheiro).toBe(1520)
  expect(s.aves.at(-1)!.nome).toBe('Pingo')
  expect(typeof comprar({ ...e, dinheiro: 10 }, ofertas(e)[0]!)).toBe('string')
  expect(typeof comprar({ ...e, aves: [...e.aves, ...e.aves] }, ofertas(e)[0]!)).toBe('string')
})

test('torneio paga prêmio, dá reputação e cansa a ave', () => {
  const s = fecharTorneio(e, 'faisca', { posicao: 2, pontos: 29, cantos: 90, minutosFrios: 0, foiFinal: true, linhas: [], inscritas: [] })
  expect(s.dinheiro).toBe(2500 - 50 + 350)
  expect(s.reputacao).toBe(2)
  expect(s.aves[0]!.estados).toEqual({ forma: 62, energia: 62, fogo: 64 })
  const fora = fecharTorneio(e, 'faisca', { posicao: null, pontos: 0, cantos: 0, minutosFrios: 4, foiFinal: false, linhas: [], inscritas: [] })
  expect(fora.aves[0]!.estados).toEqual({ forma: 62, energia: 69, fogo: 52 })
})

test('a faixa sempre contém o potencial', () => {
  for (const a of [...e.aves, ...ofertas(e).map((o) => o.ave)])
    for (const c of CAMPOS) {
      const [de, ate] = faixa(a, c)
      expect(a.potencial[c]).toBeGreaterThanOrEqual(de)
      expect(a.potencial[c]).toBeLessThanOrEqual(ate)
    }
})

test('save volta igual, e save estragado é ignorado', () => {
  expect(carregar()).toBeNull()
  expect(gravar(e)).toBe(true)
  expect(carregar()).toEqual(e)
  localStorage.setItem('passarinheiro.carreira', '{quebrado')
  expect(carregar()).toBeNull()
})

test('faixa estreita com o estudo e nunca perde o valor real', () => {
  for (let estudo = 0; estudo < 40; estudo++) {
    const a = { ...e.aves[0]!, estudo }
    const [de, ate] = faixa(a, 'fibra')
    expect(a.potencial.fibra).toBeGreaterThanOrEqual(de)
    expect(a.potencial.fibra).toBeLessThanOrEqual(ate)
    expect(ate - de).toBeLessThanOrEqual(Math.max(8, 24 - estudo) + 2)
  }
})

test('na virada do ano as adultas entram na muda e saem até maio', () => {
  const fev = varias(e, 28)
  for (const a of fev.aves) {
    expect(a.muda! - (2 * 48 + 1)).toBeGreaterThanOrEqual(0)
    expect(a.muda! - (2 * 48 + 1)).toBeLessThan(5)
  }
  const antes = fev.aves[0]!.atributos!
  expect(varias(fev, 7).aves[0]!.estados.forma).toBeLessThan(fev.aves[0]!.estados.forma)
  expect(varias(fev, 12).aves[0]!.atributos!.folego).toBeGreaterThan(antes.folego)
})

test('ave velha se aposenta e fica no pedigree', () => {
  const s = varias({ ...e, aves: e.aves.map((a) => (a.id === 'faisca' ? { ...a, nasc: a.nasc - 7 * 48 } : a)) }, 28)
  expect(s.aves.some((a) => a.id === 'faisca')).toBe(false)
  expect(s.arquivo).toMatchObject([{ id: 'faisca', destino: 'aposentada' }])
})

test('mural do segundo ano é novo e repete para a mesma carreira', () => {
  const s = { ...e, ano: 2 }
  expect(ofertas(s)).toHaveLength(4)
  expect(ofertas(s)).toEqual(ofertas(s))
  expect(ofertas(s).map((o) => o.ave.id)).not.toEqual(ofertas(e).map((o) => o.ave.id))
  for (const o of ofertas(s)) expect(o.preco).toBeGreaterThan(300)
})

test('doar abre vaga, mas não a última ave', () => {
  const s = doar(e, 'trovao') as Estado
  expect(s.aves).toHaveLength(2)
  expect(s.arquivo).toHaveLength(1)
  expect(typeof doar({ ...e, aves: [e.aves[0]!] }, 'faisca')).toBe('string')
})

test('save da versão anterior é convertido sem perder nada', () => {
  const v1 = {
    versao: 1, semente: 'velho', semana: 30, dinheiro: 1234, reputacao: 3,
    voadeira: { nivel: 1, semanas: 0 }, escuta: { nivel: 0, semanas: 1 },
    resultados: [{ semana: 26, ave: 'Faísca', posicao: 2, cantos: 90, pontos: 29 }], comprados: ['pingo'],
    aves: [{
      id: 'faisca', nome: 'Faísca', especie: 'coleiro', sexo: 'macho', anos: 3, pai: 'Relampo', mae: 'Violeta', nota: '',
      atributos: e.aves[0]!.atributos, potencial: e.aves[0]!.potencial, estados: e.aves[0]!.estados, plano: ['voadeira', 'passeio'],
    }],
  }
  localStorage.setItem('passarinheiro.carreira', JSON.stringify(v1))
  const s = carregar()!
  expect(s).toMatchObject({ versao: 14, ano: 1, semana: 30, dinheiro: 1234, comprados: ['pingo'] })
  expect(s.obras).toMatchObject({ voadeira: { nivel: 1 }, escuta: { semanas: 1 }, viveiro: { nivel: 0 } })
  expect(s.resultados[0]).toMatchObject({ ano: 1, aveId: 'faisca', pontos: 29 })
  expect(varias(s, 20).ano).toBe(2)
})
