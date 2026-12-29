import { BALANCEAMENTO } from './balanceamento.ts'
import type { Sorteio } from './sorteio.ts'
import type { Concorrente, Especie } from './tipos.ts'

const G = BALANCEAMENTO.genetica
type Atributos = Concorrente['atributos']

/** Pais de cada ave, por id. Quem não tem pais conhecidos é fundadora. */
export type Pedigree = ReadonlyMap<string, { pai?: string; mae?: string }>

/** Parentesco entre duas aves: é a consanguinidade que um filhote delas teria. */
export function parentesco(a: string, b: string, pedigree: Pedigree): number {
  const geracoes = new Map<string, number>()
  const geracao = (id: string): number => {
    const pronta = geracoes.get(id)
    if (pronta !== undefined) return pronta
    const { pai, mae } = pedigree.get(id) ?? {}
    const n = 1 + Math.max(pai ? geracao(pai) : -1, mae ? geracao(mae) : -1)
    geracoes.set(id, n)
    return n
  }
  const feitos = new Map<string, number>()
  const k = (x?: string, y?: string): number => {
    if (!x || !y) return 0
    // Abre sempre a mais nova: ela nunca é ancestral da outra.
    if (geracao(x) < geracao(y)) return k(y, x)
    const chave = JSON.stringify([x, y])
    let v = feitos.get(chave)
    if (v === undefined) {
      const { pai, mae } = pedigree.get(x) ?? {}
      v = x === y ? 0.5 * (1 + k(pai, mae)) : 0.5 * (k(pai, y) + k(mae, y))
      feitos.set(chave, v)
    }
    return v
  }
  return k(a, b)
}

export function consanguinidade(id: string, pedigree: Pedigree): number {
  const { pai, mae } = pedigree.get(id) ?? {}
  return pai && mae ? parentesco(pai, mae, pedigree) : 0
}

export interface Filhote {
  sexo: 'macho' | 'femea'
  genes: Atributos
  potencial: Atributos
  /** Valores que terá ao virar adulto. */
  atributos: Atributos
}

const CAMPOS = ['fibra', 'ritmo', 'folego', 'regularidade', 'temperamento'] as const
const limitar = (n: number) => Math.min(100, Math.max(1, n))

export function gerarFilhote(
  e: { genesPai: Atributos; genesMae: Atributos; fPai: number; fMae: number; f: number },
  sorteio: Sorteio,
): Filhote {
  const desvio = G.desvioDosFilhos * Math.sqrt(1 - (e.fPai + e.fMae) / 2)
  const [de, ate] = G.estreia
  const genes = {} as Atributos
  const potencial = {} as Atributos
  const atributos = {} as Atributos
  for (const c of CAMPOS) {
    genes[c] = limitar(sorteio.normal((e.genesPai[c] + e.genesMae[c]) / 2, desvio))
    potencial[c] = limitar(genes[c] + sorteio.normal(0, G.desvioDoPotencial) - G.perdaPorConsanguinidade * e.f)
    atributos[c] = potencial[c] * (de + (ate - de) * sorteio.uniforme())
  }
  return { sexo: sorteio.uniforme() < 0.5 ? 'macho' : 'femea', genes, potencial, atributos }
}

export const sortearOvos = (especie: Especie, sorteio: Sorteio): 2 | 3 =>
  sorteio.uniforme() < G.chanceDeDoisOvos[especie] ? 2 : 3

export const chanceDeVingar = (f: number, nivelDoViveiro: number): number =>
  G.vingar.base + G.vingar.porNivelDoViveiro * nivelDoViveiro - G.vingar.consanguinidade * f

/** Uma semana de encarte. `cabine` multiplica o aprendizado. */
export const aprenderCanto = (canto: number, professor: number, cabine = 1): number =>
  canto + BALANCEAMENTO.encarte.passo * cabine * (professor - canto)
