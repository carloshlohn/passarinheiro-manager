import { criarSorteio, simularProva, type Concorrente, type Especie } from '@passarinheiro/motor'
import { narrar } from '../narracao/narrar.ts'
import { AVES, CRIADOUROS } from '../rivais/aves-ficticias.ts'
import { CAMPOS, ESPECIES, ehAdulta, type Ave } from './aves.ts'
import { CORES, FAIXAS, FORMAS, SIMBOLOS, TAMANHO_DO_NOME, type Escudo } from './clube.ts'
import { TAMANHO_DO_NOME_DA_AVE, type Estado } from './estado.ts'
import type { Prova } from './torneio.ts'

/* Roda entre amigos sem servidor: cada um manda um cartão, e quem recebe a roda vê a mesma prova,
   porque o motor dá sempre o mesmo resultado para as mesmas aves e a mesma semente. */

export const SITE = 'https://passarinheiro-manager.github.io/'
export interface Cartao {
  clube: string
  escudo: Escudo
  ave: string
  especie: Especie
  /** Na ordem de CAMPOS. */
  valores: number[]
  canto: number
}
export interface Roda {
  numero: number
  cartoes: Cartao[]
}
export const RODADAS = 3
export const MINIMO = 2
export const MAXIMO = 12
/** A roda se completa com aves convidadas, para ninguém cantar sem vizinha. */
const TAMANHO = 6
const MINUTOS = 10
const PONTOS = [10, 8, 6, 5, 4, 3, 2, 1]
/** Todo mundo chega descansado: vale a criação, não a semana. */
const ESTADOS = { forma: 80, energia: 90, fogo: 66 }

export const podemMandar = (e: Estado) => e.aves.filter((a) => a.sexo === 'macho' && a.atributos && ehAdulta(a, e))
export const cartaoDe = (a: Ave, e: Estado): Cartao => ({
  clube: e.clube.nome, escudo: e.clube.escudo, ave: a.nome, especie: a.especie, valores: CAMPOS.map((c) => Math.round(a.atributos![c])), canto: Math.round(a.canto),
})

/* ---------- códigos ---------- */
const soma = (texto: string) => criarSorteio('conferir', texto).inteiro(36 ** 4).toString(36).padStart(4, '0')
function fechar(marca: string, dados: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(dados))
  const corpo = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${marca}.${soma(corpo)}${corpo}`
}
function abrir(codigo: string): unknown {
  const [, resto = ''] = codigo.split('.')
  const corpo = resto.slice(4)
  if (soma(corpo) !== resto.slice(0, 4)) return null
  try {
    const bytes = Uint8Array.from(atob(corpo.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}
const emLista = (c: Cartao) => [c.clube, [c.escudo.forma, c.escudo.faixa, c.escudo.simbolo, c.escudo.cor, c.escudo.cor2], c.ave, c.especie, c.valores, c.canto]
const inteiro = (x: unknown, ate: number) => (typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= ate ? x : null)
const texto = (x: unknown, tamanho: number) => (typeof x === 'string' && x.trim() && x.length <= tamanho ? x.trim() : null)
/** O cartão vem de fora: nada entra sem conferir tipo e limite. */
function deLista(x: unknown): Cartao | null {
  if (!Array.isArray(x) || x.length !== 6) return null
  const [c, q, a, especie, v, n] = x as unknown[]
  const clube = texto(c, TAMANHO_DO_NOME)
  const ave = texto(a, TAMANHO_DO_NOME_DA_AVE)
  const canto = inteiro(n, 100)
  if (!clube || !ave || canto === null || typeof especie !== 'string' || !Object.hasOwn(ESPECIES, especie)) return null
  if (!Array.isArray(v) || v.length !== CAMPOS.length || v.some((y) => inteiro(y, 100) === null)) return null
  const limites = [FORMAS, FAIXAS, SIMBOLOS, CORES, CORES].map((l) => l.length - 1)
  if (!Array.isArray(q) || q.length !== 5 || q.some((y, i) => inteiro(y, limites[i]!) === null)) return null
  const [forma, faixa, simbolo, cor, cor2] = q as [number, number, number, number, number]
  return { clube, ave, canto, especie: especie as Especie, valores: v as number[], escudo: { forma, faixa, simbolo, cor, cor2 } }
}
export const codigoDoCartao = (c: Cartao) => fechar('PASSARO1', emLista(c))
export const codigoDaRoda = (r: Roda) => fechar('RODA1', [r.numero, r.cartoes.map(emLista)])
export const igual = (a: Cartao, b: Cartao) => a.clube === b.clube && a.ave === b.ave && a.especie === b.especie

/** Acha cartões e rodas em qualquer texto: um código solto, um link ou a conversa inteira. */
export function lerMensagem(mensagem: string): { cartoes: Cartao[]; roda: Roda | null; estragados: number } {
  const cartoes: Cartao[] = []
  let roda: Roda | null = null
  let estragados = 0
  for (const [codigo, marca] of mensagem.matchAll(/(PASSARO1|RODA1)\.[\w-]+/g)) {
    const x = abrir(codigo)
    if (marca === 'PASSARO1') {
      const c = deLista(x)
      if (c) cartoes.push(c)
      else estragados++
      continue
    }
    const [numero, lista] = Array.isArray(x) ? (x as unknown[]) : []
    const todos = Array.isArray(lista) ? lista.map(deLista) : []
    const n = inteiro(numero, 999)
    if (n !== null && todos.length >= MINIMO && todos.length <= MAXIMO && todos.every((c) => c?.especie === todos[0]?.especie)) roda = { numero: n, cartoes: todos as Cartao[] }
    else estragados++
  }
  return { cartoes, roda, estragados }
}

/* ---------- a disputa ---------- */
export interface Colocado {
  id: string
  ave: string
  clube: string
  escudo: Escudo | null
  pontos: number
  cantos: number
}
export interface Disputa {
  rodadas: { prova: Prova; ordem: { id: string; cantos: number }[] }[]
  nomes: Map<string, string>
  /** Soma das rodadas até a dada, só com quem mandou cartão. */
  tabela: (ate: number) => Colocado[]
}
export function disputar(r: Roda): Disputa {
  const especie = r.cartoes[0]!.especie
  // A ordem de chegada dos cartões não pode mudar o resultado.
  const cartoes = [...r.cartoes].sort((a, b) => (codigoDoCartao(a) < codigoDoCartao(b) ? -1 : 1))
  const semente = `${r.numero}/${cartoes.map(codigoDoCartao).join('/')}`
  const s = criarSorteio(semente, 'convidadas')
  const media = cartoes.flatMap((c) => c.valores).reduce((a, b) => a + b, 0) / (cartoes.length * CAMPOS.length)
  const ave = (id: string, nome: string, clube: string, valores: number[], canto: number): Concorrente => ({
    id, nome, criador: { nome: clube, distanciaKm: 10, idade: 35 }, estados: ESTADOS, canto,
    atributos: Object.fromEntries(CAMPOS.map((c, i) => [c, valores[i]!])) as Concorrente['atributos'],
  })
  const amigos = cartoes.map((c, i) => ave(`amigo-${i}`, c.ave, c.clube, c.valores, c.canto))
  const [aves, criadouros] = [s.embaralhar(AVES), s.embaralhar(CRIADOUROS)]
  const convidadas = Array.from({ length: Math.max(0, TAMANHO - amigos.length) }, (_, i) =>
    ave(`convidada-${i}`, aves[i]!, criadouros[i]!, CAMPOS.map(() => Math.round(Math.min(95, Math.max(10, s.normal(media - 4, 6))))), 60))
  const todos = [...amigos, ...convidadas]
  // Duas aves com o mesmo nome se distinguem pelo criadouro.
  const nomes = new Map(todos.map((a) => [a.id, todos.some((b) => b !== a && b.nome === a.nome) ? `${a.nome}, ${a.criador.nome}` : a.nome]))
  const rodadas = Array.from({ length: RODADAS }, (_, i) => {
    const chave = `${semente}/${i}`
    const resultado = simularProva({ especie, minutos: MINUTOS, roda: criarSorteio(chave, 'estacas').embaralhar(todos), sorteio: criarSorteio(chave, 'prova') })
    return {
      prova: { titulo: `Rodada ${i + 1}`, minutos: MINUTOS, resultado, falas: narrar({ ...resultado, especie, nomes, minhas: new Set(), semente: chave }) },
      ordem: resultado.desempenhos.filter((d) => !d.desclassificada).map((d) => ({ id: d.aveId, cantos: d.cantos })).sort((a, b) => b.cantos - a.cantos || a.id.localeCompare(b.id)),
    }
  })
  return {
    rodadas, nomes,
    tabela: (ate) =>
      cartoes
        .map((c, i): Colocado => {
          const id = `amigo-${i}`
          const feitas = rodadas.slice(0, ate)
          return {
            id, ave: c.ave, clube: c.clube, escudo: c.escudo,
            // entre os amigos apenas: convidada não tira ponto de ninguém
            pontos: feitas.reduce((n, x) => {
              const lugar = x.ordem.filter((o) => o.id.startsWith('amigo')).findIndex((o) => o.id === id)
              return n + (lugar < 0 ? 0 : (PONTOS[lugar] ?? 0))
            }, 0),
            cantos: feitas.reduce((n, x) => n + (x.ordem.find((o) => o.id === id)?.cantos ?? 0), 0),
          }
        })
        .sort((a, b) => b.pontos - a.pontos || b.cantos - a.cantos || a.id.localeCompare(b.id)),
  }
}

/* ---------- agenda de amigos, só neste navegador ---------- */
const CHAVE = 'passarinheiro.amigos'
export function amigosGuardados(): Cartao[] {
  try {
    const x = JSON.parse(localStorage.getItem(CHAVE) ?? '[]') as unknown
    return Array.isArray(x) ? x.map(deLista).filter((c): c is Cartao => !!c) : []
  } catch {
    return []
  }
}
export function guardarAmigos(cartoes: Cartao[]) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(cartoes.slice(-40).map(emLista)))
  } catch {
    // Sem espaço ou sem permissão, a agenda vale só até fechar a página.
  }
}
/** Junta cartões novos aos guardados. O mais recente da mesma ave substitui o antigo. */
export const juntar = (tem: Cartao[], novos: Cartao[]) => novos.reduce((l, n) => [...l.filter((c) => !igual(c, n)), n], tem)
