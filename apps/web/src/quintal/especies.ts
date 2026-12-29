import type { Estado } from './estado.ts'

export type EventoDeEspecie = { tipo: 'novaEspecie'; especie: 'canario' | 'azulao' }
/** Reputação com que cada espécie aparece no mercado. */
export const FAMA_PARA = { canario: 10, azulao: 20 } as const

/** Canário e azulão chegam com a fama, um de cada vez, e ficam para sempre. */
export function andarEspecies(e: Estado): { estado: Estado; eventos: EventoDeEspecie[] } {
  const especie = (['canario', 'azulao'] as const).find((x) => !e.avisos.includes(x) && e.ano > 1 && e.reputacao >= FAMA_PARA[x])
  return especie ? { estado: { ...e, avisos: [...e.avisos, especie] }, eventos: [{ tipo: 'novaEspecie', especie }] } : { estado: e, eventos: [] }
}
