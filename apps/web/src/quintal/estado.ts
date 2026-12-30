import {
  aprenderCanto, criarSorteio, semanaDeMuda, treinarSemana, type Especie, type LinhaApuracao,
} from '@passarinheiro/motor'
import {
  CAMPOS, CANTO_PADRAO, abs, deMolho, ehAdulta, emMuda, faixa, idade, iniciais, noNinho, noQuintal, podeCompetir, type Atributos, type Ave, type Dialeto, type Lembranca, type Oferta,
} from './aves.ts'
import { anotarTreino, diferenca } from './evolucao.ts'
import { andarNinhadas, crescer, criando, ensina, qualidadeDoProfessor, type Evento, type Ninhada } from './cruza.ts'
import {
  DIVISOES, EU, completarLiga, custoDaEtapa, especiesAbertas, etapaSemMim, fecharLiga, novaLiga, registrarEtapa, tabelaVazia,
  type Divisao, type Inscrita, type Rival, type Tabela, type Titulo,
} from './liga.ts'
import { andarClandestina, suspenso, type Convite } from './clandestina.ts'
import { RACOES, andarSaude, type Preparo, type Racao } from './saude.ts'
import { EQUIPE, LICENCA, andarNegocio, licenciado, type Anuncio, type Papel } from './negocio.ts'
import { andarEncomendas, bancadaVazia, passarFolga, type Bancada, type Encomenda, type Folga } from './oficina.ts'
import { andarClassico, aulaDeCurio, fecharCircuito, type ResultadoClassico } from './classico.ts'
import { RESERVA, andarReserva, type Reserva } from './reserva.ts'
import { CONFIANCA_ALTA, ECONOMIA_DELA, SALARIO_DELA, andarCasa, anotarCompra, semCasa, type Casa } from './casa.ts'
import { criadorPadrao, lerCriador, type Criador } from './criador.ts'
import { andarLendas, porLendas, semLendas, type EstadoDasLendas } from './lendas.ts'
import { andarEspecies } from './especies.ts'
import { andarClube, clubePadrao, pagarDesafio, type Clube } from './clube.ts'
import { SITIO, andarSitio } from './sitio.ts'
import { contarParaContrato, proposta, type Contrato } from './patrocinio.ts'

export type Reforma = 'voadeira' | 'escuta' | 'cabine' | 'viveiro' | 'gaiolas' | 'oficina' | 'enfermaria'
/** `semanas` conta o que falta para a obra terminar. */
type Obra = { nivel: Nivel; semanas: number }
export type Nivel = 0 | 1 | 2 | 3

export interface Resultado {
  ano: number
  semana: number
  especie: Especie
  divisao: Divisao
  aveId: string
  ave: string
  posicao: number | null
  cantos: number
  pontos: number
}
export interface Estado {
  versao: 14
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
  rivais: Rival[]
  /** Divisão do jogador em cada espécie. */
  divisao: Record<Especie, Divisao>
  tabela: Record<Especie, Tabela>
  /** Semana absoluta da última etapa já realizada, por espécie. */
  disputadas: Record<Especie, number>
  titulos: Titulo[]
  metas: string[]
  patrocinio: Contrato | null
  recusouPatrocinio: number
  patrociniosCumpridos: number
  folga: Folga
  bancada: Bancada
  encomendas: Encomenda[]
  encomendasEntregues: number
  /** Semanas que faltam para a licença sair; zero quando já vale. */
  licenca: { semanas: number } | null
  anuncios: Anuncio[]
  vendasDoAno: number
  vendas: number
  arremates: number
  equipe: Papel[]
  /** Avisos que só aparecem uma vez na carreira. */
  avisos: string[]
  /** Semanas seguidas com saldo negativo. */
  noVermelho: number
  /** Convite da roda clandestina, válido só nesta semana. */
  convite: Convite | null
  suspeita: number
  /** Semana absoluta em que a suspensão termina. */
  suspensoAte: number
  autuadoEm: number
  clandestinas: number
  sitio: boolean
  /** Torneios dos Campeões já disputados, como "9:curio". */
  campeoes: string[]
  /** Ano da última Copa do Sítio. */
  copaEm: number
  copas: number
  racao: Racao
  /** Semana absoluta em que a prevenção do plantel acaba. */
  prevenidoAte: number
  curadas: number
  clube: Clube
  /** Copas Anilha de Ouro já disputadas, como "3:coleiro". */
  anilhas: string[]
  /** Desafios da semana cumpridos na carreira. */
  desafios: number
  /** Divisão no canto clássico, por dialeto. */
  classico: Record<Dialeto, Divisao>
  classicos: ResultadoClassico[]
  /** Projeto de soltura do bicudo, quando já começou. */
  reserva: Reserva | null
  casa: Casa
  lendas: EstadoDasLendas
  criador: Criador
}

export const MESES = ['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro', 'Janeiro']
export const PRIMEIRA_ETAPA = 26
export const FIM_DA_MUDA = 12
/** O bairro esquece devagar: cerca de 7 pontos por ano. */
export const PERDA_DE_REPUTACAO = 0.15
/** Preço para chegar a cada nível. */
export const CUSTO_OBRA = [0, 1500, 5000, 15000] as const
export const SEMANAS_OBRA = 2
export const GANHO_OBRA = [1, 1.25, 1.5, 1.75] as const
export const GANHO_CABINE = [1, 1.3, 1.45, 1.6] as const
export const VAGAS = [6, 12, 20, 30] as const
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`
export const vagas = (e: Estado) => VAGAS[e.obras.gaiolas.nivel] + (e.sitio ? SITIO.gaiolas : 0)

const semObras = (): Record<Reforma, Obra> => ({
  voadeira: { nivel: 0, semanas: 0 },
  escuta: { nivel: 0, semanas: 0 },
  cabine: { nivel: 0, semanas: 0 },
  viveiro: { nivel: 0, semanas: 0 },
  gaiolas: { nivel: 0, semanas: 0 },
  oficina: { nivel: 0, semanas: 0 },
  enfermaria: { nivel: 0, semanas: 0 },
})

const semLiga = (semente: string) => ({
  rivais: porLendas(novaLiga(semente)),
  divisao: { coleiro: 'bairro', trinca: 'bairro', curio: 'bairro', bicudo: 'bairro', canario: 'bairro', azulao: 'bairro' } as Record<Especie, Divisao>,
  tabela: tabelaVazia(),
  disputadas: { coleiro: 0, trinca: 0, curio: 0, bicudo: 0, canario: 0, azulao: 0 },
  titulos: [],
  metas: [],
  patrocinio: null,
  recusouPatrocinio: 0,
  patrociniosCumpridos: 0,
})

const semOficina = () => ({
  folga: 'aves' as Folga,
  bancada: bancadaVazia(),
  encomendas: [] as Encomenda[],
  encomendasEntregues: 0,
})

const semNegocio = () => ({
  licenca: null as Estado['licenca'],
  anuncios: [] as Anuncio[],
  vendasDoAno: 0,
  vendas: 0,
  arremates: 0,
  equipe: [] as Papel[],
  avisos: [] as string[],
  noVermelho: 0,
})

const semClandestina = () => ({ convite: null as Convite | null, suspeita: 0, suspensoAte: 0, autuadoEm: 0, clandestinas: 0 })

const semSitio = () => ({ sitio: false, campeoes: [] as string[], copaEm: 0, copas: 0 })

const semSaude = () => ({ racao: 'simples' as Racao, prevenidoAte: 0, curadas: 0 })

const semClube = () => ({ clube: clubePadrao(), anilhas: [] as string[], desafios: 0 })

const semClassico = () => ({
  classico: { praia: 'bairro', paracambi: 'bairro', timbira: 'bairro', vovoviu: 'bairro' } as Record<Dialeto, Divisao>,
  classicos: [] as ResultadoClassico[],
})

const semReserva = () => ({ reserva: null as Reserva | null })

export const novaCarreira = (semente: string): Estado => ({
  ...semLiga(semente),
  ...semOficina(),
  ...semNegocio(),
  ...semClandestina(),
  ...semSitio(),
  ...semSaude(),
  ...semClube(),
  ...semClassico(),
  ...semReserva(),
  ...semCasa(),
  ...semLendas(),
  criador: criadorPadrao(),
  versao: 14,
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
export const jaCompetiu = (e: Estado, especie: Especie) => e.disputadas[especie] === abs(e)
/** Aves que ainda podem ir à roda nesta semana. */
export const podemIr = (e: Estado) =>
  ehEtapa(e.semana) && !suspenso(e) ? e.aves.filter((a) => podeCompetir(a, e) && !jaCompetiu(e, a.especie)) : []
export const numeroDaEtapa = (semana: number) => (semana - PRIMEIRA_ETAPA) / 2 + 1
export function proximaEtapa(e: Estado): string {
  if (suspenso(e)) return `Suspenso por ${e.suspensoAte - abs(e)} semanas`
  if (podemIr(e).length) return 'É nesta semana!'
  for (let s = e.semana + 1; s <= 48; s++) if (ehEtapa(s)) return s - e.semana === 1 ? 'Semana que vem' : `Em ${s - e.semana} semanas`
  return 'Só na próxima temporada'
}

const TRATO: Record<Especie, number> = { coleiro: 5, trinca: 8, curio: 10, bicudo: 14, canario: 5, azulao: 9 }
const trato = (a: Ave) => TRATO[a.especie]
export function contasDaSemana(e: Estado) {
  const aves = noQuintal(e)
  const obras = Object.values(e.obras).reduce((s, o) => s + o.nivel, 0)
  const linhas: [string, number][] = [
    ['Seu emprego', 400 - SALARIO_DELA],
    ...(e.casa.separado ? [] : [['Salário [da Renata/do Rafael]', SALARIO_DELA] as [string, number]]),
    ...(!e.casa.separado && e.casa.confianca >= CONFIANCA_ALTA ? [['Economia [da Renata/do Rafael] nas contas', ECONOMIA_DELA] as [string, number]] : []),
    ['Casa e criadouro', -150 - 20 * obras],
    [`Trato de ${aves.length} aves`, -aves.reduce((s, a) => s + trato(a) + RACOES[e.racao].custo, 0)],
    ...(e.patrocinio ? [[e.patrocinio.marca, e.patrocinio.semanal] as [string, number]] : []),
    ...(e.sitio ? [['Sítio', -SITIO.semanal] as [string, number]] : []),
    ...(e.reserva ? [['Reserva do bicudo', -RESERVA.semanal] as [string, number]] : []),
    ...(licenciado(e) ? [['Licença comercial', -LICENCA.semanal] as [string, number]] : []),
    ...e.equipe.map((p): [string, number] => [`${EQUIPE[p].nome}, ${EQUIPE[p].oficio.toLowerCase()}`, -EQUIPE[p].salario]),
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

const andarObra = (o: Obra): Obra => (o.semanas ? { nivel: (o.semanas === 1 ? o.nivel + 1 : o.nivel) as Nivel, semanas: o.semanas - 1 } : o)

function semanaDaAve(a: Ave, e: Estado): Ave {
  if (!ehAdulta(a, e)) {
    const semanas = idade(a, e)
    if (semanas < 4 || semanas > 32) return a
    if (a.especie === 'curio') return aulaDeCurio(a, e, qualidadeDoProfessor(a, e))
    return { ...a, canto: aprenderCanto(a.canto, qualidadeDoProfessor(a, e), GANHO_CABINE[e.obras.cabine.nivel]) }
  }
  const comida = RACOES[e.racao].energia
  if (comida) a = { ...a, estados: { ...a.estados, energia: Math.min(100, a.estados.energia + comida) } }
  if (deMolho(a, e)) {
    const parada = treinarSemana(a, ['descanso', 'descanso'])
    // Sem tratamento, a doença derruba a ave.
    return a.doenca && !a.doenca.alta ? { ...parada, estados: { ...parada.estados, forma: Math.max(0, a.estados.forma - 6), energia: Math.max(5, a.estados.energia - 12) } } : parada
  }
  if (emMuda(a, e)) return semanaDeMuda(a)
  if (noNinho(a, e)) return treinarSemana(a, ['descanso', 'descanso'])
  const treinada = treinar(a, e)
  return a.sexo === 'macho' ? { ...treinada, estudo: a.estudo + 0.25 } : treinada
}

/** Uma semana do plano, com as obras e o treinador. */
function treinar(a: Ave, e: Estado): Ave {
  const treinador = e.equipe.includes('treinador') ? 1.2 : 1
  const instalacoes = {
    voadeira: GANHO_OBRA[e.obras.voadeira.nivel] * treinador,
    escuta: GANHO_OBRA[e.obras.escuta.nivel] * treinador,
    passeio: treinador,
    parelha: treinador,
  }
  // Sem aluno, o turno de professor vira descanso.
  const plano = a.plano.map((t) => (t === 'professor' && !ensina(a, e) ? 'descanso' : t)) as Ave['plano']
  return treinarSemana(a, plano, instalacoes)
}

/** Ganho esperado do plano. Antes da primeira semana de treino, só se conhece a faixa do potencial, e vale o meio dela. */
export function previsao(a: Ave, e: Estado): Atributos {
  const potencial = a.evolucao ? a.potencial : Object.fromEntries(CAMPOS.map((c) => { const [de, ate] = faixa(a, c); return [c, (de + ate) / 2] })) as unknown as Atributos
  return diferenca(treinar({ ...a, potencial }, e).atributos!, a.atributos!)
}

const APOSENTA = { coleiro: 10, trinca: 13, curio: 14, bicudo: 15, canario: 11, azulao: 13 }
export const AUGE = { coleiro: 6, trinca: 8, curio: 8, bicudo: 9, canario: 6, azulao: 8 }

/** Primeiro de fevereiro: quem já deu o que tinha se aposenta, e as adultas entram na muda. */
function virarAno(antes: Estado): { estado: Estado; eventos: Evento[] } {
  // A liga ainda é a do ano que acabou.
  const liga = fecharLiga({ ...antes, ano: antes.ano - 1 })
  const circuito = fecharCircuito(liga.estado)
  const contrato = antes.patrocinio
  const falhou = !!contrato && contrato.feito < contrato.alvo
  const e: Estado = {
    ...circuito.estado,
    ano: antes.ano,
    vendasDoAno: 0,
    patrocinio: null,
    reputacao: Math.max(0, circuito.estado.reputacao - (falhou ? 3 : 0)),
  }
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
    eventos: [
      ...liga.fins.map((fim): Evento => ({ tipo: 'temporada', fim })),
      ...circuito.fins.map((fim): Evento => ({ tipo: 'classicoFim', fim })),
      ...(falhou ? [{ tipo: 'contratoFalhou', marca: contrato.marca } as const] : []),
      { tipo: 'ano' },
      ...saem.map((a): Evento => ({ tipo: 'aposentou', nome: a.nome })),
    ],
  }
}

export function avancarSemana(atual: Estado): { estado: Estado; eventos: Evento[] } {
  let antes = pagarDesafio(atual)
  if (ehEtapa(antes.semana)) {
    for (const s of especiesAbertas(antes)) if (!jaCompetiu(antes, s)) antes = etapaSemMim(antes, s)
  }
  const folga = passarFolga(antes)
  antes = folga.estado
  const virou = antes.semana >= 48
  let estado: Estado = {
    ...antes,
    aves: antes.aves.map((a) => anotarTreino(a, semanaDaAve(a, antes), antes)),
    obras: Object.fromEntries(Object.entries(antes.obras).map(([k, o]) => [k, andarObra(o)])) as Estado['obras'],
    dinheiro: antes.dinheiro + contasDaSemana(antes).sobra,
    reputacao: Math.max(0, antes.reputacao - PERDA_DE_REPUTACAO),
    ano: virou ? antes.ano + 1 : antes.ano,
    semana: virou ? 1 : antes.semana + 1,
  }
  const eventos: Evento[] = [...folga.eventos]
  for (const passo of [...(virou ? [virarAno] : []), andarNinhadas, crescer, andarNegocio, andarEncomendas, andarClandestina, andarSitio, andarSaude, andarClube, andarClassico, andarReserva, andarEspecies, andarCasa, andarLendas]) {
    const r = passo(estado)
    estado = r.estado
    eventos.push(...r.eventos)
  }
  const marca = proposta(estado)
  if (marca) eventos.push({ tipo: 'proposta', marca: marca.nome })
  return { estado, eventos }
}

export const mudarAve = (e: Estado, id: string, f: (a: Ave) => Ave): Estado => ({
  ...e,
  aves: e.aves.map((a) => (a.id === id ? f(a) : a)),
})

export const TAMANHO_DO_NOME_DA_AVE = 16
/** Troca o nome da ave em tudo o que fala dela: árvore, tabela e histórico. */
export function renomear(e: Estado, id: string, novo: string): Estado | string {
  const nome = novo.trim().replace(/\s+/g, ' ').slice(0, TAMANHO_DO_NOME_DA_AVE)
  const ave = e.aves.find((a) => a.id === id)
  if (!ave) return 'Essa ave já saiu do quintal.'
  if (!nome) return 'Escolha um nome.'
  if (e.aves.some((a) => a.id !== id && a.nome.toLowerCase() === nome.toLowerCase())) return `Já tem ${nome} no quintal. Escolha outro nome.`
  const familia = <T extends Lembranca | Ave>(a: T): T => ({
    ...a, ...(a.id === id && { nome }), ...(a.paiId === id && { pai: nome }), ...(a.maeId === id && { mae: nome }),
  })
  const tabela = e.tabela[ave.especie]
  const linha = tabela.aves[id]
  return {
    ...e,
    aves: e.aves.map(familia),
    arquivo: e.arquivo.map(familia),
    resultados: e.resultados.map((r) => (r.aveId === id ? { ...r, ave: nome } : r)),
    classicos: e.classicos.map((r) => (r.aveId === id ? { ...r, ave: nome } : r)),
    tabela: linha ? { ...e.tabela, [ave.especie]: { ...tabela, aves: { ...tabela.aves, [id]: { ...linha, nome } } } } : e.tabela,
  }
}

const pagar = (e: Estado, valor: number): Estado | string =>
  e.dinheiro < valor ? `Faltam ${reais(valor - e.dinheiro)}.` : { ...e, dinheiro: e.dinheiro - valor }

export function comprar(e: Estado, o: Oferta): Estado | string {
  if (noQuintal(e).length >= vagas(e)) return 'Não cabe mais gaiola na varanda.'
  const pago = pagar(e, o.preco)
  return typeof pago === 'string' ? pago : anotarCompra({ ...pago, aves: [...e.aves, { ...o.ave, chegou: abs(e) }], comprados: [...e.comprados, o.ave.id] }, o.ave.nome, o.preco, e.dinheiro)
}

export function comecarObra(e: Estado, qual: Reforma): Estado | string {
  const o = e.obras[qual]
  if (o.semanas) return 'Essa obra já está em andamento.'
  if (o.nivel === 3) return 'Não tem mais o que melhorar aqui.'
  const pago = pagar(e, CUSTO_OBRA[o.nivel + 1]!)
  return typeof pago === 'string' ? pago : { ...pago, obras: { ...e.obras, [qual]: { nivel: o.nivel, semanas: SEMANAS_OBRA } } }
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

export const lembrar = (a: Ave, destino: Lembranca['destino']): Lembranca => ({
  id: a.id, nome: a.nome, especie: a.especie, sexo: a.sexo, pai: a.pai, mae: a.mae,
  paiId: a.paiId, maeId: a.maeId, consanguinidade: a.consanguinidade, destino,
})
export function doar(e: Estado, id: string): Estado | string {
  const a = e.aves.find((x) => x.id === id)
  if (!a) return 'Essa ave já saiu do quintal.'
  if (criando(a, e)) return `${a.nome} está com ninhada em andamento.`
  if (noQuintal(e).length <= 1) return 'É a sua última ave.'
  return tirarDoQuintal(e, id, 'doada')
}
export const tirarDoQuintal = (e: Estado, id: string, destino: 'doada' | 'vendida' | 'solta' | 'trocada'): Estado => ({
  ...e,
  aves: e.aves.filter((x) => x.id !== id),
  anuncios: e.anuncios.filter((x) => x.aveId !== id),
  arquivo: [...e.arquivo, ...e.aves.filter((x) => x.id === id).map((a) => lembrar(a, destino))],
})

export interface FimDeTorneio {
  posicao: number | null
  pontos: number
  cantos: number
  minutosFrios: number
  foiFinal: boolean
  preparo?: Preparo
  linhas: readonly LinhaApuracao[]
  inscritas: readonly Inscrita[]
}
export function fecharTorneio(e: Estado, id: string, f: FimDeTorneio): Estado {
  const p = f.posicao
  const rep = p === 1 ? 4 : p && p <= 3 ? 2 : p && p <= 10 ? 1 : 0
  const ave = e.aves.find((a) => a.id === id)!
  const { especie, nome } = ave
  const divisao = e.divisao[especie]
  const { premios, fama } = DIVISOES[divisao]
  const registrado = contarParaContrato(registrarEtapa(e, especie, f.linhas, f.inscritas), f)
  const limitar = (n: number) => Math.min(100, Math.max(0, n))
  return mudarAve(
    {
      ...registrado,
      dinheiro: registrado.dinheiro - custoDaEtapa(divisao) + (p ? (premios[p - 1] ?? 0) : 0),
      reputacao: Math.min(100, e.reputacao + rep * fama),
      resultados: [
        ...e.resultados,
        { ano: e.ano, semana: e.semana, especie, divisao, aveId: id, ave: nome, posicao: p, cantos: f.cantos, pontos: f.pontos },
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
  resultados: Omit<Resultado, 'ano' | 'aveId' | 'especie' | 'divisao'>[]
  comprados: string[]
}
/** Décima terceira versão: ainda sem a pessoa que joga, e com cinco lendas. */
type EstadoV13 = Omit<Estado, 'versao' | 'criador'> & { versao: 13 }
const daV13 = (v: EstadoV13): Estado => ({ ...v, criador: criadorPadrao(), versao: 14, rivais: porLendas(v.rivais, ['carlos', 'murilo']) })

/** Décima segunda versão: ainda sem a Renata e sem as lendas. */
type EstadoV12 = Omit<EstadoV13, 'versao' | 'casa' | 'lendas'> & { versao: 12 }
const daV12 = (v: EstadoV12): Estado => daV13({ ...v, ...semCasa(), ...semLendas(), versao: 13, rivais: porLendas(v.rivais) })

/** Décima primeira versão: ainda sem canário e azulão. */
type EstadoV11 = Omit<EstadoV12, 'versao'> & { versao: 11 }
function daV11(v: EstadoV11): Estado {
  const novo = semLiga(v.semente)
  return daV12({
    ...v, versao: 12, rivais: completarLiga(v.semente, v.rivais),
    divisao: { ...novo.divisao, ...v.divisao }, tabela: { ...novo.tabela, ...v.tabela }, disputadas: { ...novo.disputadas, ...v.disputadas },
  })
}

/** Décima versão: ainda sem a reserva. */
type EstadoV10 = Omit<EstadoV11, 'versao' | keyof ReturnType<typeof semReserva>> & { versao: 10 }
const daV10 = (v: EstadoV10): Estado => daV11({ ...v, ...semReserva(), versao: 11 })

/** Nona versão: ainda sem canto clássico. */
type EstadoV9 = Omit<EstadoV10, 'versao' | keyof ReturnType<typeof semClassico>> & { versao: 9 }
const daV9 = (v: EstadoV9): Estado => daV10({ ...v, ...semClassico(), versao: 10 })

/** Oitava versão: ainda sem clube. */
type EstadoV8 = Omit<EstadoV9, 'versao' | keyof ReturnType<typeof semClube>> & { versao: 8 }
const daV8 = (v: EstadoV8): Estado => daV9({ ...v, ...semClube(), versao: 9 })

/** Sétima versão: ainda sem saúde. */
type EstadoV7 = Omit<EstadoV8, 'versao' | 'obras' | keyof ReturnType<typeof semSaude>> & { versao: 7; obras: Omit<Estado['obras'], 'enfermaria'> }
const daV7 = (v: EstadoV7): Estado => daV8({ ...v, ...semSaude(), versao: 8, obras: { ...semObras(), ...v.obras } })

/** Sexta versão: duas espécies, duas divisões e nenhum sítio. */
type EstadoV6 = Omit<EstadoV7, 'versao' | keyof ReturnType<typeof semSitio>> & { versao: 6 }
function daV6(v: EstadoV6): Estado {
  const novo = semLiga(v.semente)
  return daV7({
    ...v, ...semSitio(), versao: 7, rivais: completarLiga(v.semente, v.rivais),
    divisao: { ...novo.divisao, ...v.divisao }, tabela: { ...novo.tabela, ...v.tabela }, disputadas: { ...novo.disputadas, ...v.disputadas },
  })
}

/** Quinta versão: já tinha negócio, ainda sem roda clandestina. */
type EstadoV5 = Omit<EstadoV6, 'versao' | keyof ReturnType<typeof semClandestina>> & { versao: 5 }
const daV5 = (v: EstadoV5): Estado => daV6({ ...v, ...semClandestina(), versao: 6 })

/** Quarta versão: já tinha oficina, ainda sem licença, vendas e equipe. */
type EstadoV4 = Omit<EstadoV5, 'versao' | keyof ReturnType<typeof semNegocio>> & { versao: 4 }
const daV4 = (v: EstadoV4): Estado => daV5({ ...v, ...semNegocio(), versao: 5 })

/** Terceira versão: já tinha liga, ainda sem oficina. */
type EstadoV3 = Omit<EstadoV4, 'versao' | 'obras' | keyof ReturnType<typeof semOficina>> & {
  versao: 3
  obras: Omit<Estado['obras'], 'oficina' | 'enfermaria'>
}
const daV3 = (v: EstadoV3): Estado => daV4({ ...v, ...semOficina(), versao: 4, obras: { ...semObras(), ...v.obras } })

/** Segunda versão: já tinha cruza, ainda sem liga. */
type EstadoV2 = Omit<EstadoV3, 'versao' | 'resultados' | keyof ReturnType<typeof semLiga>> & {
  versao: 2
  resultados: Omit<Resultado, 'especie' | 'divisao'>[]
}
function daV1(v: EstadoV1): EstadoV2 {
  const { voadeira, escuta, aves, resultados, ...resto } = v
  const hoje = 48 + v.semana
  return {
    ano: 1, reputacaoDoAno: 0, arquivo: [], ninhadas: [], cds: [],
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

function daV2(v: EstadoV2): Estado {
  const especieDe = (id: string) => [...v.aves, ...v.arquivo].find((a) => a.id === id)?.especie ?? 'coleiro'
  const resultados = v.resultados.map((r) => ({ ...r, especie: especieDe(r.aveId), divisao: 'bairro' as const }))
  let e = daV3({ ...semLiga(v.semente), ...v, versao: 3, resultados })
  // As etapas já passadas deste ano são refeitas para os rivais, e os pontos do jogador entram na tabela.
  for (let semana = PRIMEIRA_ETAPA; semana <= v.semana; semana += 2) {
    for (const especie of ['coleiro', 'trinca'] as const) {
      const meu = resultados.find((r) => r.ano === v.ano && r.semana === semana && r.especie === especie)
      if (semana === v.semana && !meu) continue
      e = etapaSemMim({ ...e, semana }, especie)
      if (!meu) continue
      const t = e.tabela[especie]
      const a = t.aves[meu.aveId] ?? { nome: meu.ave, dono: EU, pontos: 0, etapas: 0, cantos: 0 }
      e = { ...e, tabela: { ...e.tabela, [especie]: {
        criadores: { ...t.criadores, [EU]: (t.criadores[EU] ?? 0) + meu.pontos },
        aves: { ...t.aves, [meu.aveId]: { ...a, pontos: a.pontos + meu.pontos, etapas: a.etapas + 1, cantos: a.cantos + meu.cantos } },
      } } }
    }
  }
  return { ...e, semana: v.semana }
}

/** Lê um save de qualquer versão. Devolve nada se o texto não for uma carreira. */
export function lerCarreira(texto: string): Estado | null {
  try {
    const e = JSON.parse(texto) as Estado | EstadoV1 | EstadoV2 | EstadoV3 | EstadoV4 | EstadoV5 | EstadoV6 | EstadoV7 | EstadoV8 | EstadoV9 | EstadoV10 | EstadoV11 | EstadoV12 | EstadoV13 | null
    if (!e || !Array.isArray(e.aves)) return null
    if (e.versao === 1) return daV2(daV1(e))
    return e.versao === 2 ? daV2(e) : e.versao === 3 ? daV3(e) : e.versao === 4 ? daV4(e) : e.versao === 5 ? daV5(e) : e.versao === 6 ? daV6(e) : e.versao === 7 ? daV7(e) : e.versao === 8 ? daV8(e) : e.versao === 9 ? daV9(e) : e.versao === 10 ? daV10(e) : e.versao === 11 ? daV11(e) : e.versao === 12 ? daV12(e) : e.versao === 13 ? daV13(e) : e.versao === 14 ? { ...e, criador: lerCriador(e.criador) } : null
  } catch {
    return null
  }
}
export function carregar(): Estado | null {
  try {
    return lerCarreira(localStorage.getItem(CHAVE) ?? 'null')
  } catch {
    return null
  }
}
