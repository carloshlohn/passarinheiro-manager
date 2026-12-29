import { CAMPOS, abs, ehAdulta, type Atributos, type Ave, type Campo } from './aves.ts'
import type { Estado } from './estado.ts'

export interface Evolucao {
  /** Atributos na primeira semana de treino no quintal. */
  inicio: Atributos
  /** Semana absoluta do início. */
  desde: number
  /** Quanto cada atributo subiu na última semana. */
  ganho: Atributos
  /** Valor geral no fim de cada semana, da mais antiga à mais nova. */
  serie: number[]
}

const SEMANAS_NA_SERIE = 24
/** Abaixo disso, a tela mostraria "+0,0". */
const VISIVEL = 0.05
const uma = (n: number) => Math.round(n * 10) / 10

export const geral = (a: Atributos) => CAMPOS.reduce((s, c) => s + a[c], 0) / CAMPOS.length
export const comVirgula = (n: number) => n.toFixed(1).replace('.', ',')

export const diferenca = (depois: Atributos, antes: Atributos): Atributos =>
  Object.fromEntries(CAMPOS.map((c) => [c, depois[c] - antes[c]])) as unknown as Atributos

/** Campos que subiram o bastante para aparecer, do maior ganho ao menor. */
export const visiveis = (g: Atributos): [Campo, number][] =>
  CAMPOS.map((c): [Campo, number] => [c, g[c]]).filter(([, v]) => v >= VISIVEL).sort((a, b) => b[1] - a[1])

/** Guarda o que a semana mudou nos atributos de um macho adulto. */
export function anotarTreino(antes: Ave, depois: Ave, e: Estado): Ave {
  if (depois.sexo !== 'macho' || !ehAdulta(antes, e) || !antes.atributos || !depois.atributos) return depois
  const { inicio, desde, serie } = antes.evolucao ?? { inicio: antes.atributos, desde: abs(e), serie: [uma(geral(antes.atributos))] }
  return {
    ...depois,
    evolucao: {
      inicio, desde,
      ganho: diferenca(depois.atributos, antes.atributos),
      serie: [...serie, uma(geral(depois.atributos))].slice(-SEMANAS_NA_SERIE),
    },
  }
}

export const ganhosDaSemana = (a: Ave): [Campo, number][] => (a.evolucao ? visiveis(a.evolucao.ganho) : [])

/** Atributos que chegaram a uma nova dezena entre dois momentos. */
export const marcos = (antes: Estado, depois: Estado): { nome: string; campo: Campo; valor: number }[] =>
  depois.aves.flatMap((a) => {
    const era = antes.aves.find((x) => x.id === a.id)
    if (!a.atributos || !era?.atributos || !ehAdulta(era, antes) || !a.sexoConhecido) return []
    return CAMPOS.filter((c) => Math.floor(a.atributos![c] / 10) > Math.floor(era.atributos![c] / 10))
      .map((campo) => ({ nome: a.nome, campo, valor: Math.floor(a.atributos![campo] / 10) * 10 }))
  })
