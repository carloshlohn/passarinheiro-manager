import { criarSorteio } from '@passarinheiro/motor'
import { CAMPOS, DESMAME, abs, deFora, faixa, idade, noQuintal, precoPorGeral, type Atributos, type Ave } from './aves.ts'
import { anotarCompra } from './casa.ts'
import { criando } from './cruza.ts'
import { AUGE, reais, tirarDoQuintal, vagas, type Estado } from './estado.ts'
import { especiesAbertas } from './liga.ts'
import { nivelDaMao } from './oficina.ts'

export type EventoDoNegocio =
  | { tipo: 'podeLicenca' }
  | { tipo: 'licencaPronta' }
  | { tipo: 'vendida'; nome: string; preco: number }
  | { tipo: 'leilao' }
  | { tipo: 'equipeSaiu' }
  | { tipo: 'familiaAjudou' }

/* ---------- preço ---------- */
const podios = (e: Estado, id: string | undefined) =>
  id ? e.resultados.filter((r) => r.aveId === id && r.posicao !== null && r.posicao <= 3).length : 0

/** Valor de referência, calculado só com o que o jogador vê. */
export function referencia(a: Ave, e: Estado): number {
  const potencial = CAMPOS.reduce((s, c) => s + (faixa(a, c)[0] + faixa(a, c)[1]) / 2, 0) / CAMPOS.length
  const adulta = idade(a, e) >= 36
  const atual = a.atributos && adulta ? CAMPOS.reduce((s, c) => s + a.atributos![c], 0) / CAMPOS.length : null
  const geral = atual === null ? potencial * 0.8 : (atual + potencial) / 2
  const velhice = Math.max(0.3, 1 - 0.15 * Math.max(0, Math.floor(idade(a, e) / 48) - AUGE[a.especie]))
  const nome = Math.min(2, 1 + 0.1 * podios(e, a.id) + (podios(e, a.paiId) ? 0.2 : 0))
  const saturacao = Math.max(0.5, 1 - 0.04 * e.vendasDoAno)
  return Math.max(50, Math.round((precoPorGeral(geral, a.especie) * velhice * nome * saturacao) / 10) * 10)
}

/* ---------- licença ---------- */
export const LICENCA = { reputacao: 10, preco: 5000, semanas: 8, semanal: 80 }
export const licenciado = (e: Estado) => e.licenca?.semanas === 0
export function pedirLicenca(e: Estado): Estado | string {
  if (e.licenca) return 'O pedido já foi feito.'
  if (e.reputacao < LICENCA.reputacao) return `Precisa de reputação ${LICENCA.reputacao}.`
  if (e.dinheiro < LICENCA.preco) return `Faltam ${reais(LICENCA.preco - e.dinheiro)}.`
  return { ...e, dinheiro: e.dinheiro - LICENCA.preco, licenca: { semanas: LICENCA.semanas } }
}

/* ---------- venda ---------- */
export interface Anuncio {
  aveId: string
  preco: number
}
export const PEDIDAS = [
  { nome: 'Vender rápido', fator: 0.9, chance: 0.6 },
  { nome: 'Preço justo', fator: 1.1, chance: 0.35 },
  { nome: 'Esperar o cliente certo', fator: 1.3, chance: 0.1 },
] as const
export const maximoDeAnuncios = (e: Estado) => (e.equipe.includes('vendedor') ? 4 : 2)

/** Por que esta ave não pode ser vendida, se for o caso. */
export function naoVende(a: Ave, e: Estado): string | null {
  if (a.semRegistro) return 'Ave sem registro não pode ser vendida.'
  if (!a.paiId) return 'Só se vende ave nascida no seu criadouro.'
  if (idade(a, e) < DESMAME) return 'Ainda não saiu do ninho.'
  if (a.doenca) return 'Está doente.'
  if (criando(a, e)) return 'Está com ninhada.'
  if (noQuintal(e).length <= 1) return 'É a sua última ave.'
  return null
}
export function anunciar(e: Estado, id: string, preco: number): Estado | string {
  const a = e.aves.find((x) => x.id === id)
  if (!a) return 'Essa ave já saiu do quintal.'
  if (!licenciado(e)) return 'Vender pede licença comercial.'
  const motivo = naoVende(a, e)
  if (motivo) return motivo
  if (e.anuncios.length >= maximoDeAnuncios(e)) return `Só cabem ${maximoDeAnuncios(e)} anúncios por vez.`
  return { ...e, anuncios: [...e.anuncios.filter((x) => x.aveId !== id), { aveId: id, preco }] }
}
export const retirarAnuncio = (e: Estado, id: string): Estado => ({ ...e, anuncios: e.anuncios.filter((x) => x.aveId !== id) })

/** A chance cai com o preço. O vendedor da equipe melhora em metade. */
export function chanceDeVenda(x: Anuncio, e: Estado): number {
  const a = e.aves.find((y) => y.id === x.aveId)
  if (!a || naoVende(a, e)) return 0
  const pedida = PEDIDAS.find((p) => x.preco <= referencia(a, e) * p.fator + 5)
  return pedida ? Math.min(0.85, pedida.chance * (e.equipe.includes('vendedor') ? 1.5 : 1)) : 0
}
export function vender(e: Estado, id: string, preco: number): Estado {
  return {
    ...tirarDoQuintal(e, id, 'vendida'), dinheiro: e.dinheiro + preco,
    vendasDoAno: e.vendasDoAno + 1, vendas: e.vendas + 1, reputacao: Math.min(100, e.reputacao + 0.25),
  }
}

/* ---------- equipe ---------- */
export type Papel = 'tratador' | 'treinador' | 'vendedor' | 'ajudante'
export const EQUIPE: Record<Papel, { nome: string; oficio: string; faz: string; salario: number; pede: string; pode: (e: Estado) => boolean }> = {
  tratador: {
    nome: 'Toninho', oficio: 'Tratador', faz: 'Cada ave adulta recupera 3 de energia a mais por semana.', salario: 40,
    pede: 'reputação 3', pode: (e) => e.reputacao >= 3,
  },
  ajudante: {
    nome: 'Juninho', oficio: 'Ajudante de oficina', faz: 'Adianta meia jornada na bancada toda semana, mesmo sem você.', salario: 60,
    pede: 'mão de marceneiro 2', pode: (e) => nivelDaMao(e.bancada.feito) >= 2,
  },
  treinador: {
    nome: 'Seu Lázaro', oficio: 'Treinador', faz: 'Todo treino rende 20% a mais.', salario: 80,
    pede: 'reputação 8', pode: (e) => e.reputacao >= 8,
  },
  vendedor: {
    nome: 'Marlene', oficio: 'Vendedora', faz: 'Cabem 4 anúncios, e a chance de venda sobe pela metade.', salario: 60,
    pede: 'licença comercial', pode: licenciado,
  },
}
export function contratar(e: Estado, p: Papel): Estado | string {
  if (e.equipe.includes(p)) return `${EQUIPE[p].nome} já trabalha aqui.`
  if (!EQUIPE[p].pode(e)) return `Precisa de ${EQUIPE[p].pede}.`
  if (e.dinheiro < EQUIPE[p].salario * 4) return `Tenha ao menos ${reais(EQUIPE[p].salario * 4)}, um mês de salário.`
  return { ...e, equipe: [...e.equipe, p] }
}
export const dispensarDaEquipe = (e: Estado, p: Papel): Estado => ({
  ...e, equipe: e.equipe.filter((x) => x !== p), anuncios: p === 'vendedor' ? e.anuncios.slice(0, 2) : e.anuncios,
})

/* ---------- leilão ---------- */
export const LEILOES = [14, 27, 41] as const
export const temLeilao = (e: Estado) => (LEILOES as readonly number[]).includes(e.semana) && abs(e) > 48 + 30
export interface Lote {
  ave: Ave
  inicial: number
  /** Até onde vai o rival mais interessado. Nunca aparece na tela. */
  limite: number
  rival: string
}
const NOMES = {
  macho: ['Imperador', 'Trovador', 'Diamante', 'Soberano', 'Cantador', 'Relicário'],
  femea: ['Duquesa', 'Esmeralda', 'Serenata', 'Aquarela', 'Rainha', 'Pérola'],
}
export function lotes(e: Estado): Lote[] {
  if (!temLeilao(e)) return []
  return [0, 1, 2]
    .map((i): Lote => {
      const s = criarSorteio(e.semente, 'leilao', abs(e), i)
      const abertas = especiesAbertas(e)
      const especie = abertas[s.inteiro(abertas.length)]!
      const sexo = s.uniforme() < 0.5 ? 'macho' : 'femea'
      const potencial = {} as Atributos
      const atributos = {} as Atributos
      for (const c of CAMPOS) {
        potencial[c] = Math.round(Math.min(92, Math.max(40, s.normal(60 + 0.2 * e.reputacao, 6))))
        atributos[c] = Math.round(potencial[c] * (0.65 + 0.2 * s.uniforme()))
      }
      const media = (x: Atributos) => CAMPOS.reduce((t, c) => t + x[c], 0) / CAMPOS.length
      const geral = sexo === 'macho' ? (media(potencial) + media(atributos)) / 2 : media(potencial) * 0.8
      const valor = precoPorGeral(geral, especie)
      const rivais = e.rivais.filter((r) => r.especie === especie)
      return {
        inicial: Math.round((valor * 0.5) / 50) * 50,
        limite: valor * (0.7 + 0.7 * s.uniforme()),
        rival: rivais[s.inteiro(rivais.length)]!.nome,
        ave: deFora(
          {
            id: `leilao-${abs(e)}-${i}`, nome: NOMES[sexo][(s.inteiro(2) + i * 2) % 6]!, especie, sexo, anos: 1 + s.inteiro(3),
            pai: 'De linhagem premiada', mae: 'De linhagem premiada', nota: 'Arrematado em leilão. Linhagem premiada.', potencial,
            ...(sexo === 'macho' && { atributos }), estados: { forma: 65, energia: 90, fogo: sexo === 'macho' ? 55 : 0 }, plano: ['descanso', 'descanso'],
          },
          abs(e),
        ),
      }
    })
    .filter((l) => !e.comprados.includes(l.ave.id))
}
export const proximoLance = (atual: number) => atual + Math.max(50, Math.round((atual * 0.08) / 50) * 50)
/** Resposta da sala ao lance do jogador: o novo valor do rival, ou nada se ele parou. */
export const respostaDoRival = (l: Lote, meu: number) => (proximoLance(meu) <= l.limite ? proximoLance(meu) : null)

export function arrematar(e: Estado, l: Lote, preco: number): Estado | string {
  if (e.dinheiro < preco) return `Faltam ${reais(preco - e.dinheiro)}.`
  if (noQuintal(e).length >= vagas(e)) return 'Não cabe mais gaiola na varanda.'
  return anotarCompra(
    { ...e, dinheiro: e.dinheiro - preco, aves: [...e.aves, { ...l.ave, chegou: abs(e) }], comprados: [...e.comprados, l.ave.id], arremates: e.arremates + 1 },
    l.ave.nome, preco, e.dinheiro,
  )
}
export const perderLote = (e: Estado, l: Lote): Estado => ({ ...e, comprados: [...e.comprados, l.ave.id] })

/* ---------- semana ---------- */
export function andarNegocio(e: Estado): { estado: Estado; eventos: EventoDoNegocio[] } {
  const eventos: EventoDoNegocio[] = []
  let s = e
  if (s.licenca?.semanas) {
    s = { ...s, licenca: { semanas: s.licenca.semanas - 1 } }
    if (licenciado(s)) eventos.push({ tipo: 'licencaPronta' })
  } else if (!s.licenca && s.reputacao >= LICENCA.reputacao && !s.avisos.includes('licenca')) {
    s = { ...s, avisos: [...s.avisos, 'licenca'] }
    eventos.push({ tipo: 'podeLicenca' })
  }
  for (const x of s.anuncios) {
    const ave = s.aves.find((a) => a.id === x.aveId)
    if (!ave) {
      s = retirarAnuncio(s, x.aveId)
      continue
    }
    if (criarSorteio(s.semente, 'venda', abs(s), x.aveId).uniforme() >= chanceDeVenda(x, s)) continue
    s = vender(s, x.aveId, x.preco)
    eventos.push({ tipo: 'vendida', nome: ave.nome, preco: x.preco })
  }
  if (s.dinheiro < 0) {
    if (s.equipe.length) {
      s = { ...s, equipe: [], anuncios: s.anuncios.slice(0, 2) }
      eventos.push({ tipo: 'equipeSaiu' })
    }
    s = { ...s, noVermelho: s.noVermelho + 1 }
    if (s.noVermelho >= 4) {
      s = { ...s, noVermelho: 0, dinheiro: 0, reputacao: Math.max(0, s.reputacao - 5) }
      eventos.push({ tipo: 'familiaAjudou' })
    }
  } else if (s.noVermelho) s = { ...s, noVermelho: 0 }
  if (temLeilao(s)) eventos.push({ tipo: 'leilao' })
  return { estado: s, eventos }
}
