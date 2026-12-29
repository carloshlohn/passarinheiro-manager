import { criarSorteio, parentesco } from '@passarinheiro/motor'
import { abs, deMolho, ehAdulta, noQuintal, pedigreeDe, type Ave } from './aves.ts'
import { criando } from './cruza.ts'
import { reais, tirarDoQuintal, type Estado, type Nivel } from './estado.ts'

/* Projeto de soltura do bicudo. O protocolo segue o Projeto Bicudo: casais sem parentesco, exame,
   30 dias de viveiro na vereda e portas abertas sem espantar, entre setembro e março.
   Os números de sobrevivência e de população são do jogo. */

export type Frente = 'vereda' | 'guarda' | 'escola'
export interface Casal {
  macho: string
  femea: string
  /** Semana absoluta em que entrou no viveiro da reserva. */
  entrada: number
  /** Chance de cada ave se firmar depois da soltura. */
  chance: number
  linhagens: string[]
}
export interface Reserva {
  frentes: Record<Frente, Nivel>
  viveiro: Casal[]
  /** Bicudos adultos vivendo livres. */
  povo: number
  soltos: number
  nascidos: number
  /** Famílias diferentes já soltas: sem variedade, nascem menos filhotes. */
  linhagens: string[]
  /** Contagem do fim de março de cada ano. */
  censo: { ano: number; povo: number }[]
  legado: boolean
}

export const RESERVA = { reputacao: 35, preco: 8000, semanal: 60 }
export const CUSTO_FRENTE = [0, 4000, 8000, 16000] as const
export const EXAME_DO_CASAL = 300
export const CASAIS_NO_VIVEIRO = 3
/** Trinta dias, arredondados para as semanas do jogo. */
export const ACLIMATACAO = 4
export const CABEM = [16, 32, 60, 100] as const
export const LEGADO = { povo: 60, linhagens: 10 }
export const FRENTES: Record<Frente, { nome: string; obras: string[]; faz: string }> = {
  vereda: { nome: 'Vereda', obras: ['Limpar o brejo', 'Plantar buritis e capim', 'Vereda inteira de pé'], faz: 'Dá comida, abrigo e lugar para ninho. Cabem mais aves, e mais filhotes vingam.' },
  guarda: { nome: 'Guarda da mata', obras: ['Um guarda-parque', 'Dupla com moto', 'Ronda dia e noite'], faz: 'Segura quem captura ave para vender.' },
  escola: { nome: 'Escolas da região', obras: ['Palestra nas escolas', 'Trilha com as crianças', 'Festa do Bicudo'], faz: 'Quem conhece protege: menos captura, e mais reputação para você.' },
}

const comReserva = (e: Estado, f: (r: Reserva) => Reserva): Estado => ({ ...e, reserva: f(e.reserva!) })
export const podeAbrirReserva = (e: Estado) => !e.reserva && e.sitio && e.reputacao >= RESERVA.reputacao
export function faltaParaAReserva(e: Estado): string | null {
  if (!e.sitio) return 'Precisa do sítio.'
  if (e.reputacao < RESERVA.reputacao) return `Precisa de reputação ${RESERVA.reputacao}.`
  return e.dinheiro < RESERVA.preco ? `Faltam ${reais(RESERVA.preco - e.dinheiro)}.` : null
}
export function abrirReserva(e: Estado): Estado | string {
  if (e.reserva) return 'A reserva já é parceira.'
  return faltaParaAReserva(e) ?? {
    ...e, dinheiro: e.dinheiro - RESERVA.preco,
    reserva: { frentes: { vereda: 0, guarda: 0, escola: 0 }, viveiro: [], povo: 0, soltos: 0, nascidos: 0, linhagens: [], censo: [], legado: false },
  }
}
export function melhorarFrente(e: Estado, qual: Frente): Estado | string {
  const nivel = e.reserva!.frentes[qual]
  if (nivel === 3) return 'Essa frente já está completa.'
  const custo = CUSTO_FRENTE[nivel + 1]!
  if (e.dinheiro < custo) return `Faltam ${reais(custo - e.dinheiro)}.`
  return {
    ...comReserva(e, (r) => ({ ...r, frentes: { ...r.frentes, [qual]: (nivel + 1) as Nivel } })),
    dinheiro: e.dinheiro - custo, reputacao: Math.min(100, e.reputacao + (qual === 'escola' ? 3 : 1)),
  }
}

/* ---------- casais ---------- */
export const candidatos = (e: Estado, sexo: Ave['sexo']) =>
  e.aves.filter((a) => a.especie === 'bicudo' && a.sexo === sexo && ehAdulta(a, e) && !a.semRegistro && !deMolho(a, e) && !criando(a, e))
/** Família de onde a ave vem: os pais, ou ela mesma quando chegou de fora. */
const familia = (a: Ave) => (a.paiId && a.maeId ? [a.paiId, a.maeId] : [a.id])
export const saoParentes = (m: Ave, f: Ave, e: Estado) => parentesco(m.id, f.id, pedigreeDe(e)) >= 0.06
export function chanceDeFirmar(m: Ave, f: Ave, e: Estado): number {
  const media = (g: (a: Ave) => number) => (g(m) + g(f)) / 2
  const n = 0.48 + 0.08 * e.reserva!.frentes.vereda + 0.1 * (media((a) => a.estados.energia) / 100) + (media((a) => a.potencial.folego) - 50) / 400
  return Math.min(0.9, Math.max(0.2, n))
}
export function enviarCasal(e: Estado, machoId: string, femeaId: string): Estado | string {
  const m = candidatos(e, 'macho').find((a) => a.id === machoId)
  const f = candidatos(e, 'femea').find((a) => a.id === femeaId)
  if (!e.reserva || !m || !f) return 'Esse casal não pode ir agora.'
  if (e.reserva.viveiro.length >= CASAIS_NO_VIVEIRO) return 'O viveiro da reserva está cheio.'
  if (saoParentes(m, f, e)) return `${m.nome} e ${f.nome} são parentes. A Iara pede casais de famílias diferentes.`
  if (noQuintal(e).length <= 2) return 'O quintal ficaria vazio.'
  if (e.dinheiro < EXAME_DO_CASAL) return `Faltam ${reais(EXAME_DO_CASAL - e.dinheiro)}.`
  const casal: Casal = { macho: m.nome, femea: f.nome, entrada: abs(e), chance: chanceDeFirmar(m, f, e), linhagens: [...familia(m), ...familia(f)] }
  const s = comReserva(tirarDoQuintal(tirarDoQuintal(e, m.id, 'solta'), f.id, 'solta'), (r) => ({ ...r, viveiro: [...r.viveiro, casal] }))
  return { ...s, dinheiro: s.dinheiro - EXAME_DO_CASAL }
}
export const epocaDeSoltura = (semana: number) => semana >= 29 || semana <= 8
export const pronto = (c: Casal, e: Estado) => abs(e) - c.entrada >= ACLIMATACAO
export const prontosParaSoltar = (e: Estado) => (epocaDeSoltura(e.semana) ? (e.reserva?.viveiro.filter((c) => pronto(c, e)) ?? []) : [])

export interface Soltura {
  casais: Casal[]
  firmaram: number
}
export function abrirPortas(e: Estado): { estado: Estado; soltura: Soltura } | string {
  const casais = prontosParaSoltar(e)
  if (!casais.length) return epocaDeSoltura(e.semana) ? 'Os casais ainda estão se acostumando.' : 'A soltura é de setembro a março, quando tem capim com semente.'
  const s = criarSorteio(e.semente, 'soltura', abs(e))
  const firmaram = casais.reduce((n, c) => n + Number(s.uniforme() < c.chance) + Number(s.uniforme() < c.chance), 0)
  return {
    soltura: { casais, firmaram },
    estado: {
      ...comReserva(e, (r) => ({
        ...r, viveiro: r.viveiro.filter((c) => !casais.includes(c)), povo: r.povo + firmaram, soltos: r.soltos + casais.length * 2,
        linhagens: [...new Set([...r.linhagens, ...casais.flatMap((c) => c.linhagens)])],
      })),
      reputacao: Math.min(100, e.reputacao + 2 * casais.length),
    },
  }
}

/* ---------- vida livre ---------- */
export const SEMANA_DOS_NINHOS = 41
export const SEMANA_DO_CENSO = 9
/** Filhotes que chegam a voar, por casal e por ano. */
export const filhotesPorCasal = (r: Reserva) => (0.42 + 0.2 * r.frentes.vereda) * Math.min(1, 0.6 + 0.04 * r.linhagens.length)
export const mortes = (r: Reserva) => 0.28 - 0.045 * r.frentes.vereda
export const capturas = (r: Reserva) => Math.max(0, 0.15 - 0.032 * r.frentes.guarda - 0.015 * r.frentes.escola)
export const legadoPronto = (r: Reserva) => r.povo >= LEGADO.povo && r.linhagens.length >= LEGADO.linhagens

export type EventoDaReserva =
  | { tipo: 'podeReserva' }
  | { tipo: 'prontos'; casais: number }
  | { tipo: 'nasceuLivre'; filhotes: number; primeiro: boolean }
  | { tipo: 'censo'; povo: number; perdas: number; capturados: number }
  | { tipo: 'legado' }

export function andarReserva(antes: Estado): { estado: Estado; eventos: EventoDaReserva[] } {
  let e = antes
  const eventos: EventoDaReserva[] = []
  if (!e.reserva) {
    if (!podeAbrirReserva(e) || e.avisos.includes('reserva')) return { estado: e, eventos }
    return { estado: { ...e, avisos: [...e.avisos, 'reserva'] }, eventos: [{ tipo: 'podeReserva' }] }
  }
  const s = criarSorteio(e.semente, 'reserva', abs(e))
  const sorteados = (n: number, chance: number) => Array.from({ length: n }, () => Number(s.uniforme() < chance)).reduce((a, b) => a + b, 0)
  const prontos = prontosParaSoltar(e)
  // avisa quando o casal completa o prazo, ou quando a época abre com casal à espera
  if (prontos.length && (e.semana === 29 || prontos.some((c) => abs(e) - c.entrada === ACLIMATACAO))) eventos.push({ tipo: 'prontos', casais: prontos.length })
  if (e.semana === SEMANA_DOS_NINHOS && e.reserva.povo > 1) {
    const casais = Math.floor(Math.min(e.reserva.povo, CABEM[e.reserva.frentes.vereda]) / 2)
    const filhotes = Array.from({ length: casais }, () => s.poisson(filhotesPorCasal(e.reserva!))).reduce((a, b) => a + b, 0)
    if (filhotes) {
      eventos.push({ tipo: 'nasceuLivre', filhotes, primeiro: !e.reserva.nascidos })
      e = comReserva(e, (r) => ({ ...r, povo: r.povo + filhotes, nascidos: r.nascidos + filhotes }))
    }
  }
  if (e.semana === SEMANA_DO_CENSO && e.reserva!.soltos) {
    const r = e.reserva!
    const capturados = sorteados(r.povo, capturas(r))
    const mortos = sorteados(r.povo - capturados, mortes(r))
    // quem não acha lugar na vereda vai embora
    const sobram = Math.max(0, r.povo - capturados - mortos - CABEM[r.frentes.vereda])
    const povo = r.povo - capturados - mortos - sobram
    e = comReserva(e, (x) => ({ ...x, povo, censo: [...x.censo, { ano: e.ano, povo }] }))
    e = { ...e, reputacao: Math.min(100, e.reputacao + Math.min(6, povo / 10) + r.frentes.escola) }
    eventos.push({ tipo: 'censo', povo, perdas: mortos + sobram, capturados })
  }
  if (!e.reserva!.legado && legadoPronto(e.reserva!)) {
    e = comReserva(e, (r) => ({ ...r, legado: true }))
    e = { ...e, reputacao: 100, titulos: [...e.titulos, { ano: e.ano, especie: 'bicudo', divisao: 'nacional', tipo: 'legado', nome: 'O bicudo voltou' }] }
    eventos.push({ tipo: 'legado' })
  }
  return { estado: e, eventos }
}
