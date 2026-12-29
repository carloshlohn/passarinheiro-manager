import {
  simularClassificatoria, simularFinal, type Concorrente, type Entrada, type ResultadoProva,
} from '@passarinheiro/motor'
import { narrar, type Fala } from '../narracao/narrar.ts'
import { gerarRoda } from '../rivais/aves-ficticias.ts'
import type { Ave } from './estado.ts'

export interface Prova {
  titulo: string
  minutos: number
  resultado: ResultadoProva
  falas: Fala[]
}

const CANTO = 60

export function montarTorneio(ave: Ave, criador: Concorrente['criador'], semente: string, meusNomes: readonly string[] = [ave.nome]) {
  if (!ave.atributos) throw new Error(`${ave.nome} não compete`)
  const eu: Concorrente = { id: ave.id, nome: ave.nome, criador, atributos: ave.atributos, estados: ave.estados, canto: CANTO }
  const rivais = gerarRoda({ quantidade: 39, media: 35, semente }).map((r) =>
    meusNomes.includes(r.nome) ? { ...r, nome: `${r.nome} Segundo` } : r,
  )
  const nestor = rivais[0]!
  const forte = (n: number) => Math.max(n, 44)
  const { fibra, ritmo, folego, regularidade, temperamento } = nestor.atributos
  rivais[0] = {
    ...nestor,
    nome: ave.especie === 'coleiro' ? 'Faraó' : 'Barão',
    criador: { nome: 'Nestor Bico de Ouro', distanciaKm: 12, idade: 47 },
    atributos: {
      fibra: forte(fibra), ritmo: forte(ritmo), folego: forte(folego),
      regularidade: forte(regularidade), temperamento: forte(temperamento),
    },
  }
  const entrada: Entrada = { especie: ave.especie, semente, inscritos: [eu, ...rivais] }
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
