import { aprenderCanto, criarSorteio } from '@passarinheiro/motor'
import { AVES, CRIADOUROS } from '../rivais/aves-ficticias.ts'
import { abs, ehAdulta, podeCompetir, type Ave, type Dialeto } from './aves.ts'
import { suspenso } from './clandestina.ts'
import { GANHO_CABINE, reais, type Estado } from './estado.ts'
import { DIVISOES, EU, ORDEM, type Divisao, type Titulo } from './liga.ts'

/* ---------- dialetos ---------- */
export const DIALETOS: Record<Dialeto, { nome: string; terra: string }> = {
  praia: { nome: 'Praia', terra: 'litoral de São Paulo' },
  paracambi: { nome: 'Paracambi', terra: 'Rio de Janeiro e Zona da Mata' },
  timbira: { nome: 'Timbira', terra: 'Maranhão' },
  vovoviu: { nome: 'Vovô viu', terra: 'Alagoas' },
}
export const TODOS_OS_DIALETOS = Object.keys(DIALETOS) as Dialeto[]
type Cantor = Pick<Ave, 'id' | 'dialeto' | 'aulas' | 'paiId'>
const maisOuvido = (aulas: NonNullable<Ave['aulas']>) =>
  (Object.entries(aulas) as [Dialeto, number][]).sort((a, b) => b[1] - a[1])[0]

/** O dialeto vem do que o filhote ouviu. Ave de fora já chega com o seu. */
export function dialetoDe(a: Cantor): Dialeto {
  return (a.aulas && maisOuvido(a.aulas)?.[0]) ?? a.dialeto ?? TODOS_OS_DIALETOS[criarSorteio(a.id, 'dialeto').inteiro(TODOS_OS_DIALETOS.length)]!
}
/** De 0 a 100: quanto do canto é de um dialeto só. */
export function pureza(a: Cantor): number {
  const maior = a.aulas && maisOuvido(a.aulas)
  if (maior) return Math.round((100 * maior[1]) / Object.values(a.aulas!).reduce((s, n) => s + n, 0))
  // Sem aula nenhuma, o filhote inventa. Ave de fora traz um canto de origem desconhecida.
  return a.paiId ? 45 : 60 + criarSorteio(a.id, 'pureza').inteiro(33)
}
const INTERFERENCIA = 0.12
/** Curiós adultos de outro dialeto, que o filhote ouve enquanto aprende. */
export const vozesDeFora = (aluno: Ave, dialeto: Dialeto, e: Estado) =>
  e.aves.filter((a) => a.id !== aluno.id && a.especie === 'curio' && a.sexo === 'macho' && ehAdulta(a, e) && dialetoDe(a) !== dialeto)
/** Uma semana de encarte do curió: canto e dialeto. A cabine abafa os outros cantos do quintal. */
export function aulaDeCurio(a: Ave, e: Estado, qualidade: number): Ave {
  const canto = aprenderCanto(a.canto, qualidade, GANHO_CABINE[e.obras.cabine.nivel])
  const mestre = e.aves.find((x) => x.id === a.professor)
  const licao = mestre ? dialetoDe(mestre) : a.professor === 'nenhum' ? undefined : (a.escola ?? 'praia')
  const aulas = { ...a.aulas }
  if (licao) aulas[licao] = (aulas[licao] ?? 0) + 1
  const vaza = INTERFERENCIA * (1 - e.obras.cabine.nivel / 3)
  const outros = e.aves.filter((x) => x.id !== a.id && x.id !== mestre?.id && x.especie === 'curio' && x.sexo === 'macho' && ehAdulta(x, e)).slice(0, 4)
  if (vaza) for (const x of outros) aulas[dialetoDe(x)] = (aulas[dialetoDe(x)] ?? 0) + vaza
  return { ...a, canto, ...(Object.keys(aulas).length && { aulas }) }
}

/* ---------- apresentação ---------- */
export type Quesito = 'voz' | 'andamento' | 'melodia' | 'colocacao' | 'apresentacao'
export const QUESITOS: Record<Quesito, string> = {
  voz: 'Voz', andamento: 'Andamento', melodia: 'Melodia', colocacao: 'Colocação das notas', apresentacao: 'Apresentação',
}
/** Descontos do regulamento da COBRAP para o Praia Grande Clássico, usados nos quatro dialetos. */
export const FALTAS = {
  omissao: { nome: 'Nota omitida', vale: 0.1 },
  estranha: { nome: 'Nota estranha', vale: 0.25 },
  pio: { nome: 'Pio no meio do canto', vale: 0.25 },
  retorno: { nome: 'Retorno de canto', vale: 0.5 },
  entrada: { nome: 'Canto sem entrada', vale: 0.5 },
} as const
export type Falta = keyof typeof FALTAS
export interface Cantada {
  /** Segundo em que começa, de 0 a 300. */
  segundo: number
  cantos: number
  faltas: Falta[]
}
export type Pendurar = 'esperar' | 'logo'
export type Expositor = 'escondido' | 'visivel'
export interface Escolhas {
  pendurar: Pendurar
  expositor: Expositor
}
interface Preparado {
  atributos: NonNullable<Ave['atributos']>
  estados: Ave['estados']
  canto: number
  pureza: number
}
export interface Boletim {
  cantadas: Cantada[]
  notas: Record<Quesito, number>
  descontos: number
  final: number
  /** Duas cantadas de 5 cantos, ou uma de 15. Quem não repete fica atrás de quem repete. */
  repetidor: boolean
}
export const DURACAO = 300
const entre = (n: number, de: number, ate: number) => Math.min(ate, Math.max(de, n))
const casas = (n: number) => Math.round(n * 100) / 100

export function apresentar(p: Preparado, semente: string, escolhas: Escolhas = { pendurar: 'esperar', expositor: 'escondido' }): Boletim {
  const s = criarSorteio(semente, 'apresentacao')
  const { atributos: a, canto } = p
  const fogo = Math.max(0, p.estados.fogo - (escolhas.pendurar === 'esperar' ? 8 : 0))
  const energia = p.estados.energia
  const noPonto = Math.max(0, 100 - Math.abs(fogo - 62) * 1.6)
  const nota = (x: number) => casas(entre(4.4 + x * 0.055 + s.normal(0, 0.25), 0, 10))
  const notas: Record<Quesito, number> = {
    voz: nota(0.5 * canto + 0.2 * a.folego + 0.3 * p.estados.forma),
    andamento: nota(0.7 * a.ritmo + 0.3 * noPonto),
    melodia: nota(0.6 * canto + 0.4 * p.pureza),
    colocacao: nota(0.6 * a.regularidade + 0.4 * canto),
    apresentacao: nota(0.7 * a.temperamento + 0.3 * energia + (escolhas.expositor === 'visivel' ? (a.temperamento >= 60 ? 9 : -14) : 0)),
  }
  const quantas = 3 + s.inteiro(3) + (fogo >= 50 ? 1 : 0)
  const cantadas = Array.from({ length: quantas }, (_, i): Cantada => {
    const folego = (a.folego / 9) * (0.55 + 0.45 * (energia / 100)) * (0.7 + 0.3 * (noPonto / 100))
    const faltas: Falta[] = []
    const some = (f: Falta, media: number) => { for (let n = s.poisson(media / quantas); n > 0; n--) faltas.push(f) }
    some('omissao', (100 - a.regularidade) / 28 + (i === 0 && escolhas.pendurar === 'logo' ? 1.5 * quantas * 0.5 : 0))
    some('estranha', (100 - p.pureza) / 22)
    some('pio', (100 - a.temperamento) / 90 + (fogo > 85 ? 1 : 0))
    some('retorno', (100 - a.ritmo) / 130)
    some('entrada', (100 - canto) / 150)
    return {
      segundo: Math.round(((i + 0.15 + 0.5 * s.uniforme()) * (DURACAO - 20)) / quantas),
      cantos: Math.max(1, Math.round(s.normal(folego, 1.6))), faltas,
    }
  })
  const descontos = casas(cantadas.flatMap((c) => c.faltas).reduce((t, f) => t + FALTAS[f].vale, 0))
  const media = Object.values(notas).reduce((t, n) => t + n, 0) / 5
  return {
    cantadas, notas, descontos, final: casas(entre(media - descontos, 0, 10)),
    repetidor: cantadas.filter((c) => c.cantos >= 5).length >= 2 || cantadas.some((c) => c.cantos >= 15),
  }
}

/* ---------- circuito ---------- */
export const ETAPAS_CLASSICAS = [29, 33, 39, 43, 47] as const
export const ehClassico = (semana: number) => (ETAPAS_CLASSICAS as readonly number[]).includes(semana)
const RIVAIS = 14
export const SOBEM = 3
export const PONTOS_CLASSICOS = [10, 8, 6, 5, 4, 3, 2, 1]
export const CIRCUITO: Record<Divisao, { nivel: number; inscricao: number; premios: number[] }> = {
  bairro: { nivel: 50, inscricao: 60, premios: [800, 400, 200] },
  estadual: { nivel: 64, inscricao: 180, premios: [2500, 1200, 600] },
  nacional: { nivel: 76, inscricao: 350, premios: [6000, 3000, 1500] },
}
export interface ResultadoClassico {
  ano: number
  semana: number
  dialeto: Dialeto
  divisao: Divisao
  aveId: string
  ave: string
  nota: number
  repetidor: boolean
  posicao: number
}
export interface LinhaClassica {
  id: string
  ave: string
  criador: string
  nota: number
  repetidor: boolean
  posicao: number
}

/** Os 14 adversários do ano em um dialeto e divisão. Saem do sorteio, sem ocupar o save. */
function rivaisClassicos(e: Estado, dialeto: Dialeto, divisao: Divisao) {
  const s = criarSorteio(e.semente, 'classico', e.ano, dialeto, divisao)
  const aves = s.embaralhar(AVES)
  const criadores = s.embaralhar(CRIADOUROS)
  const n = () => entre(s.normal(CIRCUITO[divisao].nivel, 8), 10, 98)
  return Array.from({ length: RIVAIS }, (_, i) => ({
    id: `classico-${i}`, ave: aves[i]!, criador: criadores[i]!, canto: entre(n() + 8, 20, 98), pureza: entre(n() + 14, 30, 100),
    atributos: { fibra: n(), ritmo: n(), folego: n(), regularidade: n(), temperamento: n() },
  }))
}
const ordenar = <T extends { nota: number; repetidor: boolean }>(linhas: T[]) =>
  linhas.sort((a, b) => Number(b.repetidor) - Number(a.repetidor) || b.nota - a.nota).map((l, i) => ({ ...l, posicao: i + 1 }))

/** Classificação de uma etapa. `eu` entra quando o jogador se apresentou. */
export function etapaClassica(e: Estado, dialeto: Dialeto, semana: number, eu?: { ave: string; nota: number; repetidor: boolean }): LinhaClassica[] {
  const divisao = e.classico[dialeto]
  return ordenar([
    ...(eu ? [{ id: EU, criador: e.clube.nome, ...eu }] : []),
    ...rivaisClassicos(e, dialeto, divisao).map((r) => {
      const s = criarSorteio(e.semente, 'dia', e.ano, semana, dialeto, r.id)
      const estados = { forma: entre(s.normal(74, 10), 30, 100), energia: entre(s.normal(85, 7), 40, 100), fogo: entre(s.normal(64, 9), 20, 100) }
      const b = apresentar({ ...r, estados }, `${e.semente}/${e.ano}/${semana}/${dialeto}/${r.id}`)
      return { id: r.id, ave: r.ave, criador: r.criador, nota: b.final, repetidor: b.repetidor }
    }),
  ])
}
const pontosDe = (posicao: number) => PONTOS_CLASSICOS[posicao - 1] ?? 0
export const meusClassicos = (e: Estado, dialeto: Dialeto) => e.classicos.filter((r) => r.ano === e.ano && r.dialeto === dialeto)

export interface PosicaoNoCircuito {
  id: string
  ave: string
  criador: string
  pontos: number
  posicao: number
}
/** Soma das etapas já realizadas no ano. */
export function rankingClassico(e: Estado, dialeto: Dialeto): PosicaoNoCircuito[] {
  const meus = meusClassicos(e, dialeto)
  const pontos: Record<string, number> = {}
  for (const semana of ETAPAS_CLASSICAS) {
    const meu = meus.find((r) => r.semana === semana)
    if (semana > e.semana || (semana === e.semana && !meu)) continue
    for (const l of etapaClassica(e, dialeto, semana, meu)) pontos[l.id] = (pontos[l.id] ?? 0) + pontosDe(l.posicao)
  }
  return [
    { id: EU, ave: meus.at(-1)?.ave ?? 'Sem ave inscrita', criador: e.clube.nome },
    ...rivaisClassicos(e, dialeto, e.classico[dialeto]).map(({ id, ave, criador }) => ({ id, ave, criador })),
  ]
    .map((l) => ({ ...l, pontos: pontos[l.id] ?? 0 }))
    .sort((a, b) => b.pontos - a.pontos || Number(b.id === EU && b.pontos > 0) - Number(a.id === EU && a.pontos > 0) || Number(a.id === EU) - Number(b.id === EU))
    .map((l, i) => ({ ...l, posicao: i + 1 }))
}

export const jaApresentou = (e: Estado, dialeto: Dialeto) => meusClassicos(e, dialeto).some((r) => r.semana === e.semana)
/** Curiós que podem se apresentar nesta semana, uma vaga por dialeto. */
export const podemApresentar = (e: Estado): Ave[] =>
  !ehClassico(e.semana) || suspenso(e) ? [] : e.aves.filter((a) => a.especie === 'curio' && podeCompetir(a, e) && !jaApresentou(e, dialetoDe(a)))
export const sementeDaApresentacao = (e: Estado, ave: Ave) => `${e.semente}/${abs(e)}/${ave.id}/classico`

export function fecharApresentacao(e: Estado, ave: Ave, b: Boletim): { estado: Estado; linhas: LinhaClassica[]; premio: number } | string {
  const dialeto = dialetoDe(ave)
  const divisao = e.classico[dialeto]
  const { inscricao, premios } = CIRCUITO[divisao]
  if (jaApresentou(e, dialeto)) return 'Você já se apresentou neste dialeto nesta semana.'
  if (e.dinheiro < inscricao) return `Faltam ${reais(inscricao - e.dinheiro)}.`
  const eu = { ave: ave.nome, nota: b.final, repetidor: b.repetidor }
  const linhas = etapaClassica(e, dialeto, e.semana, eu)
  const { posicao } = linhas.find((l) => l.id === EU)!
  const premio = premios[posicao - 1] ?? 0
  const fama = DIVISOES[divisao].fama
  return {
    linhas, premio,
    estado: {
      ...e,
      dinheiro: e.dinheiro - inscricao + premio,
      reputacao: Math.min(100, e.reputacao + (posicao === 1 ? 3 : posicao <= 3 ? 1 : 0) * fama),
      classicos: [...e.classicos, { ano: e.ano, semana: e.semana, dialeto, divisao, aveId: ave.id, posicao, ...eu }],
      aves: e.aves.map((a) => (a.id === ave.id ? { ...a, estudo: a.estudo + 1, estados: { ...a.estados, energia: Math.max(0, a.estados.energia - 14) } } : a)),
    },
  }
}

export type FimClassico = { dialeto: Dialeto; divisao: Divisao; posicao: number; destino: 'sobe' | 'desce' | 'fica'; campeao: boolean }
const PARA_TITULO = 3
/** Fecha o circuito do ano. Cada dialeto sobe e desce sozinho. */
export function fecharCircuito(e: Estado): { estado: Estado; fins: FimClassico[] } {
  const fins: FimClassico[] = []
  const classico = { ...e.classico }
  const titulos: Titulo[] = []
  for (const dialeto of TODOS_OS_DIALETOS) {
    const meus = meusClassicos(e, dialeto)
    const divisao = e.classico[dialeto]
    if (!meus.length) continue
    const tabela = rankingClassico({ ...e, semana: 49 }, dialeto)
    const { posicao, pontos } = tabela.find((l) => l.id === EU)!
    const i = ORDEM.indexOf(divisao)
    const nova = pontos > 0 && posicao <= SOBEM ? (ORDEM[i + 1] ?? divisao) : posicao > tabela.length - SOBEM ? (ORDEM[i - 1] ?? divisao) : divisao
    const campeao = posicao === 1 && meus.length >= PARA_TITULO
    classico[dialeto] = nova
    fins.push({ dialeto, divisao, posicao, destino: nova === divisao ? 'fica' : ORDEM.indexOf(nova) > i ? 'sobe' : 'desce', campeao })
    if (campeao) titulos.push({ ano: e.ano, especie: 'curio', divisao, tipo: 'classico', nome: `${meus.at(-1)!.ave}, canto ${DIALETOS[dialeto].nome}` })
  }
  return {
    fins,
    estado: {
      ...e, classico, titulos: [...e.titulos, ...titulos],
      reputacao: Math.min(100, e.reputacao + titulos.reduce((n, t) => n + 5 * DIVISOES[t.divisao].fama, 0)),
    },
  }
}

export type EventoClassico = { tipo: 'podeClassico'; ave: Ave } | { tipo: 'classicoFim'; fim: FimClassico }
/** Avisa uma vez, quando chega a primeira etapa com um curió pronto. */
export function andarClassico(e: Estado): { estado: Estado; eventos: EventoClassico[] } {
  const ave = e.avisos.includes('classico') ? undefined : podemApresentar(e)[0]
  return ave ? { estado: { ...e, avisos: [...e.avisos, 'classico'] }, eventos: [{ tipo: 'podeClassico', ave }] } : { estado: e, eventos: [] }
}
