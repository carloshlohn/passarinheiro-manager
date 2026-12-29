// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { abs, emQuarentena, ofertas, podeCompetir, type Ave } from './aves.ts'
import { juntarCasal, type Evento } from './cruza.ts'
import { avancarSemana, carregar, comprar, contasDaSemana, novaCarreira, type Estado } from './estado.ts'
import { acompanhante, andarSaude, liberar, preparar, prevenir, risco, tratar, trocarRacao } from './saude.ts'

const base: Estado = { ...novaCarreira('saude'), ano: 2, semana: 30, dinheiro: 5000, folga: 'bico' }
const ok = (x: Estado | string): Estado => {
  if (typeof x === 'string') throw new Error(x)
  return x
}
const com = (id: string, mais: Partial<Ave>, e = base): Estado => ({ ...e, aves: e.aves.map((a) => (a.id === id ? { ...a, ...mais } : a)) })
const doente = com('faisca', { doenca: { tipo: 'coccidiose', desde: abs(base) } })
const faisca = (e: Estado) => e.aves.find((a) => a.id === 'faisca')!

test('ninguém adoece antes de novembro do primeiro ano', () => {
  for (let i = 0; i < 30; i++) {
    let e = novaCarreira(`g${i}`)
    while (e.semana < 31) e = avancarSemana(e).estado
    expect(e.aves.some((a) => a.doenca)).toBe(false)
  }
})

test('cansaço, muda e lotação sobem o risco; prevenção, comida e enfermaria baixam', () => {
  const r = (e: Estado) => risco(faisca(e), e)
  const cansada = com('faisca', { estados: { forma: 50, energia: 30, fogo: 50 } })
  expect(r(cansada)).toBeCloseTo(r(base) * 4)
  expect(r(com('faisca', { muda: abs(base) }))).toBeCloseTo(r(base) * 1.5)
  expect(r(ok(prevenir(base)))).toBeCloseTo(r(base) * 0.35)
  expect(r(trocarRacao(base, 'campea'))).toBeCloseTo(r(base) * 0.6)
  expect(r({ ...base, obras: { ...base.obras, enfermaria: { nivel: 3, semanas: 0 } } })).toBeCloseTo(r(base) * 0.3)
})

test('doente não compete nem cruza, e sem tratamento definha', () => {
  expect(podeCompetir(faisca(doente), doente)).toBe(false)
  expect(typeof juntarCasal(doente, 'faisca', 'estrela')).toBe('string')
  const s = avancarSemana(doente).estado
  expect(faisca(s).estados.energia).toBeLessThan(faisca(doente).estados.energia)
})

test('tratamento cobra, isola e dá alta no prazo', () => {
  expect(tratar(base, 'faisca')).toContain('não está doente')
  expect(tratar({ ...doente, dinheiro: 10 }, 'faisca')).toContain('Faltam')
  let s = ok(tratar(doente, 'faisca'))
  expect(s.dinheiro).toBe(5000 - 180)
  expect(typeof tratar(s, 'faisca')).toBe('string')
  s = avancarSemana(s).estado
  expect(faisca(s).doenca).toBeTruthy()
  const r = avancarSemana(s)
  expect(faisca(r.estado).doenca).toBeUndefined()
  expect(r.eventos).toContainEqual({ tipo: 'sarou', nome: 'Faísca' })
  expect(r.estado.curadas).toBe(1)
})

test('sem tratar, há sequela uma vez só, e a doença pega nas outras', () => {
  let sequelas = 0
  let pegou = 0
  const total = 300
  for (let i = 0; i < total; i++) {
    const { estado, eventos } = andarSaude({ ...doente, semente: `s${i}` })
    const seq = eventos.find((x) => x.tipo === 'sequela')
    if (seq) {
      sequelas++
      expect(faisca(estado).potencial.folego).toBe(faisca(doente).potencial.folego - 4)
      const de_novo = andarSaude({ ...estado, semana: 31, semente: `s${i}` }).eventos
      expect(de_novo.some((x: Evento) => x.tipo === 'sequela')).toBe(false)
    }
    pegou += eventos.filter((x) => x.tipo === 'adoeceu').length
  }
  expect(Math.abs(sequelas / total - 0.18)).toBeLessThan(0.07)
  expect(pegou / total).toBeGreaterThan(0.05)
  const isolada = ok(tratar(doente, 'faisca'))
  let depois = 0
  for (let i = 0; i < total; i++) depois += andarSaude({ ...isolada, semente: `s${i}` }).eventos.filter((x) => x.tipo === 'adoeceu').length
  expect(depois).toBeLessThan(pegou / 2)
})

test('ave comprada passa duas semanas em quarentena, a menos que seja liberada', () => {
  const s = ok(comprar(base, ofertas(base)[0]!))
  const nova = (e: Estado) => e.aves.at(-1)!
  expect(emQuarentena(nova(s), s)).toBe(true)
  expect(podeCompetir(nova(s), s)).toBe(false)
  const solta = liberar(s, nova(s).id)
  expect(emQuarentena(nova(solta), solta)).toBe(false)
  expect(emQuarentena(nova(s), { ...s, semana: 32 })).toBe(false)
})

test('comida melhor custa por ave e dá energia', () => {
  const boa = trocarRacao(base, 'boa')
  expect(contasDaSemana(base).sobra - contasDaSemana(boa).sobra).toBe(4 * base.aves.length)
  const cansada = (e: Estado) => com('faisca', { estados: { forma: 50, energia: 40, fogo: 50 } }, e)
  expect(faisca(avancarSemana(cansada(boa)).estado).estados.energia).toBeCloseTo(faisca(avancarSemana(cansada(base)).estado).estados.energia + 2)
})

test('preparo muda os estados dentro de 0 a 100, e a fêmea precisa estar livre', () => {
  const a = { ...faisca(base), estados: { forma: 95, energia: 3, fogo: 50 } }
  expect(preparar(a, 'aquecer').estados).toEqual({ forma: 100, energia: 0, fogo: 50 })
  expect(preparar(a, 'femea').estados.fogo).toBe(64)
  expect(preparar(a, 'capa').estados).toEqual({ forma: 95, energia: 8, fogo: 38 })
  expect(preparar(a, 'nada')).toEqual(a)
  expect(acompanhante(faisca(base), base)!.id).toBe('estrela')
  expect(acompanhante(base.aves[2]!, base)).toBeUndefined()
  const ninho = { ...base, ninhadas: [{ id: 'n', ano: 2, inicio: abs(base), especie: 'coleiro' as const, paiId: 'x', maeId: 'estrela', ovos: 0, filhotes: [] }] }
  expect(acompanhante(faisca(ninho), ninho)).toBeUndefined()
})

test('save da sétima versão ganha a enfermaria', () => {
  const e = novaCarreira('v7')
  const { racao, prevenidoAte, curadas, ...resto } = e
  expect([racao, prevenidoAte, curadas]).toEqual(['simples', 0, 0])
  const { enfermaria, ...obras } = e.obras
  expect(enfermaria.nivel).toBe(0)
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({ ...resto, obras, versao: 7 }))
  expect(carregar()).toEqual(e)
})
