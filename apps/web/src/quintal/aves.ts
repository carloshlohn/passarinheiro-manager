import { criarSorteio, medePorTempo, type Atividade, type Concorrente, type Especie, type Pedigree } from '@passarinheiro/motor'
import type { Evolucao } from './evolucao.ts'
import type { Estado } from './estado.ts'

const ORDEM_DE_CHEGADA: readonly Especie[] = ['coleiro', 'trinca', 'canario', 'azulao', 'curio', 'bicudo']
/** Coleiro e trinca vêm do avô, canário e azulão com a fama, curió e bicudo com o sítio. */
export const especiesAbertas = (e: Pick<Estado, 'sitio' | 'avisos'>) =>
  ORDEM_DE_CHEGADA.filter((x) => (x === 'curio' || x === 'bicudo' ? e.sitio : x === 'canario' || x === 'azulao' ? e.avisos.includes(x) : true))

export type Atributos = Concorrente['atributos']
export type Campo = keyof Atributos

export type Doenca = 'coccidiose' | 'acaro' | 'rouquidao' | 'asa'
export type Dialeto = 'praia' | 'paracambi' | 'timbira' | 'vovoviu'
export interface Ave {
  id: string
  nome: string
  especie: Especie
  sexo: 'macho' | 'femea'
  sexoConhecido: boolean
  /** Semana absoluta do nascimento. */
  nasc: number
  pai: string
  mae: string
  paiId?: string
  maeId?: string
  nota: string
  /** Valores de roda. Fêmeas não têm; no filhote macho, são os valores da estreia. */
  atributos?: Atributos
  genes: Atributos
  potencial: Atributos
  consanguinidade: number
  canto: number
  /** Só no curió: dialeto de quem veio de fora. */
  dialeto?: Dialeto
  /** Só no curió: semanas de cada dialeto ouvidas quando filhote. */
  aulas?: Partial<Record<Dialeto, number>>
  /** Dialeto do CD que o filhote escuta. */
  escola?: Dialeto
  /** Id de uma ave, ou um dos professores de prateleira. */
  professor: string
  /** Quanto já se sabe dela: estreita a faixa de potencial. */
  estudo: number
  estados: Concorrente['estados']
  plano: [Atividade, Atividade]
  /** Semana absoluta em que a muda começa. */
  muda?: number
  /** Semana absoluta em que namorou, e por isso não compete. */
  namorou?: number
  exame?: true
  /** Nunca se regulariza, e os filhotes herdam a falta de registro. */
  semRegistro?: true
  doenca?: {
    tipo: Doenca
    desde: number
    /** Semana absoluta da alta. Sem ela, a ave ainda não está em tratamento. */
    alta?: number
    sequela?: true
  }
  /** Semana absoluta em que veio de fora. */
  chegou?: number
  /** Registro do treino, só em macho adulto. */
  evolucao?: Evolucao
  /** Saiu da quarentena antes da hora. */
  solta?: true
}
/** O que fica de quem saiu do quintal: serve ao pedigree. */
export type Lembranca = Pick<Ave, 'id' | 'nome' | 'especie' | 'sexo' | 'pai' | 'mae' | 'paiId' | 'maeId' | 'consanguinidade'> & {
  destino: 'doada' | 'aposentada' | 'vendida' | 'apreendida' | 'solta' | 'trocada'
}

export const ESPECIES: Record<Especie, string> = { coleiro: 'Coleiro', trinca: 'Trinca-ferro', curio: 'Curió', bicudo: 'Bicudo', canario: 'Canário-da-terra', azulao: 'Azulão' }
/** Espécie no meio de uma frase. */
export const nomeDaEspecie = (x: Especie) => ESPECIES[x].toLowerCase()
/** Resultado como o placar mostra: cantos, ou tempo cantado no curió e no bicudo. */
export const marca = (x: Especie, n: number) => (medePorTempo(x) ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : String(n))
export const CAMPOS: readonly Campo[] = ['fibra', 'ritmo', 'folego', 'regularidade', 'temperamento']
export const DESMAME = 5
export const ADULTA = 36
export const PODE_CRUZAR = 40
const DURACAO_DA_MUDA = 8
export const CANTO_PADRAO = 60

export const abs = (e: Pick<Estado, 'ano' | 'semana'>) => e.ano * 48 + e.semana
export const idade = (a: Ave, e: Estado) => abs(e) - a.nasc
export const ehAdulta = (a: Ave, e: Estado) => idade(a, e) >= ADULTA
export const desmamada = (a: Ave, e: Estado) => idade(a, e) >= DESMAME
export const emMuda = (a: Ave, e: Estado) =>
  a.muda !== undefined && abs(e) >= a.muda && abs(e) < a.muda + DURACAO_DA_MUDA
export const QUARENTENA = 2
export const recemChegada = (a: Ave, e: Estado) => a.chegou !== undefined && abs(e) < a.chegou + QUARENTENA
export const emQuarentena = (a: Ave, e: Estado) => recemChegada(a, e) && !a.solta
/** Doente ou em quarentena: não treina, não compete e não cruza. */
export const deMolho = (a: Ave, e: Estado) => !!a.doenca || emQuarentena(a, e)
export const noNinho = (a: Ave, e: Estado) =>
  e.ninhadas.some((n) => n.maeId === a.id && abs(e) - n.inicio < 8)
export const noQuintal = (e: Estado) => e.aves.filter((a) => desmamada(a, e))
export const podeCompetir = (a: Ave, e: Estado) =>
  a.sexo === 'macho' && !a.semRegistro && !deMolho(a, e) && ehAdulta(a, e) && !emMuda(a, e) && a.namorou !== abs(e)

export function textoDaIdade(a: Ave, e: Estado): string {
  const s = idade(a, e)
  if (s < 48) return s === 1 ? '1 semana' : `${s} semanas`
  const anos = Math.floor(s / 48)
  return anos === 1 ? '1 ano' : `${anos} anos`
}
export const textoDoSexo = (a: Ave) => (!a.sexoConhecido ? 'sexo a descobrir' : a.sexo === 'macho' ? 'macho' : 'fêmea')

/** Desenho da ave: fora o trinca, o macho nasce pardo como a fêmea e só escurece adulto. */
export function arteDe(a: Ave, e: Estado): Especie | 'femea' | 'filhote' {
  if (idade(a, e) < 10) return 'filhote'
  if (a.especie === 'trinca') return 'trinca'
  return a.sexo === 'macho' && ehAdulta(a, e) ? a.especie : 'femea'
}

/** Potencial em faixa. O valor real fica numa posição sorteada, sempre dentro dela. */
export function faixa(a: Ave, campo: Campo): [number, number] {
  const largura = Math.max(8, 24 - a.estudo)
  const de = a.potencial[campo] - criarSorteio(a.id, 'faixa', campo).uniforme() * largura
  return [Math.max(1, Math.floor(de)), Math.min(100, Math.ceil(de + largura))]
}

export const pedigreeDe = (e: Estado): Pedigree =>
  new Map([...e.arquivo, ...e.aves].map((a) => [a.id, { pai: a.paiId, mae: a.maeId }]))

const at = (fibra: number, ritmo: number, folego: number, regularidade: number, temperamento: number): Atributos => ({
  fibra, ritmo, folego, regularidade, temperamento,
})
type Base = Pick<Ave, 'id' | 'nome' | 'especie' | 'sexo' | 'pai' | 'mae' | 'nota' | 'potencial' | 'estados' | 'plano'> & {
  anos: number
  atributos?: Atributos
}
/** Ave adulta que chega de fora, sem parentesco com ninguém do quintal. */
export function deFora({ anos, ...b }: Base, hoje: number): Ave {
  return {
    ...b,
    nasc: hoje - anos * 48 - 30,
    sexoConhecido: true,
    genes: b.potencial,
    consanguinidade: 0,
    canto: CANTO_PADRAO,
    professor: 'nenhum',
    estudo: 0,
  }
}

export const iniciais = (hoje: number): Ave[] =>
  ([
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
  ] satisfies Base[]).map((b) => deFora(b, hoje))

const VALOR: Record<Especie, number> = { coleiro: 1, trinca: 1.2, curio: 1.6, bicudo: 2.2, canario: 0.9, azulao: 1.4 }
/** Preço em reais para um valor geral de 0 a 100. */
export const precoPorGeral = (geral: number, especie: Especie) => 60 * 1.07 ** geral * VALOR[especie]

export interface Oferta {
  preco: number
  ave: Ave
}
const PRIMEIRO_ANO: { preco: number; base: Base }[] = [
  {
    preco: 980,
    base: {
      id: 'pingo', nome: 'Pingo', especie: 'coleiro', sexo: 'macho', anos: 2, pai: 'Topázio', mae: 'Garoa',
      nota: 'Fibra boa, fôlego curto.', atributos: at(44, 36, 27, 35, 40), potencial: at(56, 50, 46, 48, 52),
      estados: { forma: 58, energia: 88, fogo: 52 }, plano: ['passeio', 'descanso'],
    },
  },
  {
    preco: 1150,
    base: {
      id: 'aurora', nome: 'Aurora', especie: 'coleiro', sexo: 'femea', anos: 1, pai: 'Mandacaru', mae: 'Neblina',
      nota: 'Irmã de campeão estadual.', potencial: at(60, 61, 50, 52, 49),
      estados: { forma: 66, energia: 90, fogo: 0 }, plano: ['descanso', 'descanso'],
    },
  },
  {
    preco: 1890,
    base: {
      id: 'jatoba', nome: 'Jatobá', especie: 'trinca', sexo: 'macho', anos: 3, pai: 'Cedro', mae: 'Canela',
      nota: 'Pronto para a roda. Já não cresce muito.', atributos: at(46, 45, 43, 42, 41), potencial: at(52, 51, 50, 47, 46),
      estados: { forma: 64, energia: 86, fogo: 60 }, plano: ['parelha', 'descanso'],
    },
  },
  {
    preco: 1240,
    base: {
      id: 'jurema', nome: 'Jurema', especie: 'trinca', sexo: 'femea', anos: 2, pai: 'Umbuzeiro', mae: 'Aroeira',
      nota: 'Mansa e boa mãe. Par certo para um trinca novo.', potencial: at(57, 59, 54, 52, 56),
      estados: { forma: 65, energia: 90, fogo: 0 }, plano: ['descanso', 'descanso'],
    },
  },
]
const MACHOS = ['Corisco', 'Violeiro', 'Sabre', 'Topázio', 'Fandango', 'Seresteiro', 'Cometa', 'Baião']
const FEMEAS = ['Garoa', 'Neblina', 'Canela', 'Graúna', 'Pimenta', 'Cascata', 'Brisa', 'Alvorada']

/** O mural se renova a cada três meses, e a qualidade acompanha a reputação do começo dela. */
export function ofertas(e: Estado): Oferta[] {
  const trimestre = Math.floor((e.semana - 1) / 12)
  const hoje = e.ano * 48 + 1 + (e.ano === 1 ? 0 : trimestre * 12)
  const todas =
    e.ano === 1
      ? PRIMEIRO_ANO.map(({ preco, base }) => ({ preco, ave: deFora(base, hoje) }))
      : especiesAbertas(e).flatMap((especie) =>
          (['macho', 'femea'] as const).map((sexo): Oferta => {
            const s = criarSorteio(e.semente, 'mural', e.ano, trimestre, especie, sexo)
            const sortear = (m: number, d: number) => Math.round(Math.min(90, Math.max(20, s.normal(m, d))))
            const potencial = {} as Atributos
            const atributos = {} as Atributos
            for (const c of CAMPOS) {
              potencial[c] = sortear(50 + 0.2 * e.reputacaoDoAno, 7)
              atributos[c] = Math.round(potencial[c] * (0.65 + 0.25 * s.uniforme()))
            }
            const geral = CAMPOS.reduce((t, c) => t + potencial[c], 0) / 5
            const estimado = sexo === 'macho' ? (geral + CAMPOS.reduce((t, c) => t + atributos[c], 0) / 5) / 2 : geral * 0.8
            const nomes = sexo === 'macho' ? MACHOS : FEMEAS
            return {
              preco: Math.round(precoPorGeral(estimado, especie) / 10) * 10,
              ave: deFora(
                {
                  id: `mural-${e.ano}-${trimestre}-${especie}-${sexo}`, nome: nomes[s.inteiro(nomes.length)]!, especie, sexo,
                  anos: 1 + s.inteiro(3), pai: 'De outro criadouro', mae: 'De outro criadouro',
                  nota: 'Anilha e nota em dia.', potencial, ...(sexo === 'macho' && { atributos }),
                  estados: { forma: 60, energia: 88, fogo: sexo === 'macho' ? 52 : 0 }, plano: ['descanso', 'descanso'],
                },
                hoje,
              ),
            }
          }),
        )
  return todas.filter((o) => !e.comprados.includes(o.ave.id))
}
