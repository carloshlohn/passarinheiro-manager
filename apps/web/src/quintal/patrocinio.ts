import type { Estado, Resultado } from './estado.ts'

export interface Contrato {
  marca: string
  semanal: number
  bonus: number
  /** Resultado que conta: até esta posição. */
  ate: number
  alvo: number
  feito: number
}
interface Marca {
  nome: string
  fama: number
  semanal: number
  segura: Pick<Contrato, 'ate' | 'alvo' | 'bonus'>
  ousada: Pick<Contrato, 'ate' | 'alvo' | 'bonus'>
}
export const MARCAS: readonly Marca[] = [
  { nome: 'Pet Shop da Sônia', fama: 4, semanal: 80, segura: { ate: 10, alvo: 3, bonus: 300 }, ousada: { ate: 3, alvo: 2, bonus: 900 } },
  { nome: 'Ração Canta Galo', fama: 20, semanal: 200, segura: { ate: 5, alvo: 4, bonus: 900 }, ousada: { ate: 1, alvo: 2, bonus: 2500 } },
  { nome: 'Rádio Sertão FM', fama: 40, semanal: 380, segura: { ate: 3, alvo: 4, bonus: 2000 }, ousada: { ate: 1, alvo: 3, bonus: 5500 } },
]
export const PRIMEIRA_PROPOSTA = 25
const ULTIMA_PROPOSTA = 38

/** A melhor marca que a fama atual atrai, se ainda houver tempo na temporada. */
export function proposta(e: Estado): Marca | null {
  if (e.patrocinio || e.recusouPatrocinio === e.ano || e.semana < PRIMEIRA_PROPOSTA || e.semana > ULTIMA_PROPOSTA) return null
  return MARCAS.filter((m) => e.reputacao >= m.fama).at(-1) ?? null
}
export const assinar = (e: Estado, marca: string, tipo: 'segura' | 'ousada'): Estado => {
  const m = MARCAS.find((x) => x.nome === marca)!
  return { ...e, patrocinio: { marca: m.nome, semanal: m.semanal, ...m[tipo], feito: 0 } }
}
export const recusar = (e: Estado): Estado => ({ ...e, recusouPatrocinio: e.ano })

export const textoDaMeta = (c: Pick<Contrato, 'ate' | 'alvo'>) =>
  c.ate === 1
    ? `${c.alvo} vitórias`
    : c.ate === 3 ? `${c.alvo} pódios` : `${c.alvo} vezes entre os ${c.ate} primeiros`

/** Conta o resultado para o contrato e paga o bônus na hora em que a meta é batida. */
export function contarParaContrato(e: Estado, r: Pick<Resultado, 'posicao'>): Estado {
  const c = e.patrocinio
  if (!c || r.posicao === null || r.posicao > c.ate || c.feito >= c.alvo) return e
  const feito = c.feito + 1
  const bateu = feito === c.alvo
  return {
    ...e,
    patrocinio: { ...c, feito },
    dinheiro: e.dinheiro + (bateu ? c.bonus : 0),
    patrociniosCumpridos: e.patrociniosCumpridos + (bateu ? 1 : 0),
  }
}
