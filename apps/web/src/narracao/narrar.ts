import { criarSorteio, vizinhasDe, type DesempenhoProva, type Evento } from '@passarinheiro/motor'
import { FRASES } from './frases.ts'

export interface Fala {
  minuto: number
  texto: string
}

interface EntradaNarracao {
  eventos: readonly Evento[]
  nomes: ReadonlyMap<string, string>
  /** Ids das aves do jogador, que têm prioridade. */
  minhas: ReadonlySet<string>
  semente: string
  /** Com o placar, os lances comuns ficam só com ponteiras e vizinhas do jogador. */
  desempenhos?: readonly DesempenhoProva[]
}

const FALAS_POR_MINUTO = 2
const PONTEIRAS = 5
/** Lances narrados venham de quem vierem, em ordem de importância. */
const SEMPRE: Evento['tipo'][] = ['desclassificada', 'assumiuPonta', 'retaFinal']

/** Aves cujos lances comuns interessam naquele minuto. */
function emFoco(desempenhos: readonly DesempenhoProva[], minhas: ReadonlySet<string>, minuto: number) {
  const ponteiras = desempenhos
    .map((d) => ({ id: d.aveId, ate: d.porMinuto.slice(0, minuto).reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.ate - a.ate)
    .slice(0, PONTEIRAS)
    .map((d) => d.id)
  const vizinhas = desempenhos.flatMap((d, i) =>
    minhas.has(d.aveId) ? vizinhasDe(i, desempenhos.length).map((j) => desempenhos[j]!.aveId) : [],
  )
  return new Set([...minhas, ...ponteiras, ...vizinhas])
}

function prioridade(evento: Evento, minhas: ReadonlySet<string>): number {
  if ('aveId' in evento && minhas.has(evento.aveId)) return 0
  const i = SEMPRE.indexOf(evento.tipo)
  return i < 0 ? SEMPRE.length + 1 : i + 1
}

export function narrar({ eventos, nomes, minhas, semente, desempenhos }: EntradaNarracao): Fala[] {
  const porMinuto = new Map<number, Evento[]>()
  for (const e of eventos) porMinuto.set(e.minuto, [...(porMinuto.get(e.minuto) ?? []), e])

  const ultimaFrase = new Map<Evento['tipo'], number>()
  return [...porMinuto]
    .sort(([a], [b]) => a - b)
    .flatMap(([minuto, doMinuto]) => {
      const foco = desempenhos && emFoco(desempenhos, minhas, minuto)
      const interessa = (e: Evento) => SEMPRE.includes(e.tipo) || !foco || ('aveId' in e && foco.has(e.aveId))
      // Embaralhar antes evita favorecer sempre as primeiras estacas.
      return criarSorteio(semente, 'ordem', minuto)
        .embaralhar(doMinuto.filter(interessa))
        .sort((a, b) => prioridade(a, minhas) - prioridade(b, minhas))
        .slice(0, FALAS_POR_MINUTO)
        .map((evento) => {
          const frases = FRASES[evento.tipo]
          const aveId = 'aveId' in evento ? evento.aveId : ''
          let i = criarSorteio(semente, 'fala', minuto, evento.tipo, aveId).inteiro(frases.length)
          if (i === ultimaFrase.get(evento.tipo)) i = (i + 1) % frases.length
          ultimaFrase.set(evento.tipo, i)
          const texto = frases[i]!
            .replaceAll('{ave}', nomes.get(aveId) ?? aveId)
            .replaceAll('{cantos}', 'cantos' in evento ? String(evento.cantos) : '')
          return { minuto, texto }
        })
    })
}
