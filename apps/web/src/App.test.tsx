// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'

beforeEach(() => void vi.useFakeTimers())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const botao = (name: string | RegExp) => screen.getByRole('button', { name })
const clicar = (name: string | RegExp) => fireEvent.click(botao(name))
const passar = (segundos: number) => act(() => void vi.advanceTimersByTime(segundos * 1000))
const comecar = (semente = 'roda') => {
  render(<App />)
  fireEvent.change(screen.getByLabelText('Semente'), { target: { value: semente } })
  clicar('Começar torneio')
}
const falas = () => within(screen.getByRole('log')).queryAllByRole('listitem').length

test('mostra o nome do jogo', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Passarinheiro Manager' })).toBeTruthy()
})

test('a prova avança um minuto a cada 6 segundos, e 4x acelera', () => {
  comecar()
  expect(screen.getByRole('heading', { name: 'Classificatória' })).toBeTruthy()
  expect(screen.getByText('0 de 10 min')).toBeTruthy()
  expect(falas()).toBe(0)
  passar(6)
  expect(screen.getByText('1 de 10 min')).toBeTruthy()
  expect(falas()).toBeGreaterThan(0)
  clicar('4x')
  passar(1.5)
  passar(1.5)
  expect(screen.getByText('3 de 10 min')).toBeTruthy()
})

test('pausar segura o relógio', () => {
  comecar()
  clicar('Pausar')
  passar(60)
  expect(screen.getByText('0 de 10 min')).toBeTruthy()
  clicar('Continuar')
  passar(6)
  expect(screen.getByText('1 de 10 min')).toBeTruthy()
})

test('vai da classificatória ao resultado', () => {
  comecar()
  clicar('Pular')
  expect(screen.getByText(/Faísca passou em 2º no desempate/)).toBeTruthy()
  clicar('Ir para a final')
  expect(screen.getByRole('heading', { name: 'Final' })).toBeTruthy()
  clicar('Pular')
  clicar('Ver resultado')
  const linha = screen.getByRole('row', { name: /Faísca/ })
  expect(linha.textContent).toContain('101')
  expect(linha.textContent).toContain('27')
  clicar('Novo torneio')
  expect(botao('Começar torneio')).toBeTruthy()
})

test('não revela o resultado antes da hora', () => {
  comecar()
  expect(screen.queryByText(/Faísca passou|ficou fora/)).toBeNull()
  expect(screen.queryByRole('button', { name: 'Ir para a final' })).toBeNull()
})

test('Faísca fraca que não passa ainda pode ver a final', () => {
  render(<App />)
  fireEvent.change(screen.getByRole('slider', { name: /Nível da Faísca/ }), { target: { value: '5' } })
  fireEvent.click(screen.getByRole('radio', { name: /Estadual/ }))
  clicar('Começar torneio')
  clicar('Pular')
  expect(screen.getByText(/Faísca (ficou fora|foi desclassificada)/)).toBeTruthy()
  clicar('Ver a final assim mesmo')
  clicar('Pular')
  clicar('Ver resultado')
  expect(screen.getByRole('row', { name: /Faísca/ })).toBeTruthy()
})

test('Sortear troca a semente', () => {
  render(<App />)
  const campo = screen.getByLabelText<HTMLInputElement>('Semente')
  const antes = campo.value
  clicar('Sortear')
  expect(campo.value).not.toBe(antes)
})
