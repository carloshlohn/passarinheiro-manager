import { criarSorteio, medePorTempo, placarNoMinuto, vizinhasDe, type Especie, type Evento, type ResultadoProva } from '@passarinheiro/motor'
import { FRASES, MINUTO_FORTE_NO_TEMPO } from './frases.ts'

export interface Fala {
  minuto: number
  texto: string
}

interface EntradaNarracao {
  eventos: readonly Evento[]
  especie?: Especie
  nomes: ReadonlyMap<string, string>
  /** Ids das aves do jogador, que têm prioridade. */
  minhas: ReadonlySet<string>
  semente: string
  /** Com o placar, os lances comuns ficam só com ponteiras e vizinhas do jogador. */
  desempenhos?: ResultadoProva['desempenhos']
}

const FALAS_POR_MINUTO = 2
const PONTEIRAS = 5
/** Lances narrados venham de quem vierem. */
const SEMPRE: Evento['tipo'][] = ['desclassificada', 'assumiuPonta', 'retaFinal']

/** Aves cujos lances comuns interessam naquele minuto. */
function emFoco(prova: ResultadoProva, minhas: ReadonlySet<string>, minuto: number) {
  const { desempenhos } = prova
  const ponteiras = placarNoMinuto(prova, minuto)
    .slice(0, PONTEIRAS)
    .map((l) => l.aveId)
  const vizinhas = desempenhos.flatMap((d, i) =>
    minhas.has(d.aveId) ? vizinhasDe(i, desempenhos.length).map((j) => desempenhos[j]!.aveId) : [],
  )
  return new Set([...minhas, ...ponteiras, ...vizinhas])
}

/** Menor vem primeiro. */
function prioridade(evento: Evento, minhas: ReadonlySet<string>): number {
  if (evento.tipo === 'retaFinal') return 0
  const forte = evento.tipo === 'minutoForte'
  if (minhas.has(evento.aveId)) return evento.tipo === 'desclassificada' ? 1 : forte ? 3 : 2
  if (evento.tipo === 'desclassificada') return 4
  if (evento.tipo === 'assumiuPonta') return 5
  return forte ? 7 : 6
}

export function narrar({ eventos, especie, nomes, minhas, semente, desempenhos }: EntradaNarracao): Fala[] {
  const porMinuto = new Map<number, Evento[]>()
  for (const e of eventos) porMinuto.set(e.minuto, [...(porMinuto.get(e.minuto) ?? []), e])

  const ultimaFrase = new Map<Evento['tipo'], number>()
  return [...porMinuto]
    .sort(([a], [b]) => a - b)
    .flatMap(([minuto, doMinuto]) => {
      const foco = desempenhos && emFoco({ desempenhos, eventos: [...eventos] }, minhas, minuto)
      const interessa = (e: Evento) => SEMPRE.includes(e.tipo) || !foco || ('aveId' in e && foco.has(e.aveId))
      // Embaralhar antes evita favorecer sempre as primeiras estacas.
      return criarSorteio(semente, 'ordem', minuto)
        .embaralhar(doMinuto.filter(interessa))
        .sort((a, b) => prioridade(a, minhas) - prioridade(b, minhas))
        .slice(0, FALAS_POR_MINUTO)
        .sort((a, b) => doMinuto.indexOf(a) - doMinuto.indexOf(b))
        .map((evento) => {
          const frases = evento.tipo === 'minutoForte' && especie && medePorTempo(especie) ? MINUTO_FORTE_NO_TEMPO : FRASES[evento.tipo]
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
