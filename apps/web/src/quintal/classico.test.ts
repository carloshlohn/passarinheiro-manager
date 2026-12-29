// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { ADULTA, type Ave } from './aves.ts'
import {
  FALTAS, apresentar, aulaDeCurio, dialetoDe, ehClassico, etapaClassica, fecharApresentacao, fecharCircuito, podemApresentar, pureza, rankingClassico,
} from './classico.ts'
import { ehEtapa, lerCarreira, mudarAve, novaCarreira, type Estado } from './estado.ts'
import { EU, SEMANA_DA_ANILHA } from './liga.ts'

const base = novaCarreira('classico')
const seis = (n: number) => ({ fibra: n, ritmo: n, folego: n, regularidade: n, temperamento: n })
const curio = (id: string, mais: Partial<Ave> = {}): Ave => ({
  ...base.aves[0]!, id, nome: id, especie: 'curio', nasc: 4 * 48, dialeto: 'praia', canto: 92, atributos: seis(92), estados: { forma: 85, energia: 95, fogo: 68 }, ...mais,
})
const mestre = curio('Mestre')
const e: Estado = { ...base, ano: 8, semana: 29, sitio: true, dinheiro: 9000, aves: [...base.aves, mestre] }
const prova = (n: number, i: number, p = n) => apresentar({ canto: n, pureza: p, atributos: seis(n), estados: { forma: 80, energia: 90, fogo: 65 } }, `p${i}`)
const media = (f: (i: number) => number) => Array.from({ length: 200 }, (_, i) => f(i)).reduce((a, b) => a + b, 0) / 200

test('a nota é a média dos cinco quesitos menos os descontos', () => {
  for (let i = 0; i < 100; i++) {
    const b = prova(30 + (i % 60), i)
    const descontos = b.cantadas.flatMap((c) => c.faltas).reduce((s, f) => s + FALTAS[f].vale, 0)
    const cheia = Object.values(b.notas).reduce((s, n) => s + n, 0) / 5
    expect(b.final).toBeCloseTo(Math.min(10, Math.max(0, cheia - descontos)), 1)
    expect(b.cantadas.every((c) => c.segundo >= 0 && c.segundo < 300 && c.cantos > 0)).toBe(true)
    expect(b.repetidor).toBe(b.cantadas.filter((c) => c.cantos >= 5).length >= 2 || b.cantadas.some((c) => c.cantos >= 15))
  }
})

test('canto puro vale mais que canto misturado', () => {
  expect(media((i) => prova(80, i, 100).final) - media((i) => prova(80, i, 45).final)).toBeGreaterThan(0.6)
  expect(media((i) => prova(85, i).final)).toBeGreaterThan(media((i) => prova(60, i).final) + 1)
})

test('o filhote aprende o dialeto do professor, e outro canto por perto tira pureza', () => {
  const filhote = curio('Novo', { paiId: 'Mestre', dialeto: undefined, nasc: 8 * 48 + 29 - ADULTA + 20, canto: 30, professor: 'campeao', escola: 'timbira' })
  delete filhote.dialeto
  const aprender = (s: Estado) => Array.from({ length: 28 }).reduce((a: Ave) => aulaDeCurio(a, s, 75), filhote)
  const so = aprender({ ...e, aves: [filhote] })
  expect([dialetoDe(so), pureza(so)]).toEqual(['timbira', 100])
  expect(so.canto).toBeGreaterThan(60)
  const comOutro = aprender({ ...e, aves: [filhote, mestre] })
  expect(dialetoDe(comOutro)).toBe('timbira')
  expect(pureza(comOutro)).toBeLessThan(95)
  const cabine = { ...e, aves: [filhote, mestre], obras: { ...e.obras, cabine: { nivel: 3 as const, semanas: 0 } } }
  expect(pureza(aprender(cabine))).toBe(100)
  const aluno = Array.from({ length: 28 }).reduce((a: Ave) => aulaDeCurio(a, { ...e, aves: [filhote, mestre] }, 90), { ...filhote, professor: 'Mestre' })
  expect([dialetoDe(aluno), pureza(aluno)]).toEqual(['praia', 100])
})

test('etapa clássica não cai na semana das rodas nem da Anilha', () => {
  for (let s = 1; s <= 48; s++) if (ehClassico(s)) expect(ehEtapa(s) || s === SEMANA_DA_ANILHA).toBe(false)
})

const apresentacao = (s: Estado, ave: Ave) => fecharApresentacao(s, ave, prova(95, 1)) as Exclude<ReturnType<typeof fecharApresentacao>, string>
test('uma apresentação por dialeto e semana, com prêmio, pontos e cansaço', () => {
  expect(podemApresentar(e).map((a) => a.id)).toEqual(['Mestre'])
  const { estado, linhas, premio } = apresentacao(e, mestre)
  expect(linhas).toHaveLength(15)
  expect(linhas.find((l) => l.id === EU)!.posicao).toBe(1)
  expect(estado.dinheiro).toBe(9000 - 60 + premio)
  expect(estado.aves.at(-1)!.estados.energia).toBe(81)
  expect(podemApresentar(estado)).toEqual([])
  expect(rankingClassico(estado, 'praia')[0]).toMatchObject({ id: EU, pontos: 10 })
  expect(rankingClassico(estado, 'timbira').every((l) => l.pontos === 0)).toBe(true)
  expect(fecharApresentacao({ ...e, dinheiro: 0 }, mestre, prova(95, 1))).toContain('Faltam')
})

test('quem não repete fica atrás de quem repete', () => {
  const l = etapaClassica(e, 'praia', 29, { ave: 'X', nota: 10, repetidor: false })
  const eu = l.find((x) => x.id === EU)!
  expect(l.filter((x) => x.repetidor).every((x) => x.posicao < eu.posicao)).toBe(true)
})

test('cada dialeto sobe sozinho, e três etapas valem a taça', () => {
  let s = e
  for (const semana of [29, 33, 39, 43, 47]) s = apresentacao(mudarAve({ ...s, semana }, 'Mestre', () => mestre), mestre).estado
  const { estado, fins } = fecharCircuito({ ...s, semana: 48 })
  expect(fins).toEqual([{ dialeto: 'praia', divisao: 'bairro', posicao: 1, destino: 'sobe', campeao: true }])
  expect(estado.classico).toEqual({ praia: 'estadual', paracambi: 'bairro', timbira: 'bairro', vovoviu: 'bairro' })
  expect(estado.titulos.at(-1)).toMatchObject({ tipo: 'classico', divisao: 'bairro' })
  expect(fecharCircuito(e).fins).toEqual([])
})

test('save da versão 9 ganha o circuito clássico', () => {
  const velho: Partial<Estado> = { ...base, dinheiro: 777 }
  delete velho.classico
  delete velho.classicos
  expect(lerCarreira(JSON.stringify({ ...velho, versao: 9 }))).toMatchObject({ versao: 11, dinheiro: 777, classico: { praia: 'bairro' }, classicos: [] })
})
