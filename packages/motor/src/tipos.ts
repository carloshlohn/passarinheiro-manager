/** Coleiro, trinca e azulão contam cantos. Curió, bicudo e canário contam segundos de canto. */
export type Especie = 'coleiro' | 'trinca' | 'curio' | 'bicudo' | 'canario' | 'azulao'
export const medePorTempo = (e: Especie) => e === 'curio' || e === 'bicudo' || e === 'canario'

/** Uma ave pronta para a roda. Atributos, estados e canto vão de 0 a 100. */
export interface Concorrente {
  id: string
  nome: string
  criador: { nome: string; distanciaKm: number; idade: number }
  atributos: {
    fibra: number
    ritmo: number
    folego: number
    regularidade: number
    temperamento: number
  }
  estados: { forma: number; energia: number; fogo: number }
  canto: number
}

/** Minutos contados a partir de 1. */
export type Evento =
  | {
      tipo: 'esfriou' | 'voltou' | 'assumiuPonta' | 'piouFrio' | 'desclassificada'
      minuto: number
      aveId: string
    }
  | { tipo: 'minutoForte'; minuto: number; aveId: string; cantos: number }
  | { tipo: 'retaFinal'; minuto: number }

export interface DesempenhoProva {
  aveId: string
  /** Contada a partir de 1. */
  estaca: number
  cantos: number
  porMinuto: number[]
  minutosFrios: number
  desclassificada: boolean
}

export interface ResultadoProva {
  /** Na ordem das estacas. */
  desempenhos: DesempenhoProva[]
  eventos: Evento[]
}
