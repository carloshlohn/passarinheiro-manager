import { expect, test } from 'vitest'
import { CENARIOS, medir } from './calibrar.ts'

test('cobre os oito cenários do GDD', () => expect(CENARIOS).toHaveLength(8))

// 5.000 torneios: com 2.000, o acaso sozinho passa de 3 pontos de vez em quando.
test.each([
  ['coleiro', 40, 35, 35, 2, 16, 15],
  ['coleiro', 40, 35, 45, 19, 58, 5],
  ['coleiro', 40, 35, 55, 59, 91, 1],
  ['coleiro', 80, 55, 55, 1, 7, 26],
  ['coleiro', 80, 55, 65, 12, 43, 5],
  ['coleiro', 80, 55, 75, 47, 85, 1],
  ['trinca', 80, 55, 65, 11, 40, 6],
  ['trinca', 80, 55, 75, 40, 79, 1],
] as const)('%s, %i aves, média %i, minha %i', (especie, aves, media, minha, vitoria, top5, fora) => {
  const m = medir({ especie, aves, media, minha, torneios: 5000, semente: 'calibragem' })
  expect(Math.abs(m.vitoria - vitoria), `vitória ${m.vitoria}`).toBeLessThanOrEqual(3)
  expect(Math.abs(m.top5 - top5), `top 5 ${m.top5}`).toBeLessThanOrEqual(3)
  expect(Math.abs(m.foraDaFinal - fora), `fora ${m.foraDaFinal}`).toBeLessThanOrEqual(3)
}, 120_000)
