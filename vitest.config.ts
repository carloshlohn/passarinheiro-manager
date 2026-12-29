import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['{apps,packages}/*/src/**/*.test.{ts,tsx}', 'ferramentas/**/*.test.ts'],
    // Vários testes simulam anos de carreira, e a máquina do GitHub é bem mais lenta.
    testTimeout: 60_000,
  },
})
