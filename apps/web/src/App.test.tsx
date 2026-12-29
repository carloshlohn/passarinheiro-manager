// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'
import { avancarSemana, carregar, gravar, novaCarreira, type Estado } from './quintal/estado.ts'

vi.mock('./quintal/imagens.ts', () => ({ url: () => '', carregarImagens: async () => new Map() }))
beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(cleanup)
const clicar = (nome: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name: nome })[0]!)
const naSemana = (n: number) => {
  let e: Estado = novaCarreira('teste')
  while (e.semana < n) e = avancarSemana(e)
  gravar(e)
}

test('carreira nova começa com o avô, e o diálogo termina no quintal', async () => {
  render(<App />)
  expect(screen.getByRole('dialog', { name: 'Vô Tonico' })).toBeTruthy()
  for (const o of ['E os passarinhos, vô?', 'Quando é o torneio?', 'E se eu puxar demais?', 'Deixa comigo']) clicar(o)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(await screen.findByRole('button', { name: 'Mercado' })).toBeTruthy()
})

test('avançar a semana abre a cena do rival e a escolha muda a ave', () => {
  naSemana(21)
  render(<App />)
  clicar('Avançar semana')
  expect(screen.getByRole('dialog', { name: /Nestor/ })).toBeTruthy()
  const antes = carregar()!.aves[0]!.estados.fogo
  clicar(/Canta aí/)
  expect(screen.getByRole('status').textContent).toContain('fogo')
  expect(carregar()!.aves[0]!.estados.fogo).toBeCloseTo(antes + 6)
})

test('plano de treino muda e fica salvo', () => {
  naSemana(21)
  render(<App />)
  clicar(/^Faísca/)
  clicar('Escuta')
  expect(carregar()!.aves[0]!.plano).toEqual(['escuta', 'passeio'])
})

test('torneio vai da inscrição ao resultado e não se repete na semana', async () => {
  naSemana(26)
  render(<App />)
  clicar('Ir ao torneio')
  clicar('Levar Faísca')
  await screen.findByRole('button', { name: 'Pular' })
  clicar('Pular')
  clicar('Ver a apuração')
  clicar(/Vai para a final|Assistir à final/)
  clicar('Pular')
  clicar('Ver a apuração')
  clicar('Voltar para o quintal')
  expect(carregar()!.resultados).toHaveLength(1)
  expect(screen.queryByRole('button', { name: 'Ir ao torneio' })).toBeNull()
})

test('dá para pular a etapa', () => {
  naSemana(26)
  render(<App />)
  clicar('Ir ao torneio')
  clicar(/Pular esta etapa/)
  expect(carregar()!.semana).toBe(27)
})

test('o caderno mostra a espécie de cada ave', () => {
  naSemana(21)
  render(<App />)
  expect(screen.getAllByRole('button', { name: /^Faísca\s*Coleiro/ })[0]).toBeTruthy()
  expect(screen.getAllByRole('button', { name: /^Trovão\s*Trinca-ferro/ })[0]).toBeTruthy()
})
