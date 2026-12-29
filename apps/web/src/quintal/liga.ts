import {
  criarSorteio, simularClassificatoria, simularFinal, type Concorrente, type Especie, type LinhaApuracao,
} from '@passarinheiro/motor'
import { AVES, CRIADOUROS, ROMANOS } from '../rivais/aves-ficticias.ts'
import { CAMPOS, abs, type Atributos } from './aves.ts'
import type { Estado } from './estado.ts'

export type Divisao = 'bairro' | 'estadual'
export const EU = 'eu'
export const ESPECIES_DA_LIGA: readonly Especie[] = ['coleiro', 'trinca']

export const DIVISOES: Record<Divisao, {
  nome: string; nivel: number; criadouros: number; inscricao: number; viagem: number; premios: number[]; fama: number
}> = {
  bairro: { nome: 'Torneio de Bairro', nivel: 35, criadouros: 30, inscricao: 50, viagem: 0, premios: [600, 350, 200, 120, 80], fama: 1 },
  estadual: { nome: 'Estadual', nivel: 55, criadouros: 40, inscricao: 120, viagem: 250, premios: [3000, 1800, 1000, 600, 400], fama: 2 },
}
export const custoDaEtapa = (d: Divisao) => DIVISOES[d].inscricao + DIVISOES[d].viagem
/** Quantos criadouros sobem do Bairro e descem do Estadual por temporada. */
export const TROCAM = 4
const ETAPAS_PARA_TITULO = 7

export interface AveRival {
  id: string
  nome: string
  /** Ano em que estreou. */
  desde: number
  /** Na ordem de CAMPOS. */
  valores: number[]
}
export interface Rival {
  id: string
  nome: string
  cidade: string
  km: number
  idade: number
  especie: Especie
  divisao: Divisao
  nivel: number
  aves: AveRival[]
}
interface PontosDaAve {
  nome: string
  dono: string
  pontos: number
  etapas: number
  cantos: number
}
export interface Tabela {
  /** Soma, por etapa, dos pontos da melhor ave de cada criadouro. */
  criadores: Record<string, number>
  aves: Record<string, PontosDaAve>
}
export interface Titulo {
  ano: number
  especie: Especie
  divisao: Divisao
  tipo: 'criadouro' | 'ave'
  nome: string
}
export const tabelaVazia = (): Record<Especie, Tabela> => ({
  coleiro: { criadores: {}, aves: {} },
  trinca: { criadores: {}, aves: {} },
})

const CIDADES = `Pedra Branca|Vila Nova|Rio Manso|Santa Aurora|Serrinha|Campo Belo do Sul|Ipê Amarelo|Porto Velho do Rio
Três Lagoas do Norte|São Jorge|Bom Retiro|Areia Branca|Lagoinha|Monte Claro|Palmital|Cachoeirinha`.split(/[|\n]/)
const LUGARES = ['Criadouro', 'Sítio', 'Rancho', 'Chácara']
/** Nomes que já dizem o lugar, como "Rancho da Viola", não ganham outro na frente. */
const temLugar = (nome: string) => /^(Criadouro|Sítio|Rancho|Chácara|Quintal|Recanto|Fazenda|Granja|Casa|Viveiro) /.test(nome)

const limitar = (n: number, de: number, ate: number) => Math.round(Math.min(ate, Math.max(de, n)))

function novaAve(semente: string, rival: Pick<Rival, 'id' | 'especie' | 'nivel'>, ano: number, vaga: number): AveRival {
  const s = criarSorteio(semente, 'ave rival', rival.id, ano, vaga)
  return {
    id: `${rival.id}-${ano}-${vaga}`,
    nome: AVES[s.inteiro(AVES.length)]!,
    desde: ano,
    valores: CAMPOS.map(() => limitar(s.normal(rival.nivel, 8), 5, 97)),
  }
}

/** Nomes de ave não se repetem dentro de uma espécie. */
function semRepetir(rivais: Rival[]): Rival[] {
  const vistos = new Map<string, number>()
  return rivais.map((r) => ({
    ...r,
    aves: r.aves.map((a) => {
      const base = a.nome.replace(/ [IVX]+$/, '')
      const chave = `${r.especie}:${base}`
      const n = vistos.get(chave) ?? 0
      vistos.set(chave, n + 1)
      return { ...a, nome: base + (ROMANOS[n] ?? ` ${n + 1}`) }
    }),
  }))
}

export function novaLiga(semente: string): Rival[] {
  const rivais = ESPECIES_DA_LIGA.flatMap((especie) => {
    const s = criarSorteio(semente, 'liga', especie)
    const nomes = s.embaralhar([...CRIADOUROS.filter(temLugar), ...LUGARES.flatMap((l) => CRIADOUROS.filter((c) => !temLugar(c)).map((c) => `${l} ${c}`))])
    return (['bairro', 'estadual'] as const).flatMap((divisao) => {
      const { criadouros, nivel } = DIVISOES[divisao]
      // No Bairro, uma vaga é do jogador.
      return Array.from({ length: criadouros - (divisao === 'bairro' ? 1 : 0) }, (_, i): Rival => {
        const nestor = divisao === 'bairro' && i === 0
        const base = {
          id: nestor ? `nestor-${especie}` : `${especie}-${divisao}-${i}`,
          nome: nestor ? 'Nestor Bico de Ouro' : nomes.pop()!,
          cidade: nestor ? 'Rua de baixo' : CIDADES[s.inteiro(CIDADES.length)]!,
          km: nestor ? 2 : 5 + s.inteiro(divisao === 'bairro' ? 60 : 400),
          idade: nestor ? 47 : 22 + s.inteiro(55),
          especie,
          divisao,
          nivel: nestor ? 44 : limitar(s.normal(nivel, 4), 10, 90),
        }
        const quantas = divisao === 'bairro' ? 1 + s.inteiro(2) : s.uniforme() < 0.75 ? 2 : 3
        const aves = Array.from({ length: nestor ? 1 : quantas }, (_, v) => novaAve(semente, base, 1, v))
        return { ...base, aves }
      })
    })
  })
  // O Faraó e o Barão são personagens: o nome fica, e o nível é sempre o do Nestor.
  return semRepetir(rivais).map((r) =>
    r.id.startsWith('nestor')
      ? { ...r, aves: r.aves.map((a) => ({ ...a, nome: r.especie === 'coleiro' ? 'Faraó' : 'Barão' })) }
      : r,
  )
}

export interface Inscrita {
  concorrente: Concorrente
  dono: string
}
/** Quem comparece à etapa desta semana, com o preparo do dia. */
export function rivaisDaEtapa(e: Estado, especie: Especie): Inscrita[] {
  const s = criarSorteio(e.semente, 'etapa', abs(e), especie)
  const meus = new Set(e.aves.map((a) => a.nome))
  return e.rivais
    .filter((r) => r.especie === especie && r.divisao === e.divisao[especie])
    .flatMap((r) => {
      const falta = s.uniforme() >= 0.9 && !r.id.startsWith('nestor')
      return r.aves.flatMap((a) => {
        const estados = {
          forma: limitar(s.normal(70, 12), 20, 100), energia: limitar(s.normal(85, 8), 40, 100), fogo: limitar(s.normal(70, 10), 20, 100),
        }
        const canto = limitar(s.normal(60, 10), 20, 95)
        if (falta) return []
        const atributos = Object.fromEntries(CAMPOS.map((c, i) => [c, a.valores[i]!])) as Atributos
        return [{
          dono: r.id,
          concorrente: {
            id: a.id, nome: meus.has(a.nome) ? `${a.nome} do ${r.cidade}` : a.nome,
            criador: { nome: r.nome, distanciaKm: r.km, idade: r.idade }, atributos, estados, canto,
          },
        }]
      })
    })
}

/** Soma uma etapa à tabela da espécie e marca a semana como disputada. */
export function registrarEtapa(e: Estado, especie: Especie, linhas: readonly LinhaApuracao[], inscritas: readonly Inscrita[]): Estado {
  const antes = e.tabela[especie]
  const aves = { ...antes.aves }
  const melhores: Record<string, number> = {}
  const quem = new Map(inscritas.map((i) => [i.concorrente.id, i]))
  for (const l of linhas) {
    const { dono, concorrente } = quem.get(l.aveId)!
    const a = aves[l.aveId] ?? { nome: concorrente.nome, dono, pontos: 0, etapas: 0, cantos: 0 }
    aves[l.aveId] = { ...a, pontos: a.pontos + l.pontos, etapas: a.etapas + 1, cantos: a.cantos + (l.cantosFinal ?? 0) }
    melhores[dono] = Math.max(melhores[dono] ?? 0, l.pontos)
  }
  const criadores = { ...antes.criadores }
  for (const [dono, pontos] of Object.entries(melhores)) criadores[dono] = (criadores[dono] ?? 0) + pontos
  return {
    ...e,
    tabela: { ...e.tabela, [especie]: { criadores, aves } },
    disputadas: { ...e.disputadas, [especie]: abs(e) },
  }
}

/** A etapa acontece mesmo quando o jogador não vai. */
export function etapaSemMim(e: Estado, especie: Especie): Estado {
  const inscritas = rivaisDaEtapa(e, especie)
  const entrada = { especie, semente: `${e.semente}/${abs(e)}/${especie}`, inscritos: inscritas.map((i) => i.concorrente) }
  return registrarEtapa(e, especie, simularFinal(entrada, simularClassificatoria(entrada), []).linhas, inscritas)
}

export interface LinhaRanking {
  id: string
  nome: string
  cidade: string
  pontos: number
  posicao: number
}
/** No empate o jogador fica na frente, menos quando ainda não pontuou. */
const lado = (pontos: number) => (pontos > 0 ? -1 : 1)
export function ranking(e: Estado, especie: Especie): LinhaRanking[] {
  const { criadores } = e.tabela[especie]
  return [
    { id: EU, nome: 'Criadouro do Avô', cidade: 'Seu quintal' },
    ...e.rivais.filter((r) => r.especie === especie && r.divisao === e.divisao[especie]),
  ]
    .map(({ id, nome, cidade }) => ({ id, nome, cidade, pontos: criadores[id] ?? 0 }))
    .sort((a, b) => b.pontos - a.pontos || (a.id === EU ? lado(a.pontos) : b.id === EU ? -lado(b.pontos) : a.nome.localeCompare(b.nome)))
    .map((l, i) => ({ ...l, posicao: i + 1 }))
}
export const rankingDasAves = (e: Estado, especie: Especie) =>
  Object.entries(e.tabela[especie].aves)
    .map(([id, a]) => ({ id, ...a }))
    .sort((a, b) => b.pontos - a.pontos || b.cantos - a.cantos)
export const minhaPosicao = (e: Estado, especie: Especie) => ranking(e, especie).find((l) => l.id === EU)!.posicao

export type FimDeTemporada = {
  especie: Especie
  divisao: Divisao
  posicao: number
  destino: 'sobe' | 'desce' | 'fica'
  titulos: Titulo[]
}

/** Fecha o ano: títulos, acesso, rebaixamento e renovação dos rivais. */
export function fecharLiga(e: Estado): { estado: Estado; fins: FimDeTemporada[] } {
  const fins: FimDeTemporada[] = []
  const divisao = { ...e.divisao }
  const proximoAno = e.ano + 1
  let rivais = e.rivais

  for (const especie of ESPECIES_DA_LIGA) {
    const minha = e.divisao[especie]
    const outra: Divisao = minha === 'bairro' ? 'estadual' : 'bairro'
    const s = criarSorteio(e.semente, 'virada', e.ano, especie)
    const tabela = ranking(e, especie)
    // A divisão que o jogador não vê é decidida pelo nível, com um pouco de sorte.
    const deFora = rivais
      .filter((r) => r.especie === especie && r.divisao === outra)
      .map((r) => ({ id: r.id, valor: r.nivel + s.normal(0, 6) }))
      .sort((a, b) => b.valor - a.valor)
      .map((r) => r.id)
    const ordem: Record<Divisao, string[]> = {
      bairro: minha === 'bairro' ? tabela.map((l) => l.id) : deFora,
      estadual: minha === 'estadual' ? tabela.map((l) => l.id) : deFora,
    }
    const sobem = new Set(ordem.bairro.slice(0, TROCAM))
    const descem = new Set(ordem.estadual.slice(-TROCAM))
    rivais = rivais.map((r) => {
      if (r.especie !== especie) return r
      const nova: Divisao = sobem.has(r.id) ? 'estadual' : descem.has(r.id) ? 'bairro' : r.divisao
      const alvo = DIVISOES[nova].nivel
      const passo = nova === r.divisao ? s.normal(0, 1.5) : Math.sign(alvo - r.nivel) * Math.min(10, Math.abs(alvo - r.nivel))
      // O Nestor não se acomoda: melhora um pouco todo ano.
      const nivel = limitar(r.nivel + passo + (r.id.startsWith('nestor') ? 2 : (alvo - r.nivel) * 0.1), 10, 92)
      return {
        ...r,
        divisao: nova,
        nivel,
        aves: r.aves.map((a, v) => {
          if (r.id.startsWith('nestor')) return { ...novaAve(e.semente, { ...r, nivel }, proximoAno, v), nome: a.nome }
          const cansou = proximoAno - a.desde >= 5 || s.uniforme() < 0.2
          return cansou ? novaAve(e.semente, { ...r, nivel }, proximoAno, v) : { ...a, valores: a.valores.map((x) => limitar(x + s.normal(1, 2), 5, 97)) }
        }),
      }
    })

    const eu = tabela.find((l) => l.id === EU)!
    const disputei = eu.pontos > 0
    if (!disputei && minha === 'bairro') continue
    const destino = minha === 'bairro' ? (sobem.has(EU) ? 'sobe' : 'fica') : descem.has(EU) ? 'desce' : 'fica'
    if (destino !== 'fica') divisao[especie] = outra
    const titulos: Titulo[] = []
    if (disputei && eu.posicao === 1) titulos.push({ ano: e.ano, especie, divisao: minha, tipo: 'criadouro', nome: eu.nome })
    const ave = rankingDasAves(e, especie).find((a) => a.etapas >= ETAPAS_PARA_TITULO)
    if (ave?.dono === EU) titulos.push({ ano: e.ano, especie, divisao: minha, tipo: 'ave', nome: ave.nome })
    fins.push({ especie, divisao: minha, posicao: eu.posicao, destino, titulos })
  }
  const titulos = fins.flatMap((f) => f.titulos)
  return {
    estado: {
      ...e,
      rivais: semRepetirMenosNestor(rivais),
      divisao,
      tabela: tabelaVazia(),
      titulos: [...e.titulos, ...titulos],
      reputacao: Math.min(100, e.reputacao + titulos.reduce((n, t) => n + 10 * DIVISOES[t.divisao].fama, 0)),
    },
    fins,
  }
}
function semRepetirMenosNestor(rivais: Rival[]): Rival[] {
  const nestor = new Map(rivais.filter((r) => r.id.startsWith('nestor')).map((r) => [r.id, r]))
  return semRepetir(rivais).map((r) => nestor.get(r.id) ?? r)
}
