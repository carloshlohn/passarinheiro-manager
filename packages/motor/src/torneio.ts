import { BALANCEAMENTO } from './balanceamento.ts'
import { simularProva } from './prova.ts'
import { criarSorteio } from './sorteio.ts'
import type { Concorrente, Especie, ResultadoProva } from './tipos.ts'

export interface Entrada {
  especie: Especie
  inscritos: readonly Concorrente[]
  semente: string
}

export interface Classificatoria {
  prova: ResultadoProva
  /** Do melhor ao pior. */
  finalistas: string[]
}

export interface LinhaApuracao {
  aveId: string
  /** Nula para quem não terminou a final. */
  posicao: number | null
  pontos: number
  cantosClassificatoria: number
  cantosFinal: number | null
  situacao: 'finalista' | 'naoClassificada' | 'retirada' | 'desclassificada'
}

export interface Apuracao {
  final: ResultadoProva
  /** Primeiro quem tem posição, em ordem; depois as demais. */
  linhas: LinhaApuracao[]
}

interface Desempate {
  id: string
  cantosFinal: number
  cantosClassificatoria: number
  distanciaKm: number
  idade: number
}

const VAGAS: readonly (readonly [minimoDeInscritos: number, vagas: number])[] = [
  [300, 90],
  [200, 80],
  [150, 70],
  [100, 60],
  [80, 50],
  [51, 40],
]

export function vagasNaFinal(inscritos: number): number {
  const regra = VAGAS.find(([minimo]) => inscritos >= minimo)
  return regra ? regra[1] : Math.ceil(inscritos * 0.85)
}

export function pontosDaPosicao(posicao: number | null): number {
  return posicao === null ? 0 : Math.max(0, 31 - posicao)
}

/** Ordem da final. O id fecha o desempate para a ordem ser sempre a mesma. */
export function compararFinal(a: Desempate, b: Desempate): number {
  return (
    b.cantosFinal - a.cantosFinal ||
    b.cantosClassificatoria - a.cantosClassificatoria ||
    b.distanciaKm - a.distanciaKm ||
    b.idade - a.idade ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
  )
}

function correr(entrada: Entrada, aves: readonly Concorrente[], fase: 'classificatoria' | 'final') {
  const { especie, semente } = entrada
  return simularProva({
    especie,
    minutos:
      fase === 'final' ? BALANCEAMENTO.prova.minutosFinal : BALANCEAMENTO.prova.minutosClassificatoria,
    roda: criarSorteio(semente, 'estacas', fase).embaralhar(aves),
    sorteio: criarSorteio(semente, 'prova', fase),
  })
}

export function simularClassificatoria(entrada: Entrada): Classificatoria {
  if (!entrada.inscritos.length) throw new Error('O torneio precisa de pelo menos uma ave inscrita')
  const prova = correr(entrada, entrada.inscritos, 'classificatoria')
  const aves = new Map(entrada.inscritos.map((ave) => [ave.id, ave]))
  const finalistas = prova.desempenhos
    .filter((d) => !d.desclassificada)
    .map((d) => {
      const { distanciaKm, idade } = aves.get(d.aveId)!.criador
      return { id: d.aveId, cantosFinal: 0, cantosClassificatoria: d.cantos, distanciaKm, idade }
    })
    .sort(compararFinal)
    .slice(0, vagasNaFinal(entrada.inscritos.length))
    .map((d) => d.id)
  return { prova, finalistas }
}

export function simularFinal(
  entrada: Entrada,
  classificatoria: Classificatoria,
  retiradas: readonly string[],
): Apuracao {
  const naFinal = new Set(classificatoria.finalistas)
  for (const id of retiradas) {
    if (!naFinal.has(id)) throw new Error(`Só finalista pode ser retirada: ${id}`)
  }
  const saiu = new Set(retiradas)
  const final = correr(
    entrada,
    entrada.inscritos.filter((ave) => naFinal.has(ave.id) && !saiu.has(ave.id)),
    'final',
  )

  const primeira = new Map(classificatoria.prova.desempenhos.map((d) => [d.aveId, d]))
  const segunda = new Map(final.desempenhos.map((d) => [d.aveId, d]))
  const situacaoDe = (id: string): LinhaApuracao['situacao'] => {
    if (primeira.get(id)!.desclassificada || segunda.get(id)?.desclassificada) return 'desclassificada'
    if (saiu.has(id)) return 'retirada'
    return segunda.has(id) ? 'finalista' : 'naoClassificada'
  }

  const linhas = entrada.inscritos
    .map(({ id, criador }) => ({
      id,
      ...criador,
      situacao: situacaoDe(id),
      cantosClassificatoria: primeira.get(id)!.cantos,
      cantosFinal: segunda.get(id)?.cantos ?? 0,
    }))
    .sort(
      (a, b) =>
        Number(b.situacao === 'finalista') - Number(a.situacao === 'finalista') || compararFinal(a, b),
    )
    .map((l, i): LinhaApuracao => {
      const posicao = l.situacao === 'finalista' ? i + 1 : null
      return {
        aveId: l.id,
        posicao,
        pontos: pontosDaPosicao(posicao),
        cantosClassificatoria: l.cantosClassificatoria,
        cantosFinal: segunda.get(l.id)?.cantos ?? null,
        situacao: l.situacao,
      }
    })

  return { final, linhas }
}
