import { criarSorteio } from '@passarinheiro/motor'
import { abs, ehAdulta } from './aves.ts'
import { suspenso } from './clandestina.ts'
import { ehEtapa, type Estado } from './estado.ts'

/* ---------- nome e escudo ---------- */
export const FORMAS = ['Clássico', 'Redondo', 'Bandeira', 'Losango'] as const
export const FAIXAS = ['Liso', 'Metade', 'Faixa', 'Listras'] as const
export const SIMBOLOS = ['Ave', 'Nota', 'Estrela', 'Folha', 'Coroa', 'Anilha'] as const
export const CORES = [
  ['Azul', '#1f4386'], ['Céu', '#5aa4e6'], ['Verde', '#3a8a3e'], ['Vermelho', '#c04a30'],
  ['Amarelo', '#ffc93c'], ['Roxo', '#6b3f8f'], ['Preto', '#2b2438'], ['Branco', '#fffdf4'],
] as const
/** Cada campo é a posição na lista correspondente. */
export interface Escudo {
  forma: number
  faixa: number
  simbolo: number
  cor: number
  cor2: number
}
export interface Clube {
  nome: string
  escudo: Escudo
}
export const NOME_PADRAO = 'Criadouro do Avô'
export const clubePadrao = (): Clube => ({ nome: NOME_PADRAO, escudo: { forma: 0, faixa: 0, simbolo: 0, cor: 0, cor2: 4 } })
export const TAMANHO_DO_NOME = 24
export function batizarClube(e: Estado, nome: string, escudo: Escudo): Estado | string {
  const limpo = nome.trim().replace(/\s+/g, ' ')
  if (!limpo) return 'O criadouro precisa de um nome.'
  if (e.rivais.some((r) => r.nome.toLowerCase() === limpo.toLowerCase())) return 'Já existe um criadouro com esse nome na liga.'
  return { ...e, clube: { nome: limpo.slice(0, TAMANHO_DO_NOME), escudo }, avisos: [...new Set([...e.avisos, 'clube'])] }
}

const L = 16
const A = 18
const DESENHOS = [
  '..##...|.####..|##.###.|.######|..#####|...##.#|...#...',
  '...###.|...#.##|...#..#|...#...|.###...|####...|.##....',
  '...#...|...#...|#######|.#####.|..###..|.##.##.|.#...#.',
  '....###|..#####|.###.##|.##.###|.#.###.|.####..|#......',
  '.......|#..#..#|#.###.#|#######|#######|.......|#######',
  '..###..|.#####.|##...##|##...##|##...##|.#####.|..###..',
].map((d) => d.split('|'))

function dentro(forma: number, x: number, y: number): boolean {
  const dx = Math.abs(x - 7.5)
  if (forma === 1) return dx ** 2 + (y - 8.5) ** 2 < 62
  if (forma === 2) return y < 13 || dx > (y - 12) * 1.7 - 1
  if (forma === 3) return dx / 8 + Math.abs(y - 8.5) / 9 <= 1.06
  return y < 9 || dx < 8.5 - (y - 8) ** 1.7 / 5.6
}
/** Meio-tom entre as duas cores, para o fundo não esconder o símbolo. */
const misturar = (a: string, b: string) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * 0.62 + parseInt(b.slice(i, i + 2), 16) * 0.38).toString(16).padStart(2, '0')).join('')
/** O escudo em 16 por 18 pontos: uma cor por ponto, ou nada fora dele. */
export function pontosDoEscudo(q: Escudo): (string | null)[][] {
  const cor = CORES[q.cor]![1]
  const outra = CORES[q.cor2]![1]
  const meio = misturar(cor, outra)
  const cheio = (x: number, y: number) => x >= 0 && y >= 0 && x < L && y < A && dentro(q.forma, x, y)
  return Array.from({ length: A }, (_, y) =>
    Array.from({ length: L }, (_, x) => {
      if (!cheio(x, y)) return null
      if (!cheio(x - 1, y) || !cheio(x + 1, y) || !cheio(x, y - 1) || !cheio(x, y + 1)) return '#1a1423'
      const desenho = DESENHOS[q.simbolo]!
      const sx = x - 4
      const sy = y - 5
      const marca = (i: number, j: number) => desenho[j]?.[i] === '#'
      if (marca(sx, sy)) return outra
      // contorno do símbolo, para aparecer também sobre a segunda cor
      const perto = marca(sx - 1, sy) || marca(sx + 1, sy) || marca(sx, sy - 1) || marca(sx, sy + 1)
      const segunda = q.faixa === 1 ? x > 7 : q.faixa === 2 ? Math.abs(x - y + 1) < 3 : q.faixa === 3 && x % 4 > 1
      return segunda && !perto ? meio : cor
    }),
  )
}

/* ---------- desafio da semana ---------- */
interface Desafio {
  texto: string
  feito: (e: Estado) => boolean
}
const adultos = (e: Estado) => e.aves.filter((a) => a.sexo === 'macho' && ehAdulta(a, e))
const daSemana = (e: Estado) => e.resultados.filter((r) => r.ano === e.ano && r.semana === e.semana)
const SEMPRE: Desafio[] = [
  { texto: 'Passe o fim de semana na oficina', feito: (e) => e.folga === 'oficina' },
  { texto: 'Passe o fim de semana com as aves, sem nenhuma doente à espera', feito: (e) => e.folga === 'aves' && !e.aves.some((a) => a.doenca && !a.doenca.alta) },
  { texto: 'Faça um bico no fim de semana', feito: (e) => e.folga === 'bico' },
]
const DE_TREINO: Desafio[] = [
  { texto: 'Dê voadeira de manhã e de tarde para um macho', feito: (e) => adultos(e).some((a) => a.plano.every((t) => t === 'voadeira')) },
  { texto: 'Dê escuta de manhã e passeio à tarde para um macho', feito: (e) => adultos(e).some((a) => a.plano[0] === 'escuta' && a.plano[1] === 'passeio') },
  { texto: 'Dê um dia inteiro de descanso para um macho', feito: (e) => adultos(e).some((a) => a.plano.every((t) => t === 'descanso')) },
]
const DE_TORNEIO: Desafio[] = [
  { texto: 'Leve uma ave até a final', feito: (e) => daSemana(e).some((r) => r.posicao !== null) },
  { texto: 'Termine uma etapa entre os 10 primeiros', feito: (e) => daSemana(e).some((r) => r.posicao !== null && r.posicao <= 10) },
  { texto: 'Leve aves de duas espécies para a roda', feito: (e) => new Set(daSemana(e).map((r) => r.especie)).size > 1 },
]
export const PREMIO_DO_DESAFIO = 40
export const DESAFIOS_POR_FAMA = 5
/** Depende só do calendário, para não trocar no meio da semana. */
export function desafioDaSemana(e: Estado): Desafio {
  const lista = e.semana <= 12 ? SEMPRE : ehEtapa(e.semana) && !suspenso(e) ? DE_TORNEIO : [...DE_TREINO, ...SEMPRE]
  return lista[criarSorteio(e.semente, 'desafio', abs(e)).inteiro(lista.length)]!
}
/** Paga o desafio cumprido, antes de a semana virar. */
export function pagarDesafio(e: Estado): Estado {
  if (!desafioDaSemana(e).feito(e)) return e
  const desafios = e.desafios + 1
  return {
    ...e, desafios, dinheiro: e.dinheiro + PREMIO_DO_DESAFIO,
    reputacao: Math.min(100, e.reputacao + (desafios % DESAFIOS_POR_FAMA ? 0 : 1)),
  }
}

/* ---------- semana ---------- */
export type EventoDoClube = { tipo: 'semNome' }
export function andarClube(e: Estado): { estado: Estado; eventos: EventoDoClube[] } {
  if (e.avisos.includes('clube') || abs(e) < 48 + 30) return { estado: e, eventos: [] }
  return { estado: { ...e, avisos: [...e.avisos, 'clube'] }, eventos: e.clube.nome === NOME_PADRAO ? [{ tipo: 'semNome' }] : [] }
}
