// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App.tsx'

test('mostra o nome do jogo', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Passarinheiro Manager' })).toBeTruthy()
})
