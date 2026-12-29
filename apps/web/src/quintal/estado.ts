import { criarSorteio, treinarSemana, type Atividade, type Concorrente, type Especie } from '@passarinheiro/motor'

type Atributos = Concorrente['atributos']

export interface Ave {
  id: string
  nome: string
  especie: Especie
  sexo: 'macho' | 'femea'
  anos: number
  pai: string
  mae: string
  nota: string
  atributos?: Atributos
  potencial: Atributos
  estados: Concorrente['estados']
  plano: [Atividade, Atividade]
}

export interface Estado {
  versao: 1
  semente: string
  /** Semana do ano, de 1 a 48. O ano começa em fevereiro. */
  semana: number
  dinheiro: number
  reputacao: number
  aves: Ave[]
  voadeira: Obra
  escuta: Obra
  resultados: { semana: number; ave: string; posicao: number | null; cantos: number; pontos: number }[]
  comprados: string[]
}
/** `semanas` conta o que falta para a obra terminar. */
type Obra = { nivel: 0 | 1; semanas: number }

export const ESPECIES: Record<Especie, string> = { coleiro: 'Coleiro', trinca: 'Trinca-ferro' }
export const MESES = ['Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro', 'Janeiro']
export const PRIMEIRA_ETAPA = 26
export const CUSTO_OBRA = 1500
export const SEMANAS_OBRA = 2
export const GANHO_OBRA = 1.25
export const VAGAS = 6
export const INSCRICAO = 50
export const PREMIOS = [600, 350, 200, 120, 80]
export const reais = (n: number) => `R$ ${n.toLocaleString('pt-BR')}`

const at = (fibra: number, ritmo: number, folego: number, regularidade: number, temperamento: number): Atributos => ({
  fibra, ritmo, folego, regularidade, temperamento,
})

export const novaCarreira = (semente: string): Estado => ({
  versao: 1,
  semente,
  semana: 21,
  dinheiro: 2500,
  reputacao: 0,
  voadeira: { nivel: 0, semanas: 0 },
  escuta: { nivel: 0, semanas: 0 },
  resultados: [],
  comprados: [],
  aves: [
    {
      id: 'faisca', nome: 'Faísca', especie: 'coleiro', sexo: 'macho', anos: 3, pai: 'Relampo', mae: 'Violeta',
      nota: 'Herança do avô. Canta bonito, mas se assusta com vizinho forte.',
      atributos: at(38, 40, 34, 36, 33), potencial: at(58, 60, 56, 52, 54),
      estados: { forma: 62, energia: 84, fogo: 58 }, plano: ['voadeira', 'passeio'],
    },
    {
      id: 'estrela', nome: 'Estrela', especie: 'coleiro', sexo: 'femea', anos: 2, pai: 'Barão da Serra', mae: 'Lua',
      nota: 'Não canta, mas carrega a melhor linhagem do quintal.',
      potencial: at(62, 58, 55, 54, 57), estados: { forma: 70, energia: 92, fogo: 0 }, plano: ['descanso', 'descanso'],
    },
    {
      id: 'trovao', nome: 'Trovão', especie: 'trinca', sexo: 'macho', anos: 1, pai: 'Sem registro', mae: 'Sem registro',
      nota: 'Novinho e manso. Se esquentar na hora certa, vai longe.',
      atributos: at(31, 35, 28, 27, 38), potencial: at(54, 63, 52, 48, 60),
      estados: { forma: 51, energia: 90, fogo: 49 }, plano: ['passeio', 'voadeira'],
    },
  ],
})

export interface Oferta {
  preco: number
  ave: Ave
}
export const OFERTAS: Oferta[] = [
  {
    preco: 980,
    ave: {
      id: 'pingo', nome: 'Pingo', especie: 'coleiro', sexo: 'macho', anos: 2, pai: 'Topázio', mae: 'Garoa',
      nota: 'Fibra boa, fôlego curto.', atributos: at(44, 36, 27, 35, 40), potencial: at(56, 50, 46, 48, 52),
      estados: { forma: 58, energia: 88, fogo: 52 }, plano: ['passeio', 'descanso'],
    },
  },
  {
    preco: 1150,
    ave: {
      id: 'aurora', nome: 'Aurora', especie: 'coleiro', sexo: 'femea', anos: 1, pai: 'Mandacaru', mae: 'Neblina',
      nota: 'Irmã de campeão estadual.', potencial: at(60, 61, 50, 52, 49),
      estados: { forma: 66, energia: 90, fogo: 0 }, plano: ['descanso', 'descanso'],
    },
  },
  {
    preco: 1890,
    ave: {
      id: 'jatoba', nome: 'Jatobá', especie: 'trinca', sexo: 'macho', anos: 3, pai: 'Cedro', mae: 'Canela',
      nota: 'Pronto para a roda. Já não cresce muito.', atributos: at(46, 45, 43, 42, 41), potencial: at(52, 51, 50, 47, 46),
      estados: { forma: 64, energia: 86, fogo: 60 }, plano: ['parelha', 'descanso'],
    },
  },
]

export const data = (semana: number) => `${MESES[Math.floor((semana - 1) / 4)]}, semana ${((semana - 1) % 4) + 1}`
export const ehEtapa = (semana: number) => semana >= PRIMEIRA_ETAPA && semana <= 48 && semana % 2 === 0
export const jaCompetiu = (e: Estado) => e.resultados.some((r) => r.semana === e.semana)
export const numeroDaEtapa = (semana: number) => (semana - PRIMEIRA_ETAPA) / 2 + 1
export function proximaEtapa(e: Estado): string {
  if (ehEtapa(e.semana) && !jaCompetiu(e)) return 'É nesta semana!'
  for (let s = e.semana + 1; s <= 48; s++) if (ehEtapa(s)) return s - e.semana === 1 ? 'Semana que vem' : `Em ${s - e.semana} semanas`
  return 'Só na próxima temporada'
}

const trato = (a: Ave) => (a.especie === 'trinca' ? 8 : 5)
export function contasDaSemana(e: Estado) {
  const linhas: [string, number][] = [
    ['Emprego', 400],
    ['Casa e criadouro', -150 - 20 * (e.voadeira.nivel + e.escuta.nivel)],
    [`Trato de ${e.aves.length} aves`, -e.aves.reduce((s, a) => s + trato(a), 0)],
  ]
  return { linhas, sobra: linhas.reduce((s, [, v]) => s + v, 0) }
}

const andar = (o: Obra): Obra => (o.semanas ? { nivel: o.semanas === 1 ? 1 : o.nivel, semanas: o.semanas - 1 } : o)

export function avancarSemana(e: Estado): Estado {
  if (e.semana >= 48) return e
  const instalacoes = {
    voadeira: e.voadeira.nivel ? GANHO_OBRA : 1,
    escuta: e.escuta.nivel ? GANHO_OBRA : 1,
  }
  return {
    ...e,
    aves: e.aves.map((a) => treinarSemana(a, a.plano, instalacoes)),
    voadeira: andar(e.voadeira),
    escuta: andar(e.escuta),
    dinheiro: e.dinheiro + contasDaSemana(e).sobra,
    reputacao: Math.max(0, e.reputacao - 0.25),
    semana: e.semana + 1,
  }
}

export const mudarAve = (e: Estado, id: string, f: (a: Ave) => Ave): Estado => ({
  ...e,
  aves: e.aves.map((a) => (a.id === id ? f(a) : a)),
})

export function comprar(e: Estado, o: Oferta): Estado | string {
  if (e.aves.length >= VAGAS) return 'Não cabe mais gaiola na varanda.'
  if (e.dinheiro < o.preco) return `Faltam ${reais(o.preco - e.dinheiro)}.`
  return { ...e, dinheiro: e.dinheiro - o.preco, aves: [...e.aves, o.ave], comprados: [...e.comprados, o.ave.id] }
}

export function comecarObra(e: Estado, qual: 'voadeira' | 'escuta'): Estado | string {
  if (e[qual].nivel || e[qual].semanas) return 'Essa obra já foi feita.'
  if (e.dinheiro < CUSTO_OBRA) return `Faltam ${reais(CUSTO_OBRA - e.dinheiro)}.`
  return { ...e, dinheiro: e.dinheiro - CUSTO_OBRA, [qual]: { nivel: 0, semanas: SEMANAS_OBRA } }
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
      resultados: [...e.resultados, { semana: e.semana, ave: nome, posicao: p, cantos: f.cantos, pontos: f.pontos }],
    },
    id,
    (a) => ({
      ...a,
      estados: {
        ...a.estados,
        energia: limitar(a.estados.energia - (f.foiFinal ? 22 : 15)),
        fogo: limitar(a.estados.fogo + (p && p <= 10 ? 6 : 0) - (f.minutosFrios >= 3 ? 6 : 0)),
      },
    }),
  )
}

/** Potencial mostrado em faixa de 24 pontos, com o valor real em posição sorteada. */
export function faixa(a: Ave, campo: keyof Atributos): [number, number] {
  const inicio = Math.round(a.potencial[campo] - criarSorteio(a.id, 'faixa', campo).uniforme() * 24)
  return [Math.max(1, inicio), Math.min(100, inicio + 24)]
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
export function carregar(): Estado | null {
  try {
    const e = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Estado | null
    return e?.versao === 1 && Array.isArray(e.aves) ? e : null
  } catch {
    return null
  }
}
