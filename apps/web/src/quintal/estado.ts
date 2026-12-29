import { aprenderCanto, semanaDeMuda, treinarSemana, criarSorteio } from '@passarinheiro/motor'
import {
  CAMPOS, CANTO_PADRAO, abs, ehAdulta, emMuda, idade, iniciais, noNinho, noQuintal, type Ave, type Lembranca, type Oferta,
} from './aves.ts'
import { andarNinhadas, crescer, criando, ensina, qualidadeDoProfessor, type Evento, type Ninhada } from './cruza.ts'

export type Reforma = 'voadeira' | 'escuta' | 'cabine' | 'viveiro' | 'gaiolas'
/** `semanas` conta o que falta para a obra terminar. */
type Obra = { nivel: 0 | 1; semanas: number }

export interface Resultado {
  ano: number
  semana: number
  aveId: string
  ave: string
  posicao: number | null
  cantos: number
  pontos: number
}
export interface Estado {
  versao: 2
  semente: string
  ano: number
  /** Semana do ano, de 1 a 48. O ano começa em fevereiro. */
  semana: number
  dinheiro: number
  reputacao: number
  /** Reputação na virada do ano: define a qualidade do mural. */
  reputacaoDoAno: number
  aves: Ave[]
  arquivo: Lembranca[]
  ninhadas: Ninhada[]
  obras: Record<Reforma, Obra>
  /** CDs de encarte comprados, como "coleiro:campeao". */
  cds: string[]
  resultados: Resultado[]
  comprados: string[]
}

export const MESES = ['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro', 'Janeiro']
export const PRIMEIRA_ETAPA = 26
export const FIM_DA_MUDA = 12
export const CUSTO_OBRA = 1500
export const SEMANAS_OBRA = 2
export const GANHO_OBRA = 1.25
export const GANHO_CABINE = 1.3
export const INSCRICAO = 50
export const PREMIOS = [600, 350, 200, 120, 80]
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`
export const vagas = (e: Estado) => (e.obras.gaiolas.nivel ? 12 : 6)

const semObras = (): Record<Reforma, Obra> => ({
  voadeira: { nivel: 0, semanas: 0 },
  escuta: { nivel: 0, semanas: 0 },
  cabine: { nivel: 0, semanas: 0 },
  viveiro: { nivel: 0, semanas: 0 },
  gaiolas: { nivel: 0, semanas: 0 },
})

export const novaCarreira = (semente: string): Estado => ({
  versao: 2,
  semente,
  ano: 1,
  semana: 21,
  dinheiro: 2500,
  reputacao: 0,
  reputacaoDoAno: 0,
  aves: iniciais(48 + 21),
  arquivo: [],
  ninhadas: [],
  obras: semObras(),
  cds: [],
  resultados: [],
  comprados: [],
})

export const data = (semana: number) => `${MESES[Math.floor((semana - 1) / 4)]}, semana ${((semana - 1) % 4) + 1}`
export const ehEtapa = (semana: number) => semana >= PRIMEIRA_ETAPA && semana <= 48 && semana % 2 === 0
export const daTemporada = (e: Estado) => e.resultados.filter((r) => r.ano === e.ano)
export const jaCompetiu = (e: Estado) => daTemporada(e).some((r) => r.semana === e.semana)
export const numeroDaEtapa = (semana: number) => (semana - PRIMEIRA_ETAPA) / 2 + 1
export function proximaEtapa(e: Estado): string {
  if (ehEtapa(e.semana) && !jaCompetiu(e)) return 'É nesta semana!'
  for (let s = e.semana + 1; s <= 48; s++) if (ehEtapa(s)) return s - e.semana === 1 ? 'Semana que vem' : `Em ${s - e.semana} semanas`
  return 'Só na próxima temporada'
}

const trato = (a: Ave) => (a.especie === 'trinca' ? 8 : 5)
export function contasDaSemana(e: Estado) {
  const aves = noQuintal(e)
  const obras = Object.values(e.obras).reduce((s, o) => s + o.nivel, 0)
  const linhas: [string, number][] = [
    ['Emprego', 400],
    ['Casa e criadouro', -150 - 20 * obras],
    [`Trato de ${aves.length} aves`, -aves.reduce((s, a) => s + trato(a), 0)],
  ]
  return { linhas, sobra: linhas.reduce((s, [, v]) => s + v, 0) }
}

/** Motivo que impede a semana de passar, se houver. */
export function impedimento(e: Estado): string | null {
  const chegando = noQuintal({ ...e, semana: e.semana + 1 }).length
  const cabem = vagas(e)
  // Com a ampliação em obra, as aves se apertam até ela acabar.
  if (chegando <= cabem || e.obras.gaiolas.semanas) return null
  return `Tem filhote saindo do ninho e só cabem ${cabem} aves. Doa uma delas ou amplia as gaiolas lá na casa.`
}

const andarObra = (o: Obra): Obra => (o.semanas ? { nivel: o.semanas === 1 ? 1 : o.nivel, semanas: o.semanas - 1 } : o)

function semanaDaAve(a: Ave, e: Estado): Ave {
  if (!ehAdulta(a, e)) {
    const semanas = idade(a, e)
    if (semanas < 4 || semanas > 32) return a
    return { ...a, canto: aprenderCanto(a.canto, qualidadeDoProfessor(a, e), e.obras.cabine.nivel ? GANHO_CABINE : 1) }
  }
  if (emMuda(a, e)) return semanaDeMuda(a)
  if (noNinho(a, e)) return treinarSemana(a, ['descanso', 'descanso'])
  const instalacoes = {
    voadeira: e.obras.voadeira.nivel ? GANHO_OBRA : 1,
    escuta: e.obras.escuta.nivel ? GANHO_OBRA : 1,
  }
  // Sem aluno, o turno de professor vira descanso.
  const plano = a.plano.map((t) => (t === 'professor' && !ensina(a, e) ? 'descanso' : t)) as Ave['plano']
  const treinada = treinarSemana(a, plano, instalacoes)
  return a.sexo === 'macho' ? { ...treinada, estudo: a.estudo + 0.25 } : treinada
}

const APOSENTA = { coleiro: 10, trinca: 13 }
const AUGE = { coleiro: 6, trinca: 8 }

/** Primeiro de fevereiro: quem já deu o que tinha se aposenta, e as adultas entram na muda. */
function virarAno(e: Estado): { estado: Estado; eventos: Evento[] } {
  const anos = (a: Ave) => Math.floor(idade(a, e) / 48)
  const saem = e.aves.filter((a) => anos(a) >= APOSENTA[a.especie] && !criando(a, e))
  const aves = e.aves
    .filter((a) => !saem.includes(a))
    .map((a) => {
      if (!ehAdulta(a, e)) return a
      const muda = abs(e) + criarSorteio(e.semente, 'muda', e.ano, a.id).inteiro(5)
      if (anos(a) <= AUGE[a.especie]) return { ...a, muda }
      const potencial = { ...a.potencial }
      const atributos = a.atributos && { ...a.atributos }
      for (const c of CAMPOS) {
        potencial[c] *= 0.97
        if (atributos) atributos[c] = Math.min(atributos[c], potencial[c])
      }
      return { ...a, muda, potencial, ...(atributos && { atributos }) }
    })
  return {
    estado: {
      ...e,
      aves,
      reputacaoDoAno: Math.floor(e.reputacao),
      arquivo: [...e.arquivo, ...saem.map((a) => lembrar(a, 'aposentada'))],
    },
    eventos: [{ tipo: 'ano' }, ...saem.map((a): Evento => ({ tipo: 'aposentou', nome: a.nome }))],
  }
}

export function avancarSemana(antes: Estado): { estado: Estado; eventos: Evento[] } {
  const virou = antes.semana >= 48
  let estado: Estado = {
    ...antes,
    aves: antes.aves.map((a) => semanaDaAve(a, antes)),
    obras: Object.fromEntries(Object.entries(antes.obras).map(([k, o]) => [k, andarObra(o)])) as Estado['obras'],
    dinheiro: antes.dinheiro + contasDaSemana(antes).sobra,
    reputacao: Math.max(0, antes.reputacao - 0.25),
    ano: virou ? antes.ano + 1 : antes.ano,
    semana: virou ? 1 : antes.semana + 1,
  }
  const eventos: Evento[] = []
  for (const passo of [...(virou ? [virarAno] : []), andarNinhadas, crescer]) {
    const r = passo(estado)
    estado = r.estado
    eventos.push(...r.eventos)
  }
  return { estado, eventos }
}

export const mudarAve = (e: Estado, id: string, f: (a: Ave) => Ave): Estado => ({
  ...e,
  aves: e.aves.map((a) => (a.id === id ? f(a) : a)),
})

const pagar = (e: Estado, valor: number): Estado | string =>
  e.dinheiro < valor ? `Faltam ${reais(valor - e.dinheiro)}.` : { ...e, dinheiro: e.dinheiro - valor }

export function comprar(e: Estado, o: Oferta): Estado | string {
  if (noQuintal(e).length >= vagas(e)) return 'Não cabe mais gaiola na varanda.'
  const pago = pagar(e, o.preco)
  return typeof pago === 'string' ? pago : { ...pago, aves: [...e.aves, o.ave], comprados: [...e.comprados, o.ave.id] }
}

export function comecarObra(e: Estado, qual: Reforma): Estado | string {
  const o = e.obras[qual]
  if (o.nivel || o.semanas) return 'Essa obra já foi feita.'
  const pago = pagar(e, CUSTO_OBRA)
  return typeof pago === 'string' ? pago : { ...pago, obras: { ...e.obras, [qual]: { nivel: 0, semanas: SEMANAS_OBRA } } }
}

export const PRECO_DO_CD = { cd: 80, campeao: 400 }
export function comprarCd(e: Estado, ave: Ave, cd: keyof typeof PRECO_DO_CD): Estado | string {
  const item = `${ave.especie}:${cd}`
  const pago = e.cds.includes(item) ? e : pagar({ ...e, cds: [...e.cds, item] }, PRECO_DO_CD[cd])
  return typeof pago === 'string' ? pago : mudarAve(pago, ave.id, (a) => ({ ...a, professor: cd }))
}

export const CUSTO_EXAME = 60
export function pedirExame(e: Estado, id: string): Estado | string {
  const pago = pagar(e, CUSTO_EXAME)
  return typeof pago === 'string' ? pago : mudarAve(pago, id, (a) => ({ ...a, exame: true }))
}

const lembrar = (a: Ave, destino: Lembranca['destino']): Lembranca => ({
  id: a.id, nome: a.nome, especie: a.especie, sexo: a.sexo, pai: a.pai, mae: a.mae,
  paiId: a.paiId, maeId: a.maeId, consanguinidade: a.consanguinidade, destino,
})
export function doar(e: Estado, id: string): Estado | string {
  const a = e.aves.find((x) => x.id === id)
  if (!a) return 'Essa ave já saiu do quintal.'
  if (criando(a, e)) return `${a.nome} está com ninhada em andamento.`
  if (noQuintal(e).length <= 1) return 'É a sua última ave.'
  return { ...e, aves: e.aves.filter((x) => x.id !== id), arquivo: [...e.arquivo, lembrar(a, 'doada')] }
}

export interface FimDeTorneio {
  posicao: number | null
  pontos: number
  cantos: number
  minutosFrios: number
  foiFinal: boolean
}
export function fecharTorneio(e: Estado, id: string, f: FimDeTorneio): Estado {
  const p = f.posicao
  const rep = p === 1 ? 4 : p && p <= 3 ? 2 : p && p <= 10 ? 1 : 0
  const nome = e.aves.find((a) => a.id === id)?.nome ?? ''
  const limitar = (n: number) => Math.min(100, Math.max(0, n))
  return mudarAve(
    {
      ...e,
      dinheiro: e.dinheiro - INSCRICAO + (p ? (PREMIOS[p - 1] ?? 0) : 0),
      reputacao: Math.min(100, e.reputacao + rep),
      resultados: [
        ...e.resultados,
        { ano: e.ano, semana: e.semana, aveId: id, ave: nome, posicao: p, cantos: f.cantos, pontos: f.pontos },
      ],
    },
    id,
    (a) => ({
      ...a,
      estudo: a.estudo + 1,
      estados: {
        ...a.estados,
        energia: limitar(a.estados.energia - (f.foiFinal ? 22 : 15)),
        fogo: limitar(a.estados.fogo + (p && p <= 10 ? 6 : 0) - (f.minutosFrios >= 3 ? 6 : 0)),
      },
    }),
  )
}

const CHAVE = 'passarinheiro.carreira'
export function gravar(e: Estado): boolean {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e))
    return true
  } catch {
    return false
  }
}

/** Saves da primeira versão, de antes da cruza. */
interface EstadoV1 {
  versao: 1
  semente: string
  semana: number
  dinheiro: number
  reputacao: number
  aves: (Pick<Ave, 'id' | 'nome' | 'especie' | 'sexo' | 'pai' | 'mae' | 'nota' | 'atributos' | 'potencial' | 'estados' | 'plano'> & { anos: number })[]
  voadeira: Obra
  escuta: Obra
  resultados: Omit<Resultado, 'ano' | 'aveId'>[]
  comprados: string[]
}
function converter(v: EstadoV1): Estado {
  const { voadeira, escuta, aves, resultados, ...resto } = v
  const hoje = 48 + v.semana
  return {
    ...novaCarreira(v.semente),
    ...resto,
    versao: 2,
    obras: { ...semObras(), voadeira, escuta },
    aves: aves.map(({ anos, ...a }) => ({
      ...a, nasc: hoje - anos * 48 - 30, sexoConhecido: true, genes: a.potencial, consanguinidade: 0,
      canto: CANTO_PADRAO, professor: 'nenhum', estudo: 0,
    })),
    resultados: resultados.map((r) => ({ ...r, ano: 1, aveId: aves.find((a) => a.nome === r.ave)?.id ?? '' })),
  }
}

export function carregar(): Estado | null {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Estado | EstadoV1 | null
    if (!e || !Array.isArray(e.aves)) return null
    return e.versao === 1 ? converter(e) : e.versao === 2 ? e : null
  } catch {
    return null
  }
}
