import {
  chanceDeVingar, criarSorteio, gerarFilhote, parentesco, sortearOvos, type Especie,
} from '@passarinheiro/motor'
import {
  ADULTA, CAMPOS, PODE_CRUZAR, abs, deMolho, desmamada, ehAdulta, emMuda, faixa, idade, noNinho, pedigreeDe,
  type Ave, type Campo,
} from './aves.ts'
import type { EventoClandestino } from './clandestina.ts'
import { mudarAve, type Estado } from './estado.ts'
import { licenciado, type EventoDoNegocio } from './negocio.ts'
import type { EventoDeSaude } from './saude.ts'
import type { EventoClassico } from './classico.ts'
import type { EventoDaCasa } from './casa.ts'
import type { EventoDasLendas } from './lendas.ts'
import type { EventoDeEspecie } from './especies.ts'
import type { EventoDaReserva } from './reserva.ts'
import type { EventoDoClube } from './clube.ts'
import type { EventoDoSitio } from './sitio.ts'
import type { EventoDaOficina } from './oficina.ts'
import type { FimDeTemporada } from './liga.ts'

export interface Ninhada {
  id: string
  ano: number
  /** Semana absoluta em que o casal se juntou. */
  inicio: number
  especie: Especie
  paiId: string
  maeId: string
  ovos: number
  filhotes: string[]
  /** Filhotes fora do registro: não contam no limite nem pagam anilha. */
  semAnilha?: true
}
export type Evento =
  | EventoDaOficina
  | EventoDoNegocio
  | EventoClandestino
  | EventoDoSitio
  | EventoDeSaude
  | EventoDoClube
  | EventoClassico
  | EventoDaReserva
  | EventoDeEspecie
  | EventoDaCasa
  | EventoDasLendas
  | { tipo: 'ano' }
  | { tipo: 'temporada'; fim: FimDeTemporada }
  | { tipo: 'proposta'; marca: string }
  | { tipo: 'contratoFalhou'; marca: string }
  | { tipo: 'aposentou'; nome: string }
  | { tipo: 'ovos'; ninhada: Ninhada }
  | { tipo: 'nasceram'; ninhada: Ninhada }
  | { tipo: 'gorou'; ninhada: Ninhada }
  | { tipo: 'desmamou'; ninhada: Ninhada }
  | { tipo: 'sexo'; ave: Ave }
  | { tipo: 'adulta'; ave: Ave }

export const ABRE_CRUZA = 29
export const FECHA_CRUZA = 46
export const NASCE = 3
const FIM = 8
/** Filhotes registrados por temporada: o amador para em 10, a licença abre até 35. */
export const limiteDeFilhotes = (e: Estado) => (licenciado(e) ? 35 : 10)
export const CUSTO_ANILHA = 20
const REVELA = { coleiro: 28, trinca: ADULTA, curio: 30, bicudo: 32, canario: 30, azulao: 32 }
const NINHADAS_POR_FEMEA = 2

export const ninhadasAtivas = (e: Estado) => e.ninhadas.filter((n) => abs(e) - n.inicio < FIM)
/** Pai com ovos no choco ou mãe com filhotes: não saem do quintal agora. */
export const criando = (a: Ave, e: Estado) =>
  noNinho(a, e) || e.ninhadas.some((n) => n.paiId === a.id && abs(e) - n.inicio <= NASCE)
export const casaisPossiveis = (e: Estado) => 1 + e.obras.viveiro.nivel
export const cruzaAberta = (e: Estado) => e.semana >= ABRE_CRUZA && e.semana <= FECHA_CRUZA

const prontaParaCruzar = (a: Ave, e: Estado) =>
  a.sexoConhecido && idade(a, e) >= PODE_CRUZAR && !emMuda(a, e) && !noNinho(a, e) && !deMolho(a, e)
export const pais = (e: Estado, sexo: Ave['sexo'], especie?: Especie) =>
  e.aves.filter((a) => a.sexo === sexo && (!especie || a.especie === especie) && prontaParaCruzar(a, e))
/** Há um casal possível agora mesmo? */
export const temCasal = (e: Estado) =>
  cruzaAberta(e) &&
  ninhadasAtivas(e).length < casaisPossiveis(e) &&
  pais(e, 'femea').some((f) => pais(e, 'macho', f.especie).length > 0)

/** O limite de filhotes registrados da temporada já foi usado? */
export const semAnilhas = (e: Estado) =>
  e.ninhadas.filter((n) => n.ano === e.ano && !n.semAnilha).reduce((s, n) => s + n.filhotes.length, 0) >= limiteDeFilhotes(e)

export function juntarCasal(e: Estado, paiId: string, maeId: string, aceitaSemAnilha = false): Estado | string {
  const pai = e.aves.find((a) => a.id === paiId)
  const mae = e.aves.find((a) => a.id === maeId)
  if (!pai || !mae || pai.sexo !== 'macho' || mae.sexo !== 'femea') return 'Escolha um macho e uma fêmea.'
  if (pai.especie !== mae.especie) return 'Só cruzam aves da mesma espécie.'
  if (!cruzaAberta(e)) return 'A cruza vai de setembro até a segunda semana de janeiro.'
  for (const a of [pai, mae]) if (!prontaParaCruzar(a, e)) return `${a.nome} não pode cruzar agora.`
  if (ninhadasAtivas(e).length >= casaisPossiveis(e)) return 'O viveiro está ocupado.'
  const doAno = e.ninhadas.filter((n) => n.ano === e.ano)
  if (doAno.filter((n) => n.maeId === maeId).length >= NINHADAS_POR_FEMEA) return `${mae.nome} já criou duas vezes nesta temporada.`
  const semAnilha = !!pai.semRegistro || !!mae.semRegistro || semAnilhas(e)
  if (semAnilha && !aceitaSemAnilha) return semAnilhas(e) ? 'O limite de filhotes registrados da temporada acabou.' : 'Filhote de ave sem registro nasce sem direito a anilha.'
  const ninhada: Ninhada = {
    id: `n${abs(e)}-${maeId}`, ano: e.ano, inicio: abs(e), especie: pai.especie, paiId, maeId, ovos: 0, filhotes: [], ...(semAnilha && { semAnilha }),
  }
  const s = mudarAve(e, paiId, (a) => ({
    ...a, namorou: abs(e), estados: { ...a.estados, fogo: Math.max(0, a.estados.fogo - 15) },
  }))
  return { ...s, ninhadas: [...e.ninhadas, ninhada] }
}

const NOMES = `Assobio Bemol Caju Dengo Estribilho Farol Gibão Harpejo Jiló Lundu Maxixe Nanquim Oitizeiro Pitanga Quilate Rojão
Sabiá Tambor Urucum Vagalume Xote Zabumba Cuíca Ganzá Moleque Pipoca Rapadura Paçoca Tapioca Cambuci`.split(/\s+/)

export function andarNinhadas(e: Estado): { estado: Estado; eventos: Evento[] } {
  let estado = e
  const eventos: Evento[] = []
  const trocar = (n: Ninhada) => {
    estado = { ...estado, ninhadas: estado.ninhadas.map((x) => (x.id === n.id ? n : x)) }
    return n
  }
  for (const n of e.ninhadas) {
    const t = abs(e) - n.inicio
    if (t === 1) {
      const ovos = sortearOvos(n.especie, criarSorteio(e.semente, 'ovos', n.id))
      eventos.push({ tipo: 'ovos', ninhada: trocar({ ...n, ovos }) })
    }
    if (t === NASCE) {
      const pedigree = pedigreeDe(e)
      const [pai, mae] = [n.paiId, n.maeId].map((id) => e.aves.find((a) => a.id === id) ?? null)
      const s = criarSorteio(e.semente, 'nascimento', n.id)
      const f = parentesco(n.paiId, n.maeId, pedigree)
      const usados = new Set([...estado.aves, ...estado.arquivo].map((a) => a.nome))
      const livres = s.embaralhar(NOMES).filter((x) => !usados.has(x))
      const novos: Ave[] = []
      for (let i = 0; pai && mae && i < n.ovos; i++) {
        if (s.uniforme() >= chanceDeVingar(f, e.obras.viveiro.nivel)) continue
        const g = gerarFilhote(
          { genesPai: pai.genes, genesMae: mae.genes, fPai: pai.consanguinidade, fMae: mae.consanguinidade, f }, s,
        )
        novos.push({
          id: `${n.id}-${i}`, nome: livres[i] ?? `Filhote ${n.id}-${i}`, especie: n.especie, sexo: g.sexo,
          sexoConhecido: false, nasc: abs(e), pai: pai.nome, mae: mae.nome, paiId: pai.id, maeId: mae.id,
          nota: n.semAnilha ? 'Nascido no quintal, sem anilha.' : 'Nascido e criado no seu quintal.', ...(n.semAnilha && { semRegistro: true as const }), ...(g.sexo === 'macho' && { atributos: g.atributos }),
          genes: g.genes, potencial: g.potencial, consanguinidade: f, canto: 30, professor: 'nenhum', estudo: 0,
          estados: { forma: 50, energia: 90, fogo: g.sexo === 'macho' ? 50 : 0 }, plano: ['descanso', 'descanso'],
        })
      }
      const pronta = trocar({ ...n, filhotes: novos.map((a) => a.id) })
      estado = { ...estado, aves: [...estado.aves, ...novos], dinheiro: estado.dinheiro - (n.semAnilha ? 0 : CUSTO_ANILHA * novos.length) }
      eventos.push({ tipo: novos.length ? 'nasceram' : 'gorou', ninhada: pronta })
    }
    if (t === FIM && n.filhotes.length) eventos.push({ tipo: 'desmamou', ninhada: n })
  }
  return { estado, eventos }
}

/** Descobre o sexo dos filhotes e recebe os que viraram adultos. */
export function crescer(e: Estado): { estado: Estado; eventos: Evento[] } {
  const eventos: Evento[] = []
  let estado = e
  for (const a of e.aves) {
    const semanas = idade(a, e)
    let nova = a
    if (!a.sexoConhecido && (a.exame || semanas >= REVELA[a.especie])) {
      nova = { ...a, sexoConhecido: true }
      delete nova.exame
      eventos.push({ tipo: 'sexo', ave: nova })
    }
    if (semanas === ADULTA && a.paiId) {
      if (a.sexo === 'macho') nova = { ...nova, plano: ['voadeira', 'passeio'] }
      eventos.push({ tipo: 'adulta', ave: nova })
      // Filho adulto diz muito sobre a mãe, e um pouco sobre o pai.
      if (a.sexo === 'macho' && a.maeId) estado = mudarAve(estado, a.maeId, (m) => ({ ...m, estudo: m.estudo + 3 }))
      estado = mudarAve(estado, a.paiId, (p) => ({ ...p, estudo: p.estudo + 1 }))
    }
    if (nova !== a) estado = mudarAve(estado, a.id, () => nova)
  }
  return { estado, eventos }
}

const PRATELEIRA: Record<string, number> = { nenhum: 40, cd: 55, campeao: 75 }
const alunos = (mestre: Ave, e: Estado) =>
  e.aves.filter((a) => a.professor === mestre.id && a.id !== mestre.id && desmamada(a, e) && !ehAdulta(a, e))
export const ensina = (a: Ave, e: Estado) => alunos(a, e).length > 0
export function qualidadeDoProfessor(aluno: Ave, e: Estado): number {
  const pronta = PRATELEIRA[aluno.professor]
  if (pronta !== undefined) return pronta
  const mestre = e.aves.find((a) => a.id === aluno.professor)
  return mestre && mestre.plano.includes('professor') && !emMuda(mestre, e) ? mestre.canto : PRATELEIRA.nenhum!
}
export const mestres = (aluno: Ave, e: Estado) =>
  e.aves.filter((a) => a.id !== aluno.id && a.especie === aluno.especie && a.sexo === 'macho' && ehAdulta(a, e))

/** Escolhe um macho do quintal como professor e reserva a tarde dele para a aula. */
export function escolherMestre(e: Estado, alunoId: string, mestreId: string): Estado {
  const s = mudarAve(e, alunoId, (a) => ({ ...a, professor: mestreId }))
  return mudarAve(s, mestreId, (m) => (m.plano.includes('professor') ? m : { ...m, plano: [m.plano[0], 'professor'] }))
}

export type Parentesco = 'nenhuma' | 'leve' | 'alta' | 'perigosa'
export function consanguinidadeDoCasal(pai: Ave, mae: Ave, e: Estado): { f: number; palavra: Parentesco } {
  const f = parentesco(pai.id, mae.id, pedigreeDe(e))
  return { f, palavra: f < 0.01 ? 'nenhuma' : f < 0.1 ? 'leve' : f < 0.2 ? 'alta' : 'perigosa' }
}
/** Previsão feita só com as faixas que o jogador vê, nunca com o valor real. */
export function previsao(pai: Ave, mae: Ave, e: Estado): Record<Campo, [number, number]> {
  const perda = 40 * consanguinidadeDoCasal(pai, mae, e).f
  const limitar = (n: number) => Math.round(Math.min(100, Math.max(1, n)))
  return Object.fromEntries(
    CAMPOS.map((c) => {
      const [a, b] = [faixa(pai, c), faixa(mae, c)]
      return [c, [limitar((a[0] + b[0]) / 2 - 8 - perda), limitar((a[1] + b[1]) / 2 + 8 - perda)]]
    }),
  ) as Record<Campo, [number, number]>
}
