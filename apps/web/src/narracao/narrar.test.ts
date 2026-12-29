import type { Evento } from '@passarinheiro/motor'
import { expect, test } from 'vitest'
import { FRASES } from './frases.ts'
import { narrar } from './narrar.ts'

const ids = ['a', 'b', 'c', 'd', 'eu']
const nomes = new Map(ids.map((id) => [id, `Ave-${id}`]))
const falar = (eventos: Evento[], semente = 's') =>
  narrar({ eventos, nomes, minhas: new Set(['eu']), semente })
const cheio: Evento[] = Array.from({ length: 15 }, (_, i) => i + 1).flatMap((minuto): Evento[] => [
  { tipo: 'esfriou', minuto, aveId: 'a' },
  { tipo: 'voltou', minuto, aveId: 'b' },
  { tipo: 'piouFrio', minuto, aveId: 'c' },
  { tipo: 'minutoForte', minuto, aveId: 'd', cantos: 12 },
])

test('cada tipo de evento tem ao menos 6 frases', () => {
  for (const lista of Object.values(FRASES)) expect(new Set(lista).size).toBeGreaterThanOrEqual(6)
})

test('não usa termos sem fonte', () => {
  expect(Object.values(FRASES).flat().join(' ')).not.toMatch(/corrida|prego|cantar de cara/i)
})

test('duas falas por minuto, em ordem', () => {
  const minutos = falar(cheio).map((f) => f.minuto)
  expect(minutos).toEqual(Array.from({ length: 30 }, (_, i) => Math.floor(i / 2) + 1))
})

test('a minha ave tem prioridade, depois desclassificação e ponta', () => {
  const eventos: Evento[] = [
    { tipo: 'esfriou', minuto: 1, aveId: 'a' },
    { tipo: 'assumiuPonta', minuto: 1, aveId: 'b' },
    { tipo: 'desclassificada', minuto: 1, aveId: 'c' },
    { tipo: 'minutoForte', minuto: 1, aveId: 'd', cantos: 9 },
    { tipo: 'voltou', minuto: 1, aveId: 'eu' },
  ]
  // escolhe pela importância, mas conta na ordem em que aconteceu
  const textos = falar(eventos).map((f) => f.texto)
  expect(textos[0]).toContain('Ave-c')
  expect(textos[1]).toContain('Ave-eu')
  const semDono: Evento[] = [
    { tipo: 'esfriou', minuto: 1, aveId: 'a' },
    { tipo: 'esfriou', minuto: 1, aveId: 'c' },
    { tipo: 'assumiuPonta', minuto: 1, aveId: 'b' },
  ]
  for (let i = 0; i < 20; i++) expect(falar(semDono, `s${i}`)[1]!.texto).toContain('Ave-b')
})

test('todas as frases saem completas', () => {
  const tudo: Evento[] = [
    ...cheio,
    { tipo: 'assumiuPonta', minuto: 16, aveId: 'a' },
    { tipo: 'desclassificada', minuto: 17, aveId: 'a' },
    { tipo: 'retaFinal', minuto: 18 },
  ]
  for (let i = 0; i < 40; i++) {
    for (const { texto } of falar(tudo, `s${i}`)) expect(texto).not.toMatch(/[{}]|undefined/)
  }
})

test('não repete a mesma frase em seguida', () => {
  const iguais = Array.from({ length: 200 }, (_, i): Evento => ({ tipo: 'esfriou', minuto: i + 1, aveId: 'a' }))
  const textos = falar(iguais).map((f) => f.texto)
  textos.slice(1).forEach((t, i) => expect(t).not.toBe(textos[i]))
})

test('mesma semente, mesma narração', () => {
  expect(falar(cheio)).toEqual(falar(cheio))
  expect(falar(cheio)).not.toEqual(falar(cheio, 'outra'))
})

test('com o placar, só comenta ponteiras, vizinhas da minha ave e quem saiu', () => {
  // 12 aves: a minha na estaca 12; r1 a r5 lideram; r11 é vizinha; r8 está no meio
  const roda = [...Array.from({ length: 11 }, (_, i) => `r${i + 1}`), 'eu']
  const desempenhos = roda.map((aveId, i) => ({
    aveId, estaca: i + 1, cantos: 20 - i, porMinuto: [20 - i], minutosFrios: 0, desclassificada: false,
  }))
  const comenta = (evento: Evento) =>
    narrar({
      eventos: [evento], desempenhos, semente: 's',
      nomes: new Map(roda.map((id) => [id, id])), minhas: new Set(['eu']),
    }).length
  expect(comenta({ tipo: 'esfriou', minuto: 1, aveId: 'r5' })).toBe(1)
  expect(comenta({ tipo: 'esfriou', minuto: 1, aveId: 'r11' })).toBe(1)
  expect(comenta({ tipo: 'esfriou', minuto: 1, aveId: 'r8' })).toBe(0)
  expect(comenta({ tipo: 'minutoForte', minuto: 1, aveId: 'r8', cantos: 9 })).toBe(0)
  expect(comenta({ tipo: 'desclassificada', minuto: 1, aveId: 'r8' })).toBe(1)
  expect(comenta({ tipo: 'esfriou', minuto: 1, aveId: 'eu' })).toBe(1)
})

test('a minha ave volta antes de disparar', () => {
  const eventos: Evento[] = [
    { tipo: 'voltou', minuto: 1, aveId: 'eu' },
    { tipo: 'minutoForte', minuto: 1, aveId: 'eu', cantos: 8 },
  ]
  for (let i = 0; i < 20; i++) expect(falar(eventos, `s${i}`)[1]!.texto).toContain('8')
})

test('reta final nunca fica de fora', () => {
  const eventos: Evento[] = [
    { tipo: 'retaFinal', minuto: 13 },
    { tipo: 'voltou', minuto: 13, aveId: 'eu' },
    { tipo: 'minutoForte', minuto: 13, aveId: 'eu', cantos: 8 },
    { tipo: 'desclassificada', minuto: 13, aveId: 'a' },
  ]
  const textos = falar(eventos).map((f) => f.texto)
  expect(FRASES.retaFinal).toContain(textos[0])
  expect(textos[1]).toContain('Ave-eu')
})

test('minuto forte de rival cede a vez a quem esfria, volta ou pia', () => {
  for (let i = 0; i < 20; i++) {
    expect(falar(cheio.slice(1, 4), `s${i}`).map((f) => f.texto).join()).not.toContain('12')
  }
})
