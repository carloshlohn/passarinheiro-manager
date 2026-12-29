import {
  placarNoMinuto,
  simularClassificatoria,
  simularFinal,
  type Entrada,
  type Especie,
  type ResultadoProva,
} from '@passarinheiro/motor'
import { narrar, type Fala } from '../narracao/narrar.ts'
import { gerarRoda, minhaAve } from './aves-ficticias.ts'

export const MINHA = 'minha'

export const DIVISOES = {
  bairro: { nome: 'Torneio de Bairro', aves: 40, media: 35 },
  estadual: { nome: 'Estadual', aves: 80, media: 55 },
} as const
export type Divisao = keyof typeof DIVISOES

export interface Escolha {
  especie: Especie
  divisao: Divisao
  nivel: number
  semente: string
}

export interface Prova {
  titulo: string
  minutos: number
  resultado: ResultadoProva
  falas: Fala[]
}

export function prepararTorneio({ especie, divisao, nivel, semente }: Escolha) {
  const { aves, media } = DIVISOES[divisao]
  const entrada: Entrada = {
    especie,
    semente,
    inscritos: [minhaAve(nivel), ...gerarRoda({ quantidade: aves - 1, media, semente })],
  }
  const nomes = new Map(entrada.inscritos.map((a) => [a.id, a.nome]))
  const criadouros = new Map(entrada.inscritos.map((a) => [a.id, a.criador.nome]))
  const montar = (titulo: string, fase: string, resultado: ResultadoProva): Prova => ({
    titulo,
    minutos: resultado.desempenhos[0]?.porMinuto.length ?? 0,
    resultado,
    falas: narrar({ ...resultado, nomes, minhas: new Set([MINHA]), semente: `${semente}/${fase}` }),
  })

  const classificatoria = simularClassificatoria(entrada)
  const { final, linhas } = simularFinal(entrada, classificatoria, [])
  return {
    nomes,
    criadouros,
    linhas,
    classificatoria: montar('Classificatória', 'classificatoria', classificatoria.prova),
    final: montar('Final', 'final', final),
    ...avisoDaFaisca(classificatoria.prova, classificatoria.finalistas),
  }
}

function avisoDaFaisca(prova: ResultadoProva, finalistas: string[]) {
  const vagas = `${finalistas.length} aves vão para a final.`
  const i = finalistas.indexOf(MINHA)
  if (i >= 0) {
    const placar = placarNoMinuto(prova, Infinity)
    const eu = placar.find((l) => l.aveId === MINHA)!
    const empate = placar.filter((l) => l.posicao === eu.posicao).length > 1 ? ' no desempate' : ''
    return { passou: true, aviso: `Faísca passou em ${i + 1}º${empate}. ${vagas}` }
  }
  const saiu = prova.desempenhos.some((d) => d.aveId === MINHA && d.desclassificada)
  return { passou: false, aviso: `Faísca ${saiu ? 'foi desclassificada' : 'ficou fora'}. ${vagas}` }
}

export type Torneio = ReturnType<typeof prepararTorneio>
