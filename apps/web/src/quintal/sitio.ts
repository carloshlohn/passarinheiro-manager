import { criarSorteio } from '@passarinheiro/motor'
import { licenciado } from './negocio.ts'
import { reais, type Estado } from './estado.ts'

export const SITIO = { reputacao: 30, preco: 25000, semanal: 60, gaiolas: 12 }
export function faltaParaOSitio(e: Estado): string | null {
  if (!licenciado(e)) return 'Precisa da licença comercial.'
  if (e.reputacao < SITIO.reputacao) return `Precisa de reputação ${SITIO.reputacao}.`
  if (e.dinheiro < SITIO.preco) return `Faltam ${reais(SITIO.preco - e.dinheiro)}.`
  return null
}
export function comprarSitio(e: Estado): Estado | string {
  if (e.sitio) return 'O sítio já é seu.'
  return faltaParaOSitio(e) ?? { ...e, sitio: true, dinheiro: e.dinheiro - SITIO.preco }
}

export type EventoDoSitio = { tipo: 'podeSitio' } | { tipo: 'copa' }
export function andarSitio(e: Estado): { estado: Estado; eventos: EventoDoSitio[] } {
  if (!e.sitio && licenciado(e) && e.reputacao >= SITIO.reputacao && !e.avisos.includes('sitio')) {
    return { estado: { ...e, avisos: [...e.avisos, 'sitio'] }, eventos: [{ tipo: 'podeSitio' }] }
  }
  return { estado: e, eventos: podeCopa(e) && e.semana === COPA.de ? [{ tipo: 'copa' }] : [] }
}

/* ---------- Copa do Sítio ---------- */
export type Extra = 'som' | 'comida' | 'premio'
export const EXTRAS: Record<Extra, { nome: string; custo: number; faz: string }> = {
  som: { nome: 'Som e viola', custo: 800, faz: 'Atrai mais 50 pessoas.' },
  comida: { nome: 'Barraca de comida', custo: 1200, faz: 'Cada pessoa gasta R$ 12 a mais.' },
  premio: { nome: 'Prêmio gordo', custo: 3000, faz: 'Atrai mais 60 pessoas e rende mais 3 de reputação.' },
}
export const COPA = { de: 17, ate: 23, custo: 2000, entrada: 22 }
export const podeCopa = (e: Estado) => e.sitio && e.semana >= COPA.de && e.semana <= COPA.ate && e.copaEm !== e.ano
export const custoDaCopa = (extras: readonly Extra[]) => COPA.custo + extras.reduce((s, x) => s + EXTRAS[x].custo, 0)
export interface Balancete {
  publico: number
  choveu: boolean
  receita: number
  custo: number
  fama: number
}
export function fazerCopa(e: Estado, extras: readonly Extra[]): { estado: Estado; balancete: Balancete } | string {
  if (!podeCopa(e)) return 'A copa acontece uma vez por ano, em junho ou julho.'
  const custo = custoDaCopa(extras)
  if (e.dinheiro < custo) return `Faltam ${reais(custo - e.dinheiro)}.`
  const s = criarSorteio(e.semente, 'copa', e.ano, e.semana)
  const choveu = s.uniforme() < 0.2
  const cheia = 60 + 2.5 * e.reputacao + (extras.includes('som') ? 50 : 0) + (extras.includes('premio') ? 60 : 0)
  const publico = Math.round(cheia * (0.85 + 0.3 * s.uniforme()) * (choveu ? 0.55 : 1))
  const receita = publico * (COPA.entrada + (extras.includes('comida') ? 12 : 0))
  const fama = (choveu ? 1 : 3) + (extras.includes('premio') ? 3 : 0)
  return {
    estado: { ...e, copaEm: e.ano, copas: e.copas + 1, dinheiro: e.dinheiro - custo + receita, reputacao: Math.min(100, e.reputacao + fama) },
    balancete: { publico, choveu, receita, custo, fama },
  }
}
