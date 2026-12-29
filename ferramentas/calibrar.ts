import { simularClassificatoria, simularFinal, type Especie } from '@passarinheiro/motor'
import { gerarRoda, minhaAve } from '../apps/web/src/rivais/aves-ficticias.ts'

interface Cenario {
  especie: Especie
  aves: number
  media: number
  minha: number
}

/** Os cenários da tabela 4.2 do GDD. */
export const CENARIOS: readonly Cenario[] = [
  { especie: 'coleiro', aves: 40, media: 35, minha: 35 },
  { especie: 'coleiro', aves: 40, media: 35, minha: 45 },
  { especie: 'coleiro', aves: 40, media: 35, minha: 55 },
  { especie: 'coleiro', aves: 80, media: 55, minha: 55 },
  { especie: 'coleiro', aves: 80, media: 55, minha: 65 },
  { especie: 'coleiro', aves: 80, media: 55, minha: 75 },
  { especie: 'trinca', aves: 80, media: 55, minha: 65 },
  { especie: 'trinca', aves: 80, media: 55, minha: 75 },
]

/** Taxas em pontos percentuais. */
export function medir(e: Cenario & { torneios: number; semente: string }) {
  let vitorias = 0
  let top5 = 0
  let fora = 0
  let cantos = 0
  for (let i = 0; i < e.torneios; i++) {
    const semente = `${e.semente}/${i}`
    const rivais = gerarRoda({ quantidade: e.aves - 1, media: e.media, semente })
    const entrada = { especie: e.especie, inscritos: [minhaAve(e.minha), ...rivais], semente }
    const { linhas } = simularFinal(entrada, simularClassificatoria(entrada), [])
    const { posicao } = linhas.find((l) => l.aveId === 'minha')!
    if (posicao === null) fora++
    else {
      if (posicao === 1) vitorias++
      if (posicao <= 5) top5++
    }
    cantos += linhas[0]!.cantosFinal ?? 0
  }
  const taxa = (n: number) => (100 * n) / e.torneios
  return {
    vitoria: taxa(vitorias),
    top5: taxa(top5),
    foraDaFinal: taxa(fora),
    cantosVencedor: cantos / e.torneios,
  }
}

if (import.meta.filename === process.argv[1]) {
  console.table(
    CENARIOS.map((c) => {
      const m = medir({ ...c, torneios: 2000, semente: 'calibragem' })
      const f = (n: number) => Number(n.toFixed(1))
      return {
        ...c,
        'vitória %': f(m.vitoria),
        'top 5 %': f(m.top5),
        'fora da final %': f(m.foraDaFinal),
        'cantos do vencedor': f(m.cantosVencedor),
      }
    }),
  )
}
