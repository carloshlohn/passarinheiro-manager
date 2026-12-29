import {
  simularClassificatoria, simularFinal, type Concorrente, type Entrada, type ResultadoProva,
} from '@passarinheiro/motor'
import { narrar, type Fala } from '../narracao/narrar.ts'
import { abs, type Ave } from './aves.ts'
import type { Estado } from './estado.ts'
import { EU, rivaisDaEtapa, type Inscrita } from './liga.ts'

export interface Prova {
  titulo: string
  minutos: number
  /** Duração anunciada, quando a prova pode parar antes. */
  previsto?: number
  resultado: ResultadoProva
  falas: Fala[]
}

export function montarTorneio(ave: Ave, estado: Estado) {
  if (!ave.atributos) throw new Error(`${ave.nome} não compete`)
  const { especie } = ave
  const semente = `${estado.semente}/${abs(estado)}/${especie}`
  const eu: Concorrente = {
    id: ave.id, nome: ave.nome, criador: { nome: 'Criadouro do Avô', distanciaKm: 30, idade: 35 },
    atributos: ave.atributos, estados: ave.estados, canto: ave.canto,
  }
  const inscritas: Inscrita[] = [{ concorrente: eu, dono: EU }, ...rivaisDaEtapa(estado, especie)]
  const entrada: Entrada = { especie, semente, inscritos: inscritas.map((i) => i.concorrente) }
  const nomes = new Map(entrada.inscritos.map((a) => [a.id, a.nome]))
  const criadouros = new Map(entrada.inscritos.map((a) => [a.id, a.criador.nome]))
  const montar = (titulo: string, resultado: ResultadoProva): Prova => ({
    titulo,
    minutos: resultado.desempenhos[0]?.porMinuto.length ?? 0,
    resultado,
    falas: narrar({ ...resultado, nomes, minhas: new Set([ave.id]), semente: `${semente}/${titulo}` }),
  })
  const c = simularClassificatoria(entrada)
  return {
    inscritas,
    nomes,
    criadouros,
    classificatoria: montar('Classificatória', c.prova),
    lugarNaClassificatoria: c.finalistas.indexOf(ave.id) + 1 || null,
    vagas: c.finalistas.length,
    /** `poupar` retira a ave antes da final. */
    correrFinal(poupar: boolean) {
      const { final, linhas } = simularFinal(entrada, c, poupar ? [ave.id] : [])
      return { prova: montar('Final', final), linhas }
    },
  }
}
export type Torneio = ReturnType<typeof montarTorneio>
