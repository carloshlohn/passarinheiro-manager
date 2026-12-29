import { BALANCEAMENTO } from './balanceamento.ts'
import type { Sorteio } from './sorteio.ts'
import { medePorTempo } from './tipos.ts'
import type { Concorrente, DesempenhoProva, Especie, Evento, ResultadoProva } from './tipos.ts'

const P = BALANCEAMENTO.prova

export interface EntradaProva {
  especie: Especie
  minutos: number
  /** Na ordem das estacas. A roda é um círculo: a última é vizinha da primeira. */
  roda: readonly Concorrente[]
  sorteio: Sorteio
}

interface Vizinha {
  fibra: number
  fria: boolean
}

const limitar = (valor: number, [minimo, maximo]: readonly [number, number]) =>
  Math.min(maximo, Math.max(minimo, valor))

const faixa = (f: { minimo: number; ganho: number }, valor: number) => f.minimo + (f.ganho * valor) / 100

export function vizinhasDe(indice: number, total: number): number[] {
  const lados = [(indice + total - 1) % total, (indice + 1) % total]
  return [...new Set(lados)].filter((i) => i !== indice)
}

export function chanceDeEsfriar(ave: Concorrente, vizinhas: Vizinha[], especie: Especie = 'coleiro'): number {
  const E = P.esfriar
  const { fibra, temperamento } = ave.atributos
  const { fogo } = ave.estados
  const cantando = vizinhas.filter((v) => !v.fria)
  const pressao = cantando.length
    ? cantando.reduce((soma, v) => soma + v.fibra, 0) / cantando.length
    : E.pressaoSemVizinhas
  return limitar(
    E.base +
      E.contagio * E.contagioDaEspecie[especie] * (vizinhas.length - cantando.length) +
      E.pressao * (pressao - fibra) +
      E.temperamento * (50 - temperamento) +
      E.fogoBaixo * Math.max(0, E.fogoMinimo - fogo) +
      E.fogoAlto * Math.max(0, fogo - E.fogoMaximo),
    E.limites,
  )
}

/** Cantos esperados num minuto, sem a oscilação da ave. `m` começa em 0. */
function cantosEsperados(ave: Concorrente, especie: Especie, m: number): number {
  const { ritmo, folego } = ave.atributos
  return (
    P.cantosPorMinuto[especie] *
    faixa(P.ritmo, ritmo) *
    (1 - (P.quedaDeFolego.maxima * (1 - folego / 100) * m) / P.quedaDeFolego.minutos) *
    faixa(P.forma, ave.estados.forma) *
    faixa(P.energia, ave.estados.energia) *
    faixa(P.cantosValidos[especie], ave.canto)
  )
}

function conferir(roda: readonly Concorrente[]) {
  const ids = new Set<string>()
  for (const ave of roda) {
    if (ids.has(ave.id)) throw new Error(`Ave repetida na roda: ${ave.id}`)
    ids.add(ave.id)
    const valores = { ...ave.atributos, ...ave.estados, canto: ave.canto }
    for (const [campo, valor] of Object.entries(valores)) {
      if (!(valor >= 0 && valor <= 100)) {
        throw new Error(`Ave ${ave.id}: ${campo} deve ir de 0 a 100, veio ${valor}`)
      }
    }
  }
}

export function simularProva({ especie, minutos, roda, sorteio }: EntradaProva): ResultadoProva {
  conferir(roda)
  const eventos: Evento[] = []
  const estacas = roda.map((ave, i) => ({
    ave,
    fria: false,
    piados: 0,
    d: {
      aveId: ave.id,
      estaca: i + 1,
      cantos: 0,
      porMinuto: Array<number>(minutos).fill(0),
      minutosFrios: 0,
      desclassificada: false,
    } satisfies DesempenhoProva as DesempenhoProva,
  }))
  const porTempo = medePorTempo(especie)
  let lider: string | undefined

  for (let m = 0; m < minutos; m++) {
    const minuto = m + 1
    if (roda.length && minuto === minutos - P.minutosDaRetaFinal + 1) eventos.push({ tipo: 'retaFinal', minuto })

    // As vizinhas valem como estavam no início do minuto.
    const antes = estacas.map((e) =>
      e.d.desclassificada ? null : { fibra: e.ave.atributos.fibra, fria: e.fria },
    )

    estacas.forEach((e, i) => {
      if (e.d.desclassificada) return
      const aveId = e.ave.id
      const { fibra, regularidade, temperamento } = e.ave.atributos

      if (e.fria) {
        const chance = limitar(P.voltar.base + P.voltar.fibra * fibra, P.voltar.limites)
        if (sorteio.uniforme() < chance) {
          e.fria = false
          e.piados = 0
          eventos.push({ tipo: 'voltou', minuto, aveId })
        } else {
          const jaAvisou = e.piados >= P.piados.aviso
          e.piados += sorteio.poisson(P.piados.base + P.piados.temperamento * (100 - temperamento))
          if (e.piados >= P.piados.desclassifica) {
            e.d.desclassificada = true
            eventos.push({ tipo: 'desclassificada', minuto, aveId })
          } else if (!jaAvisou && e.piados >= P.piados.aviso) {
            eventos.push({ tipo: 'piouFrio', minuto, aveId })
          }
        }
      } else {
        const vizinhas = vizinhasDe(i, roda.length).flatMap((j) => antes[j] ?? [])
        if (sorteio.uniforme() < chanceDeEsfriar(e.ave, vizinhas, especie)) {
          e.fria = true
          eventos.push({ tipo: 'esfriou', minuto, aveId })
        }
      }

      if (e.fria) {
        e.d.minutosFrios++
        return
      }
      const esperado = cantosEsperados(e.ave, especie, m)
      const desvio = P.oscilacao.minima + P.oscilacao.ganho * (1 - regularidade / 100)
      const sorteado = sorteio.poisson(esperado * sorteio.normal(1, desvio))
      const cantos = porTempo ? Math.min(P.segundosNoMinuto, sorteado) : sorteado
      e.d.porMinuto[m] = cantos
      e.d.cantos += cantos
      if (cantos >= esperado * (porTempo ? P.minutoForteNoTempo : P.minutoForte)) eventos.push({ tipo: 'minutoForte', minuto, aveId, cantos })
    })

    const ativas = estacas.filter((e) => !e.d.desclassificada)
    const maior = Math.max(...ativas.map((e) => e.d.cantos))
    const naPonta = ativas.filter((e) => e.d.cantos === maior)
    const isolada = naPonta.length === 1 ? naPonta[0]!.ave.id : undefined
    if (isolada && isolada !== lider) {
      if (minuto >= 2) eventos.push({ tipo: 'assumiuPonta', minuto, aveId: isolada })
      lider = isolada
    }
  }

  return { desempenhos: estacas.map((e) => e.d), eventos }
}
