import { criarSorteio, simularProva, type Concorrente, type Especie } from '@passarinheiro/motor'
import { narrar } from '../narracao/narrar.ts'
import { gerarRoda } from '../rivais/aves-ficticias.ts'
import { CAMPOS, abs, deFora, deMolho, ehAdulta, emMuda, noQuintal, precoPorGeral, type Atributos, type Ave } from './aves.ts'
import { anotarCompra } from './casa.ts'
import { lembrar, mudarAve, reais, vagas, type Estado } from './estado.ts'
import type { Prova } from './torneio.ts'

export interface Convite {
  especie: Especie
  /** Ave sem origem comprovada, quando o homem do portão traz uma. */
  oferta: { ave: Ave; preco: number } | null
}
export type EventoClandestino = { tipo: 'convite' } | { tipo: 'batidaEmCasa'; balanco: Balanco }

export const INSCRICAO = 200
export const PREMIOS = [2500, 1500, 800]
const MULTA = { registrada: 1500, semRegistro: 4000 }
const REINCIDE_EM = 48

export const suspenso = (e: Estado) => abs(e) < e.suspensoAte
export const nivelDeSuspeita = (n: number) => (n >= 60 ? 'na mira' : n >= 35 ? 'visado' : n >= 15 ? 'comentado' : 'limpo')
export const chanceDeBatida = (e: Estado) => Math.min(0.35, 0.08 + 0.0025 * e.suspeita)
export const riscoEmPalavras = (e: Estado) => {
  const c = chanceDeBatida(e)
  return c < 0.12 ? 'baixo, mas existe' : c < 0.2 ? 'de respeito' : 'alto'
}
/** Aves que aguentam a roda clandestina: aqui ninguém pede anilha. */
export const podemIrAoSitio = (e: Estado) =>
  e.convite
    ? e.aves.filter((a) => a.especie === e.convite!.especie && a.sexo === 'macho' && a.sexoConhecido && ehAdulta(a, e) && !deMolho(a, e) && !emMuda(a, e) && a.namorou !== abs(e))
    : []

export function comprarSemOrigem(e: Estado): Estado | string {
  const o = e.convite?.oferta
  if (!o) return 'A oferta já se foi.'
  if (e.dinheiro < o.preco) return `Faltam ${reais(o.preco - e.dinheiro)}.`
  if (noQuintal(e).length >= vagas(e)) return 'Não cabe mais gaiola na varanda.'
  return anotarCompra(
    { ...e, dinheiro: e.dinheiro - o.preco, aves: [...e.aves, { ...o.ave, chegou: abs(e) }], suspeita: Math.min(100, e.suspeita + 5), convite: { ...e.convite!, oferta: null } },
    o.ave.nome, o.preco, e.dinheiro,
  )
}

function novoConvite(e: Estado): Convite | null {
  if (e.ano < 2 || e.semana < 25 || e.semana > 47 || e.semana % 2 === 0 || suspenso(e)) return null
  const s = criarSorteio(e.semente, 'convite', abs(e))
  if (s.uniforme() >= 0.35) return null
  const especies = (['coleiro', 'trinca'] as const).filter((x) => e.aves.some((a) => a.especie === x && a.sexo === 'macho' && ehAdulta(a, e)))
  if (!especies.length) return null
  const especie = especies[s.inteiro(especies.length)]!
  if (s.uniforme() >= 0.4) return { especie, oferta: null }
  const potencial = {} as Atributos
  const atributos = {} as Atributos
  for (const c of CAMPOS) {
    potencial[c] = Math.round(Math.min(90, Math.max(30, s.normal(56 + 0.2 * e.reputacao, 7))))
    atributos[c] = Math.round(potencial[c] * (0.7 + 0.2 * s.uniforme()))
  }
  const media = (x: Atributos) => CAMPOS.reduce((t, c) => t + x[c], 0) / CAMPOS.length
  return {
    especie,
    oferta: {
      preco: Math.round((precoPorGeral((media(potencial) + media(atributos)) / 2, especie) * 0.5) / 10) * 10,
      ave: {
        ...deFora({
          id: `portao-${abs(e)}`, nome: ['Sombra', 'Mudo', 'Forasteiro', 'Calado', 'Breu'][s.inteiro(5)]!, especie, sexo: 'macho', anos: 1 + s.inteiro(3),
          pai: 'Sem registro', mae: 'Sem registro', nota: 'Ave sem origem comprovada.', potencial, atributos,
          estados: { forma: 60, energia: 80, fogo: 60 }, plano: ['descanso', 'descanso'],
        }, abs(e)),
        semRegistro: true,
      },
    },
  }
}

export interface Balanco {
  onde: 'roda' | 'casa'
  multa: number
  levadas: string[]
  reincidente: boolean
  perdeuLicenca: boolean
  semanas: number
}
/** Multa, apreensão, suspensão e, na segunda vez em um ano, processo. */
export function autuar(e: Estado, ids: readonly string[], onde: Balanco['onde']): { estado: Estado; balanco: Balanco } {
  const s = criarSorteio(e.semente, 'autuação', abs(e), onde)
  const presentes = e.aves.filter((a) => ids.includes(a.id))
  const levadas = presentes.filter((a) => a.semRegistro || s.uniforme() < 0.4)
  const multa = presentes.reduce((t, a) => t + (a.semRegistro ? MULTA.semRegistro : MULTA.registrada), 0)
  const reincidente = e.autuadoEm > 0 && abs(e) - e.autuadoEm <= REINCIDE_EM
  const suspensoAte = reincidente ? Math.max(abs(e) + 12, e.ano * 48 + 49) : abs(e) + 4
  const sai = new Set(levadas.map((a) => a.id))
  return {
    balanco: { onde, multa, levadas: levadas.map((a) => a.nome), reincidente, perdeuLicenca: reincidente && !!e.licenca, semanas: suspensoAte - abs(e) },
    estado: {
      ...e,
      dinheiro: e.dinheiro - multa,
      reputacao: Math.max(0, e.reputacao - (onde === 'roda' ? 15 : 10)),
      aves: e.aves.filter((a) => !sai.has(a.id)),
      anuncios: reincidente ? [] : e.anuncios.filter((x) => !sai.has(x.aveId)),
      equipe: reincidente ? e.equipe.filter((p) => p !== 'vendedor') : e.equipe,
      arquivo: [...e.arquivo, ...levadas.map((a) => lembrar(a, 'apreendida'))],
      licenca: reincidente ? null : e.licenca,
      autuadoEm: abs(e),
      suspensoAte: Math.max(e.suspensoAte, suspensoAte),
    },
  }
}

const TOTAL = 20
const MINUTOS = 15
export function montarClandestina(ave: Ave, e: Estado) {
  if (!ave.atributos) throw new Error(`${ave.nome} não compete`)
  const { especie } = ave
  const semente = `${e.semente}/${abs(e)}/sitio`
  const eu: Concorrente = {
    id: ave.id, nome: ave.nome, criador: { nome: 'Você', distanciaKm: 10, idade: 35 }, atributos: ave.atributos, estados: ave.estados, canto: ave.canto,
  }
  const outros = gerarRoda({ quantidade: TOTAL - 1, media: 42, semente }).map((a) => ({ ...a, nome: a.nome === ave.nome ? `Outro ${a.nome}` : a.nome }))
  const s = criarSorteio(semente, 'batida')
  const minutoDaBatida = s.uniforme() < chanceDeBatida(e) ? 3 + s.inteiro(12) : null
  const resultado = simularProva({ especie, minutos: MINUTOS, roda: criarSorteio(semente, 'estacas').embaralhar([eu, ...outros]), sorteio: criarSorteio(semente, 'prova') })
  const nomes = new Map([eu, ...outros].map((a) => [a.id, a.nome]))
  const falas = narrar({ ...resultado, especie, nomes, minhas: new Set([ave.id]), semente })
  const classificacao = resultado.desempenhos
    .filter((d) => !d.desclassificada)
    .map((d) => ({ id: d.aveId, cantos: d.cantos }))
    .sort((a, b) => b.cantos - a.cantos || a.id.localeCompare(b.id))
  const posicao = classificacao.findIndex((x) => x.id === ave.id) + 1 || null
  const prova: Prova = {
    titulo: 'Roda no sítio',
    minutos: minutoDaBatida ?? MINUTOS,
    previsto: MINUTOS,
    resultado,
    falas: minutoDaBatida === null ? falas : [
      ...falas.filter((f) => f.minuto < minutoDaBatida),
      { ...falas[0]!, minuto: minutoDaBatida, texto: 'Luz na porteira! É fiscalização! Ninguém sai, ninguém toca nas gaiolas!' },
    ],
  }
  return { prova, nomes, classificacao, posicao, minutoDaBatida, premio: minutoDaBatida === null && posicao ? (PREMIOS[posicao - 1] ?? 0) : 0 }
}
export type RodaClandestina = ReturnType<typeof montarClandestina>

export function fecharClandestina(antes: Estado, id: string, r: RodaClandestina): { estado: Estado; balanco: Balanco | null } {
  const ave = antes.aves.find((a) => a.id === id)!
  const e: Estado = mudarAve(
    {
      ...antes, convite: null, dinheiro: antes.dinheiro - INSCRICAO + r.premio, clandestinas: antes.clandestinas + 1,
      suspeita: Math.min(100, antes.suspeita + 10 + (ave.semRegistro ? 5 : 0)),
    },
    id,
    (a) => ({ ...a, namorou: abs(antes), estudo: a.estudo + 1, estados: { ...a.estados, energia: Math.max(0, a.estados.energia - 22) } }),
  )
  return r.minutoDaBatida === null ? { estado: e, balanco: null } : autuar(e, [id], 'roda')
}
export const recusarConvite = (e: Estado): Estado => ({ ...e, convite: null })

/** Depois que a semana vira: a poeira baixa, a fiscalização pode bater em casa e pode chegar convite. */
export function andarClandestina(antes: Estado): { estado: Estado; eventos: EventoClandestino[] } {
  let e: Estado = { ...antes, convite: null, suspeita: Math.max(0, antes.suspeita - 1) }
  const eventos: EventoClandestino[] = []
  const irregulares = e.aves.filter((a) => a.semRegistro)
  if (e.suspeita >= 35 && irregulares.length && criarSorteio(e.semente, 'batida em casa', abs(e)).uniforme() < 0.02) {
    const r = autuar(e, irregulares.map((a) => a.id), 'casa')
    e = r.estado
    eventos.push({ tipo: 'batidaEmCasa', balanco: r.balanco })
  }
  const convite = novoConvite(e)
  if (convite) {
    e = { ...e, convite }
    eventos.push({ tipo: 'convite' })
  }
  return { estado: e, eventos }
}

export function textoDoBalanco(b: Balanco): string {
  const partes = [`Multa de ${reais(b.multa)}.`]
  if (b.levadas.length) partes.push(`${b.levadas.join(' e ')} ${b.levadas.length > 1 ? 'foram levadas' : 'foi para o centro de triagem'} e não volta${b.levadas.length > 1 ? 'm' : ''}.`)
  else partes.push('Desta vez, sua ave ficou.')
  partes.push(`Fora dos torneios oficiais por ${b.semanas} semanas.`)
  if (b.reincidente) partes.push('É a segunda autuação em um ano, e virou processo.')
  if (b.perdeuLicenca) partes.push('A licença comercial foi cassada.')
  return partes.join(' ')
}
