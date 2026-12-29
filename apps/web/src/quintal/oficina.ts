import { criarSorteio, type Especie } from '@passarinheiro/motor'
import { CAMPOS, ESPECIES, abs, deMolho, ehAdulta, emMuda, faixa, noNinho, precoPorGeral, type Ave, type Campo } from './aves.ts'
import { especiesAbertas } from './liga.ts'
import { licenciado, naoVende, referencia, vender } from './negocio.ts'
import { mudarAve, reais, type Estado } from './estado.ts'

/** O que o jogador faz no fim de semana. */
export type Folga = 'aves' | 'bico' | 'oficina' | 'familia'
export type Modelo = 'simples' | 'torneio' | 'exposicao'
export type Qualidade = 0 | 1 | 2

export const MODELOS: Record<Modelo, { nome: string; material: number; trabalho: number; preco: number; mao: number }> = {
  simples: { nome: 'Gaiola simples', material: 40, trabalho: 1, preco: 110, mao: 1 },
  torneio: { nome: 'Gaiola de torneio', material: 120, trabalho: 2, preco: 330, mao: 2 },
  exposicao: { nome: 'Gaiola de exposição', material: 350, trabalho: 4, preco: 900, mao: 4 },
}
export const QUALIDADES = ['Comum', 'Caprichada', 'Obra-prima'] as const
const VALE = [1, 1.2, 1.5] as const
/** Trabalho somado para chegar a cada nível de mão: 1, 2, 3, 4 e 5. */
const MAO = [0, 4, 12, 26, 50]
export const PRESSA = [1, 1.2, 1.4, 1.7] as const
const MAX_ABERTAS = 3

export interface Gaiola {
  id: string
  modelo: Modelo
  qualidade: Qualidade
}
export type Pedido =
  | { tipo: 'gaiola'; modelo: Modelo; quantas: number }
  | { tipo: 'apresentacao'; especie: Especie; minimo: number }
  | { tipo: 'gravacao'; especie: Especie; minimo: number }
  | { tipo: 'cobertura'; especie: Especie }
  | { tipo: 'ave'; especie: Especie; sexo: Ave['sexo']; campo: Campo; minimo: number }
export interface Encomenda {
  id: string
  cliente: string
  pedido: Pedido
  paga: number
  /** Última semana absoluta em que ainda dá para entregar. */
  prazo: number
  aceita: boolean
}
export interface Bancada {
  /** Trabalho já feito na vida: define a mão do marceneiro. */
  feito: number
  emObra: { modelo: Modelo; progresso: number } | null
  prontas: Gaiola[]
  vendidas: number
}
export type EventoDaOficina =
  | { tipo: 'gaiolaPronta'; gaiola: Gaiola }
  | { tipo: 'encomenda'; encomenda: Encomenda }
  | { tipo: 'prazoPerdido'; encomenda: Encomenda }

export const bancadaVazia = (): Bancada => ({ feito: 0, emObra: null, prontas: [], vendidas: 0 })
export const nivelDaMao = (feito: number) => MAO.filter((m) => feito >= m).length
export const faltaParaSubirAMao = (feito: number) => {
  const proximo = MAO.find((m) => m > feito)
  return proximo === undefined ? null : proximo - feito
}
export const valorDaGaiola = (g: Gaiola) => Math.round((MODELOS[g.modelo].preco * VALE[g.qualidade]) / 5) * 5

const BICOS: [texto: string, paga: number][] = [
  ['Descarregar caminhão na feira', 110],
  ['Consertar o telhado da vizinha', 130],
  ['Entregar ração de bicicleta', 90],
  ['Pintar o muro da escola', 140],
  ['Ajudar na barraca de pastel', 100],
  ['Montar palco da festa junina', 160],
]
export function bicoDaSemana(e: Estado): { texto: string; paga: number } {
  const [texto, paga] = BICOS[criarSorteio(e.semente, 'bico', abs(e)).inteiro(BICOS.length)]!
  return { texto, paga }
}

export const mudarFolga = (e: Estado, folga: Folga): Estado => ({ ...e, folga })

export function comecarGaiola(e: Estado, modelo: Modelo): Estado | string {
  const m = MODELOS[modelo]
  if (e.bancada.emObra) return 'Já tem uma gaiola na bancada.'
  if (nivelDaMao(e.bancada.feito) < m.mao) return `Essa pede mão de nível ${m.mao}.`
  if (e.dinheiro < m.material) return `Faltam ${reais(m.material - e.dinheiro)} para o material.`
  return { ...e, folga: 'oficina', dinheiro: e.dinheiro - m.material, bancada: { ...e.bancada, emObra: { modelo, progresso: 0 } } }
}
export function venderGaiola(e: Estado, id: string): Estado | string {
  const g = e.bancada.prontas.find((x) => x.id === id)
  if (!g) return 'Essa gaiola já saiu da oficina.'
  return {
    ...e, dinheiro: e.dinheiro + valorDaGaiola(g),
    bancada: { ...e.bancada, vendidas: e.bancada.vendidas + 1, prontas: e.bancada.prontas.filter((x) => x.id !== id) },
  }
}

/** O fim de semana do jogador, antes de a semana virar. */
export function passarFolga(antes: Estado): { estado: Estado; eventos: EventoDaOficina[] } {
  let e = antes
  if (e.folga === 'bico') e = { ...e, dinheiro: e.dinheiro + bicoDaSemana(e).paga }
  const cuidado = (e.folga === 'aves' ? 4 : 0) + (e.equipe.includes('tratador') ? 3 : 0)
  if (cuidado) {
    e = { ...e, aves: e.aves.map((a) =>
      ehAdulta(a, antes) ? { ...a, estados: { ...a.estados, energia: Math.min(100, a.estados.energia + cuidado) } } : a) }
  }
  const jornada = (e.folga === 'oficina' ? 1 : 0) + (e.equipe.includes('ajudante') ? 0.5 : 0)
  if (!jornada) return { estado: e, eventos: [] }
  const { emObra } = e.bancada
  if (!emObra) return { estado: e, eventos: [] }
  const m = MODELOS[emObra.modelo]
  const progresso = emObra.progresso + jornada * PRESSA[e.obras.oficina.nivel]!
  // só o trabalho do próprio jogador melhora a mão dele
  const feito = e.bancada.feito + (e.folga === 'oficina' ? 1 : 0)
  if (progresso < m.trabalho) return { estado: { ...e, bancada: { ...e.bancada, feito, emObra: { ...emObra, progresso } } }, eventos: [] }
  const sorte = criarSorteio(e.semente, 'gaiola', abs(e)).uniforme() + 0.12 * (nivelDaMao(feito) - m.mao)
  const gaiola: Gaiola = { id: `g${abs(e)}`, modelo: emObra.modelo, qualidade: sorte > 0.95 ? 2 : sorte > 0.6 ? 1 : 0 }
  return {
    estado: { ...e, bancada: { ...e.bancada, feito, emObra: null, prontas: [...e.bancada.prontas, gaiola] } },
    eventos: [{ tipo: 'gaiolaPronta', gaiola }],
  }
}

const CLIENTES = `Dona Cida|Seu Anselmo|Padaria do Juca|Dona Filó|Bar do Tião|Seu Gumercindo|Clube dos Coleiristas|Escola Monteiro
Pousada da Serra|Dona Zuleide|Mercadinho São Bento|Seu Osório`.split(/[|\n]/)
const media = (a: Ave) => (a.atributos ? CAMPOS.reduce((s, c) => s + a.atributos![c], 0) / CAMPOS.length : 0)
const redondo = (n: number) => Math.round(n / 10) * 10

/** Pedido novo da semana, quando aparece alguém. Mais fama traz mais gente e paga melhor. */
function novaEncomenda(e: Estado): Encomenda | null {
  if (e.encomendas.length >= MAX_ABERTAS) return null
  const s = criarSorteio(e.semente, 'encomenda', abs(e))
  if (s.uniforme() >= 0.16 + e.reputacao / 700) return null
  const cliente = CLIENTES[s.inteiro(CLIENTES.length)]!
  const fama = 1 + e.reputacao / 250
  const base = { id: `e${abs(e)}`, cliente, aceita: false }
  const sorte = s.uniforme()
  const abertas = especiesAbertas(e)
  const especie = abertas[s.inteiro(abertas.length)]!
  const machos = e.aves.filter((a) => a.especie === especie && a.sexo === 'macho' && ehAdulta(a, e))
  if (licenciado(e) && sorte < 0.45) {
    const temPodio = machos.some((a) => e.resultados.some((r) => r.aveId === a.id && r.posicao !== null && r.posicao <= 3))
    if (sorte < 0.12 && temPodio) return { ...base, pedido: { tipo: 'cobertura', especie }, paga: redondo(350 * fama + 25 * media(machos[0]!)), prazo: abs(e) + 5 }
    const campo = CAMPOS[s.inteiro(CAMPOS.length)]!
    const sexo = s.uniforme() < 0.6 ? 'macho' : 'femea'
    const minimo = 50 + s.inteiro(16) + Math.round(e.reputacao / 10)
    // paga acima da tabela, e o prazo dá tempo de criar um filhote de propósito
    return {
      ...base, pedido: { tipo: 'ave', especie, sexo, campo, minimo },
      paga: redondo(precoPorGeral(minimo * 0.8, especie) * (1.4 + 0.4 * s.uniforme()) * fama), prazo: abs(e) + 16 + s.inteiro(24),
    }
  }
  if (sorte < 0.55 || !machos.length) {
    const mao = nivelDaMao(e.bancada.feito)
    const pode = (Object.keys(MODELOS) as Modelo[]).filter((m) => MODELOS[m].mao <= mao)
    const modelo = pode[s.inteiro(pode.length)]!
    const quantas = modelo === 'exposicao' ? 1 : 1 + s.inteiro(modelo === 'simples' ? 3 : 2)
    const trabalho = MODELOS[modelo].trabalho * quantas
    return {
      ...base, pedido: { tipo: 'gaiola', modelo, quantas },
      paga: redondo(MODELOS[modelo].preco * quantas * (1.2 + s.uniforme() * 0.2) * fama), prazo: abs(e) + trabalho + 3,
    }
  }
  if (sorte < 0.8) {
    // às vezes o pedido fica um pouco acima do que o plantel entrega hoje
    const minimo = Math.round(Math.max(...machos.map(media)) + s.inteiro(9) - 5)
    return { ...base, pedido: { tipo: 'apresentacao', especie, minimo }, paga: redondo((60 + minimo * 4) * fama), prazo: abs(e) + 4 }
  }
  const minimo = Math.min(90, Math.round(Math.max(...machos.map((a) => a.canto)) + s.inteiro(9) - 5))
  return { ...base, pedido: { tipo: 'gravacao', especie, minimo }, paga: redondo((minimo * 9 - 280) * fama), prazo: abs(e) + 6 }
}

/** Depois que a semana vira: prazos que venceram e clientes novos. */
export function andarEncomendas(e: Estado): { estado: Estado; eventos: EventoDaOficina[] } {
  const vencidas = e.encomendas.filter((x) => abs(e) > x.prazo)
  const perdidas = vencidas.filter((x) => x.aceita)
  let estado: Estado = {
    ...e, encomendas: e.encomendas.filter((x) => !vencidas.includes(x)), reputacao: Math.max(0, e.reputacao - perdidas.length),
  }
  const eventos: EventoDaOficina[] = perdidas.map((encomenda) => ({ tipo: 'prazoPerdido', encomenda }))
  const encomenda = novaEncomenda(estado)
  if (encomenda) {
    estado = { ...estado, encomendas: [...estado.encomendas, encomenda] }
    eventos.push({ tipo: 'encomenda', encomenda })
  }
  return { estado, eventos }
}
export const aceitar = (e: Estado, id: string): Estado => ({
  ...e, encomendas: e.encomendas.map((x) => (x.id === id ? { ...x, aceita: true } : x)),
})
export const dispensar = (e: Estado, id: string): Estado => ({ ...e, encomendas: e.encomendas.filter((x) => x.id !== id) })

const CANSA = 12
/** Quem dá nome ao criadouro é o passarinho, não a marcenaria. */
const FAMA: Record<Pedido['tipo'], number> = { gaiola: 0.25, apresentacao: 1, gravacao: 1, cobertura: 1, ave: 1 }
/** Ave que atende ao pedido hoje, ou o motivo de não haver. */
export function quemAtende(e: Estado, p: Exclude<Pedido, { tipo: 'gaiola' | 'ave' }>): Ave | string {
  if (p.tipo === 'cobertura') {
    const campeoes = e.aves.filter((a) => a.especie === p.especie && !a.semRegistro && e.resultados.some((r) => r.aveId === a.id && r.posicao !== null && r.posicao <= 3))
    if (!campeoes.length) return 'Só serve macho seu que já subiu ao pódio.'
    return campeoes.find((a) => !deMolho(a, e) && !emMuda(a, e) && a.estados.energia >= 30) ?? `${campeoes[0]!.nome} precisa estar com saúde, fora da muda e com energia 30 ou mais.`
  }
  const valor = (a: Ave) => (p.tipo === 'gravacao' ? a.canto : media(a))
  const boas = e.aves
    .filter((a) => a.especie === p.especie && !a.semRegistro && a.sexo === 'macho' && ehAdulta(a, e) && Math.round(valor(a)) >= p.minimo)
    .sort((a, b) => b.estados.energia - a.estados.energia)
  if (!boas.length) return 'Nenhuma ave sua chega lá ainda.'
  const livre = boas.find((a) => !deMolho(a, e) && !emMuda(a, e) && !noNinho(a, e) && a.estados.energia >= 30)
  return livre ?? `${boas[0]!.nome} precisa estar com saúde, fora da muda e com energia 30 ou mais.`
}
/** Aves suas que servem para o pedido, da mais barata para a mais valiosa. */
export const candidatas = (e: Estado, p: Extract<Pedido, { tipo: 'ave' }>): Ave[] =>
  e.aves
    .filter((a) => a.especie === p.especie && a.sexoConhecido && a.sexo === p.sexo && !naoVende(a, e))
    .filter((a) => (faixa(a, p.campo)[0] + faixa(a, p.campo)[1]) / 2 >= p.minimo)
    .sort((a, b) => referencia(a, e) - referencia(b, e))
export function entregar(e: Estado, id: string, aveId?: string): Estado | string {
  const x = e.encomendas.find((y) => y.id === id)
  if (!x?.aceita) return 'Aceite a encomenda primeiro.'
  let s: Estado
  const { pedido } = x
  if (pedido.tipo === 'gaiola') {
    // vão as mais simples; as caprichadas ficam para vender
    const levar = e.bancada.prontas.filter((g) => g.modelo === pedido.modelo).sort((a, b) => a.qualidade - b.qualidade).slice(0, pedido.quantas)
    if (levar.length < pedido.quantas) return `Faltam ${pedido.quantas - levar.length} para entregar.`
    s = { ...e, bancada: { ...e.bancada, vendidas: e.bancada.vendidas + levar.length, prontas: e.bancada.prontas.filter((g) => !levar.includes(g)) } }
  } else if (pedido.tipo === 'ave') {
    const ave = candidatas(e, pedido).find((a) => a.id === aveId)
    if (!ave) return 'Escolha uma ave que sirva para o pedido.'
    s = vender(e, ave.id, 0)
  } else {
    const ave = quemAtende(e, pedido)
    if (typeof ave === 'string') return ave
    s = mudarAve(e, ave.id, (a) => ({ ...a, estados: { ...a.estados, energia: a.estados.energia - CANSA } }))
  }
  return {
    ...dispensar(s, id), dinheiro: s.dinheiro + x.paga, reputacao: Math.min(100, s.reputacao + FAMA[pedido.tipo]), encomendasEntregues: s.encomendasEntregues + 1,
  }
}

const NOME_DO_CAMPO: Record<Campo, string> = {
  fibra: 'fibra', ritmo: 'ritmo', folego: 'fôlego', regularidade: 'regularidade', temperamento: 'temperamento',
}
export function textoDoPedido(p: Pedido): string {
  if (p.tipo === 'gaiola') return `${p.quantas} ${p.quantas > 1 ? MODELOS[p.modelo].nome.toLowerCase().replace('gaiola', 'gaiolas') : MODELOS[p.modelo].nome.toLowerCase()}`
  const especie = ESPECIES[p.especie].toLowerCase()
  if (p.tipo === 'cobertura') return `cruzar uma fêmea com um ${especie} seu de pódio`
  if (p.tipo === 'ave') return `um ${especie} ${p.sexo === 'macho' ? 'macho' : 'fêmea'} do seu criadouro, com potencial de ${NOME_DO_CAMPO[p.campo]} ${p.minimo} ou mais`
  return p.tipo === 'gravacao' ? `gravar um CD com ${especie} de canto ${p.minimo} ou mais` : `levar ${especie} com média ${p.minimo} ou mais para cantar na festa`
}
