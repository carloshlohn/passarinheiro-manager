import { criarSorteio } from '@passarinheiro/motor'
import { abs } from './aves.ts'
import { reais, type Estado } from './estado.ts'

/* A Renata cuida das contas da casa com o jogador. Ela não é contra passarinho: é contra susto no fim do mês.
   Contar a verdade custa confiança na hora. Mentir custa menos hoje e muito mais no dia em que ela descobre. */

export type Resposta = 'verdade' | 'metade' | 'presente'
export interface Pergunta {
  ave: string
  preco: number
  /** Dinheiro que havia antes da compra: é o que diz se foi exagero. */
  tinha: number
  /** Veio de uma troca com volta em dinheiro. */
  rolo?: true
}
export interface Segredo extends Pergunta {
  dito: number
  desde: number
}
export interface Casa {
  /** De 0 a 100. */
  confianca: number
  separado: boolean
  /** Semana absoluta da separação. */
  separouEm: number
  separacoes: number
  /** Semana absoluta do último ultimato; zero quando não há. */
  ultimato: number
  perguntas: Pergunta[]
  segredos: Segredo[]
  descobertas: number
  jantouEm: number
  /** Fins de semana dedicados a reconquistar. */
  tentativas: number
}
export const semCasa = () => ({
  casa: {
    confianca: 70, separado: false, separouEm: 0, separacoes: 0, ultimato: 0, perguntas: [], segredos: [], descobertas: 0, jantouEm: 0, tentativas: 0,
  } as Casa,
})

export const SALARIO_DELA = 100
export const CONFIANCA_ALTA = 80
export const ECONOMIA_DELA = 40
export const JANTAR = { preco: 150, ganho: 4, espera: 4 }
export const PRAZO_DO_ULTIMATO = 2
export const PARTILHA_MAXIMA = 20000
/** Semanas em que um segredo ainda pode aparecer. */
const VIDA_DO_SEGREDO = 24
const CHANCE = { metade: 0.025, presente: 0.05 }
const TEMPO_LONGE = 24
export const PARA_VOLTAR = 6

const comCasa = (e: Estado, f: (c: Casa) => Partial<Casa>): Estado => ({ ...e, casa: { ...e.casa, ...f(e.casa) } })
const somar = (e: Estado, n: number) => comCasa(e, (c) => ({ confianca: Math.min(100, Math.max(0, c.confianca + n)) }))

/** Quanto um gasto pesa na confiança: conta o preço e, mais ainda, o pedaço do dinheiro da casa que ele levou. */
export const peso = (preco: number, tinha: number) =>
  preco <= 0 ? 0 : Math.round(3 + 13 * Math.min(1, preco / Math.max(1, tinha)) + Math.min(4, preco / 5000))
export const ditoEm = (p: Pergunta, r: Resposta) => (r === 'verdade' ? p.preco : r === 'metade' ? Math.round(p.preco / 20) * 10 : 0)

/** Toda ave paga com dinheiro da casa vira pergunta. */
export const anotarCompra = (e: Estado, ave: string, preco: number, tinha: number, rolo?: true): Estado =>
  e.casa.separado || preco <= 0 ? e : comCasa(e, (c) => ({ perguntas: [...c.perguntas, { ave, preco, tinha, ...(rolo && { rolo }) }] }))

/** Responde à pergunta mais antiga. */
export function responder(e: Estado, r: Resposta): Estado {
  const [p, ...perguntas] = e.casa.perguntas
  if (!p) return e
  const dito = ditoEm(p, r)
  const s = comCasa(somar(e, -peso(dito, p.tinha)), (c) => ({
    perguntas, segredos: r === 'verdade' ? c.segredos : [...c.segredos, { ...p, dito, desde: abs(e) }],
  }))
  return s
}
/** Confessar antes de ela descobrir dói bem menos. */
export const perdaAoConfessar = (s: Segredo) => (s.dito ? 3 : 5)
export const perdaAoDescobrir = (s: Segredo, descobertas: number) => (s.dito ? 10 : 16) + 2 * Math.min(3, descobertas)
export function confessar(e: Estado, i: number): Estado | string {
  const s = e.casa.segredos[i]
  if (!s) return 'Não tem nada para contar.'
  return comCasa(somar(e, -perdaAoConfessar(s)), (c) => ({ segredos: c.segredos.filter((x) => x !== s) }))
}
export function jantar(e: Estado): Estado | string {
  const falta = e.casa.jantouEm + JANTAR.espera - abs(e)
  if (e.casa.separado) return '[A Renata/O Rafael] não está atendendo.'
  if (e.casa.jantouEm && falta > 0) return `Vocês saíram há pouco. Espere mais ${falta === 1 ? '1 semana' : `${falta} semanas`}.`
  if (e.dinheiro < JANTAR.preco) return `Faltam ${reais(JANTAR.preco - e.dinheiro)}.`
  return { ...comCasa(somar(e, JANTAR.ganho), () => ({ jantouEm: abs(e) })), dinheiro: e.dinheiro - JANTAR.preco }
}
export const humor = (n: number) =>
  n >= CONFIANCA_ALTA ? 'Confia em você de olhos fechados' : n >= 60 ? 'Está [tranquila/tranquilo]' : n >= 40 ? 'Anda [desconfiada/desconfiado]' : n >= 20 ? 'Está [magoada/magoado]' : 'Está de malas prontas'

const COMO = [
  'achou o recibo no bolso da sua calça', 'encontrou a esposa do vendedor na feira', 'viu o extrato do banco', 'ouviu você contando vantagem no telefone',
  'recebeu uma ligação perguntando se a ave chegou bem', 'viu o preço anotado no seu caderno',
]
export type EventoDaCasa =
  | { tipo: 'renataChega' }
  | { tipo: 'descobriu'; segredo: Segredo; como: string; perda: number }
  | { tipo: 'calou'; ave: string }
  | { tipo: 'desconfiada' }
  | { tipo: 'ultimato' }
  | { tipo: 'separou'; partilha: number; definitivo: boolean }
  | { tipo: 'renataLiga' }
  | { tipo: 'renataVoltou' }

const com = (e: Estado, aviso: string): Estado => ({ ...e, avisos: [...e.avisos, aviso] })
export function andarCasa(antes: Estado): { estado: Estado; eventos: EventoDaCasa[] } {
  let e = antes
  const eventos: EventoDaCasa[] = []
  if (e.casa.separado) {
    const longe = abs(e) - e.casa.separouEm
    if (e.casa.separacoes > 1 || longe < TEMPO_LONGE) return { estado: e, eventos }
    if (!e.avisos.includes('renata-liga')) return { estado: com(e, 'renata-liga'), eventos: [{ tipo: 'renataLiga' }] }
    if (e.folga === 'familia') e = comCasa(e, (c) => ({ tentativas: c.tentativas + 1 }))
    if (e.casa.tentativas < PARA_VOLTAR) return { estado: e, eventos }
    return { estado: comCasa(e, () => ({ separado: false, confianca: 45, ultimato: 0, segredos: [], perguntas: [] })), eventos: [{ tipo: 'renataVoltou' }] }
  }
  if (!e.avisos.includes('renata')) {
    e = com(e, 'renata')
    eventos.push({ tipo: 'renataChega' })
  }
  // Pergunta sem resposta vale como verdade contada pela metade: ela foi olhar o extrato sozinha.
  for (const p of e.casa.perguntas) {
    e = somar(e, -peso(p.preco, p.tinha) - 2)
    eventos.push({ tipo: 'calou', ave: p.ave })
  }
  e = comCasa(e, () => ({ perguntas: [] }))

  const semana = abs(e) - 1
  const podio = e.resultados.some((r) => r.ano * 48 + r.semana === semana && r.posicao !== null && r.posicao <= 3)
  const calma = e.casa.confianca < 70 ? 0.3 : 0
  e = somar(e, (e.dinheiro < 0 ? -3 : calma) + (e.folga === 'familia' ? 3 : 0) + (podio ? 1 : 0))

  // No máximo uma descoberta por semana.
  const s = criarSorteio(e.semente, 'casa', abs(e))
  const achado = e.casa.segredos.find((x) => s.uniforme() < (x.dito ? CHANCE.metade : CHANCE.presente))
  if (achado) {
    const perda = perdaAoDescobrir(achado, e.casa.descobertas)
    e = comCasa(somar(e, -perda), (c) => ({ segredos: c.segredos.filter((x) => x !== achado), descobertas: c.descobertas + 1 }))
    eventos.push({ tipo: 'descobriu', segredo: achado, como: COMO[s.inteiro(COMO.length)]!, perda })
  }
  e = comCasa(e, (c) => ({ segredos: c.segredos.filter((x) => abs(e) - x.desde < VIDA_DO_SEGREDO) }))

  const { confianca, ultimato } = e.casa
  if (ultimato && confianca >= 35) e = comCasa(e, () => ({ ultimato: 0 }))
  else if (confianca <= 20 && !ultimato) {
    // Ninguém termina sem aviso: antes do fim, sempre vem a conversa séria.
    e = comCasa(e, (c) => ({ ultimato: abs(e), confianca: Math.max(5, c.confianca) }))
    eventos.push({ tipo: 'ultimato' })
  } else if (confianca < 1 && abs(e) - ultimato >= PRAZO_DO_ULTIMATO) {
    const partilha = Math.min(PARTILHA_MAXIMA, Math.max(0, Math.round(e.dinheiro / 20) * 10))
    e = {
      ...comCasa(e, (c) => ({ separado: true, separouEm: abs(e), separacoes: c.separacoes + 1, segredos: [], ultimato: 0, tentativas: 0 })),
      dinheiro: e.dinheiro - partilha, folga: e.folga === 'familia' ? 'aves' : e.folga,
    }
    eventos.push({ tipo: 'separou', partilha, definitivo: e.casa.separacoes > 1 })
  } else if (confianca <= 40 && antes.casa.confianca > 40) eventos.push({ tipo: 'desconfiada' })
  return { estado: e, eventos }
}
