import type { ResultadoProva } from './tipos.ts'

export interface LinhaPlacar {
  aveId: string
  cantos: number
  /** Empatadas dividem a posição. */
  posicao: number
}

/** Placar ao fim do minuto, só com as aves que ainda estavam na prova. */
export function placarNoMinuto({ desempenhos, eventos }: ResultadoProva, minuto: number): LinhaPlacar[] {
  const sairam = new Set(
    eventos.flatMap((e) => (e.tipo === 'desclassificada' && e.minuto <= minuto ? [e.aveId] : [])),
  )
  const linhas = desempenhos
    .filter((d) => !sairam.has(d.aveId))
    .map((d) => ({ aveId: d.aveId, cantos: d.porMinuto.slice(0, minuto).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.cantos - a.cantos)
  return linhas.map((l) => ({ ...l, posicao: 1 + linhas.findIndex((x) => x.cantos === l.cantos) }))
}
