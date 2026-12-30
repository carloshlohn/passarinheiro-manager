import { criarSorteio, type Especie } from '@passarinheiro/motor'
import {
  CAMPOS, DESMAME, abs, deFora, especiesAbertas, idade, noQuintal, type Atributos, type Ave,
} from './aves.ts'
import { anotarCompra } from './casa.ts'
import { criando } from './cruza.ts'
import { FIM_DA_MUDA, reais, tirarDoQuintal, vagas, type Estado } from './estado.ts'
import type { Rival } from './liga.ts'
import { referencia } from './negocio.ts'

export type Lenda = 'geraldo' | 'sergio' | 'keko' | 'divila' | 'pescao' | 'carlos' | 'murilo'
interface Perfil {
  nome: string
  jeito: string
  especie: Especie
  /** Vaga que a lenda ocupa na liga, sempre no Nacional. */
  rival: string
  cidade: string
  estrela: string
  /** Força na liga. Sem ele, vale o nível comum das lendas. */
  nivel?: number
  /** Quanto ela pede além do valor justo. */
  margem: number
  /** Ofertas ruins que aguenta antes de ir embora. */
  paciencia: number
  falas: { chega: string; quase: string; ofende: string; cansa: string; fecha: string; naoTem: string }
}
export const LENDAS: Record<Lenda, Perfil> = {
  geraldo: {
    nome: 'Geraldo', jeito: 'Meio século de coleiro. Fala baixo, cobra o justo e lembra de cada ave que já teve.', especie: 'coleiro', rival: 'coleiro-nacional-0',
    cidade: 'Serrinha', estrela: 'Patriarca', margem: 1, paciencia: 3,
    falas: {
      chega: 'Boa tarde. Trouxe duas aves boas. Se o rolo for bom para os dois, a gente fecha. Se não for, fica o café.',
      quase: 'Está perto. Rolo bom é aquele em que ninguém volta para casa arrependido.', ofende: '{Meu filho/Minha filha}, eu crio passarinho desde antes de você nascer. Faz de novo essa conta.',
      cansa: 'Hoje não deu. Sem mágoa. Guarda o café para a próxima.', fecha: 'Negócio de palavra. Cuida bem dele, que eu cuido bem do seu.', naoTem: 'Dessa ave eu não preciso.',
    },
  },
  sergio: {
    nome: 'Sérgio', jeito: 'Vive de rolo. Sempre pede mais do que vale, e quase sempre consegue.', especie: 'trinca', rival: 'trinca-nacional-0',
    cidade: 'Campo Belo do Sul', estrela: 'Cinco Estrelas', margem: 1.15, paciencia: 4,
    falas: {
      chega: 'Olha quem apareceu! Tenho dois fenômenos aqui na Kombi. Só estou mostrando porque é você, hein?',
      quase: '{Rapaz/Moça}, falta pouquinho. Ajuda aí que eu também tenho boleto.', ofende: 'Tá me tirando? Isso aí não paga nem a gaiola!',
      cansa: 'Tenho três ligações perdidas aqui. Outro dia a gente conversa.', fecha: 'Fechou! Você me quebra, viu? Mas fechou.', naoTem: 'Essa aí eu já tenho de sobra.',
    },
  },
  keko: {
    nome: 'Keko', jeito: 'A alegria de qualquer roda. Coração mole: no rolo, sai perdendo e sai rindo.', especie: 'coleiro', rival: 'coleiro-nacional-1',
    cidade: 'Lagoinha', estrela: 'Parceiro', margem: 0.85, paciencia: 5,
    falas: {
      chega: 'Ô de casa! Trouxe pastel, guaraná e dois passarinhos. Bora fazer um rolo só pela farra?',
      quase: 'Põe mais um tiquinho aí, só para eu não apanhar em casa!', ofende: 'Hahaha! Essa foi boa. Agora fala sério.',
      cansa: 'Vou indo que o pastel esfria. Semana que vem a gente se vê na roda!', fecha: '{Fechado, meu parceiro/Fechado, minha parceira}! Dá cá um abraço!', naoTem: 'Esse não, {rapaz/moça}, esse é da sua família!',
    },
  },
  divila: {
    nome: 'Divila', jeito: 'Homem de poucas palavras. Uma oferta, duas no máximo, e acabou.', especie: 'bicudo', rival: 'bicudo-nacional-0',
    cidade: 'Rio Manso', estrela: 'Silêncio', margem: 1, paciencia: 2,
    falas: { chega: 'Dia. Rolo?', quase: 'Falta.', ofende: 'Não.', cansa: 'Já vou.', fecha: 'Feito.', naoTem: 'Essa não.' },
  },
  pescao: {
    nome: 'Pescão', jeito: 'Conta que a ave dele parou o trânsito cantando. Desconte metade e ainda sobra conversa.', especie: 'curio', rival: 'curio-nacional-0',
    cidade: 'Areia Branca', estrela: 'Tarrafa', margem: 1.05, paciencia: 3,
    falas: {
      chega: 'Esse aqui cantou duas horas sem respirar! O outro uma vez calou uma banda inteira. Juro pela minha vara de pescar!',
      quase: 'Quase, quase! É que nem peixe na beirada do barco: só falta puxar.', ofende: 'Que isso! Peixe desse tamanho eu devolvo para o rio!',
      cansa: 'A maré virou. Vou pescar, que lá pelo menos o peixe morde.', fecha: 'Fisgou! Vou contar esse rolo até no outro mundo!', naoTem: 'Esse é miúdo, solta que cresce.',
    },
  },
  carlos: {
    nome: 'Carlos Lohn', jeito: 'O nome a ser batido no trinca-ferro. Prepara em silêncio e ganha no último minuto.', especie: 'trinca', rival: 'trinca-nacional-1',
    cidade: 'Alto da Serra', estrela: 'Imbatível', nivel: 78, margem: 1.1, paciencia: 3,
    falas: {
      chega: 'Vi você na roda e gostei do que ouvi. Trouxe duas aves do meu plantel. Se a sua for boa mesmo, a gente conversa.',
      quase: 'Falta pouco. Ave que canta no último minuto custa um pouco mais.', ofende: 'Você sabe quanto tempo leva para fazer uma ave dessas? Pensa de novo.',
      cansa: 'Hoje não casou. Continua treinando, que a gente se cruza no Nacional.', fecha: 'Fechado. Mas aviso: na roda, eu não alivio para ninguém.', naoTem: 'Essa não entra no meu plantel.',
    },
  },
  murilo: {
    nome: 'Murilo Mattos', jeito: 'Conhece coleiro pelo primeiro canto. Quando ele encosta a estaca, a roda inteira olha.', especie: 'coleiro', rival: 'coleiro-nacional-2',
    cidade: 'Vale do Sol', estrela: 'Primeiro Canto', nivel: 78, margem: 1.1, paciencia: 3,
    falas: {
      chega: 'E aí! Estava de passagem e trouxe dois trunfos na gaiola. Bora ver se o seu passarinho aguenta a conversa?',
      quase: 'Quase! Capricha mais um pouquinho, que eu já estou com a mão na gaiola.', ofende: 'Essa foi de brincadeira, né? Manda uma de verdade.',
      cansa: 'Vou nessa, que amanhã tem treino cedo. Fica para a próxima!', fecha: 'Negócio fechado! Agora cuida bem, que filho de campeão não se cria de qualquer jeito.', naoTem: 'Dessa linha eu já tenho.',
    },
  },
}
export const TODAS_AS_LENDAS = Object.keys(LENDAS) as Lenda[]

export interface Visita {
  quem: Lenda
  desde: number
  paciencia: number
}
export interface EstadoDasLendas {
  visita: Visita | null
  /** Semana absoluta em que cada um apareceu pela primeira vez. */
  conheceu: Partial<Record<Lenda, number>>
  /** Rolos fechados com cada um: a amizade amacia o preço. */
  rolos: Partial<Record<Lenda, number>>
  chamouEm: number
  /** Semana absoluta em que o Keko morreu. */
  adeusKeko: number
  /** Ave que o Keko deixou, até alguém ir buscar. */
  heranca: Ave | null
}
export const semLendas = () => ({
  lendas: { visita: null, conheceu: {}, rolos: {}, chamouEm: 0, adeusKeko: 0, heranca: null } as EstadoDasLendas,
})
const comLendas = (e: Estado, f: (l: EstadoDasLendas) => Partial<EstadoDasLendas>): Estado => ({ ...e, lendas: { ...e.lendas, ...f(e.lendas) } })

/* ---------- na liga ---------- */
const NIVEL = 68
const donoDe = (id: string) => TODAS_AS_LENDAS.find((k) => LENDAS[k].rival === id)
export const ehLenda = (r: Pick<Rival, 'id'>) => !!donoDe(r.id)
/** As lendas ocupam vagas que já existem no Nacional: a liga não muda de tamanho nem de ids. */
export const porLendas = (rivais: Rival[], quais: readonly Lenda[] = TODAS_AS_LENDAS): Rival[] =>
  rivais.map((r) => {
    const k = donoDe(r.id)
    if (!k || !quais.includes(k)) return r
    const { nome, cidade, estrela, nivel = NIVEL } = LENDAS[k]
    return {
      ...r, nome, cidade, nivel,
      aves: r.aves.map((a, i) => (i ? a : { ...a, nome: estrela, valores: a.valores.map((v) => Math.min(95, Math.max(v, nivel + 6))) })),
    }
  })

/* ---------- rolo ---------- */
const SEMANAS_DE_VISITA = 2
export const ESPERA_PARA_CHAMAR = 6
const PRIMEIRA_VISITA = 48 + 24
const MACHOS = ['Capricho', 'Penacho', 'Regente', 'Farol', 'Tenor', 'Serrote', 'Marujo', 'Sereno']
const FEMEAS = ['Fita', 'Moringa', 'Candeia', 'Rendeira', 'Marola', 'Cantiga', 'Viola', 'Sereia']
export const vivas = (e: Estado) => TODAS_AS_LENDAS.filter((k) => k !== 'keko' || !e.lendas.adeusKeko)

/** As duas aves que a lenda trouxe. São as mesmas até ela ir embora. */
export function avesDoRolo(e: Estado, v: Visita): Ave[] {
  const abertas = especiesAbertas(e)
  const { especie: gosto } = LENDAS[v.quem]
  return (['macho', 'femea'] as const).map((sexo, i) => {
    const s = criarSorteio(e.semente, 'rolo', v.desde, v.quem, i)
    const especie = abertas.includes(gosto) && s.uniforme() < 0.7 ? gosto : abertas[s.inteiro(abertas.length)]!
    const potencial = {} as Atributos
    const atributos = {} as Atributos
    for (const c of CAMPOS) {
      potencial[c] = Math.round(Math.min(94, Math.max(35, s.normal(58 + 0.2 * e.reputacaoDoAno, 6))))
      atributos[c] = Math.round(potencial[c] * (0.68 + 0.22 * s.uniforme()))
    }
    const nomes = sexo === 'macho' ? MACHOS : FEMEAS
    return deFora({
      id: `rolo-${v.desde}-${v.quem}-${i}`, nome: nomes[s.inteiro(nomes.length)]!, especie, sexo, anos: 1 + s.inteiro(4),
      pai: `Do plantel do ${LENDAS[v.quem].nome}`, mae: `Do plantel do ${LENDAS[v.quem].nome}`, nota: `Veio de um rolo com o ${LENDAS[v.quem].nome}.`, potencial,
      ...(sexo === 'macho' && { atributos }), estados: { forma: 64, energia: 88, fogo: sexo === 'macho' ? 56 : 0 }, plano: ['descanso', 'descanso'],
    }, v.desde)
  })
}
/** Por que esta ave não entra em rolo, se for o caso. */
export function naoTroca(a: Ave, e: Estado): string | null {
  if (a.semRegistro) return 'Sem registro'
  if (idade(a, e) < DESMAME) return 'No ninho'
  if (a.doenca) return 'Doente'
  if (criando(a, e)) return 'Com ninhada'
  return null
}
/** Dinheiro que ela aceita voltar, no máximo: ninguém compra a sua ave inteira disfarçado de rolo. */
export const voltaMinima = (minha: Ave, e: Estado) => -Math.round(referencia(minha, e) / 20) * 10
export type Reacao = { tipo: 'fecha' } | { tipo: 'quase'; falta: number } | { tipo: 'ofende' }
/** `volta` positiva sai do bolso do jogador; negativa, do bolso da lenda. */
export function reacao(e: Estado, v: Visita, minha: Ave, dela: Ave, volta: number): Reacao {
  const amizade = 1 - 0.02 * Math.min(5, e.lendas.rolos[v.quem] ?? 0)
  const quer = referencia(dela, e) * LENDAS[v.quem].margem * amizade
  const falta = quer - referencia(minha, e) - volta
  if (falta <= 0) return { tipo: 'fecha' }
  return falta <= quer * 0.25 ? { tipo: 'quase', falta: Math.ceil(falta / 10) * 10 } : { tipo: 'ofende' }
}
/** Faz a oferta. Oferta ruim gasta a paciência; a que fecha já troca as aves e o dinheiro. */
export function proporRolo(e: Estado, minhaId: string, delaId: string, volta: number): { estado: Estado; reacao: Reacao; foiEmbora: boolean } | string {
  const v = e.lendas.visita
  const minha = e.aves.find((a) => a.id === minhaId)
  const dela = v && avesDoRolo(e, v).find((a) => a.id === delaId)
  if (!v || !minha || !dela) return 'Esse rolo não está mais de pé.'
  const motivo = naoTroca(minha, e)
  if (motivo) return `${minha.nome} não pode ir: ${motivo.toLowerCase()}.`
  if (volta > 0 && e.dinheiro < volta) return `Faltam ${reais(volta - e.dinheiro)}.`
  if (volta < voltaMinima(minha, e)) return `${LENDAS[v.quem].nome} volta no máximo ${reais(-voltaMinima(minha, e))} por ${minha.nome}.`
  const r = reacao(e, v, minha, dela, volta)
  if (r.tipo === 'fecha') {
    const s = tirarDoQuintal(e, minhaId, 'trocada')
    const trocado = { ...s, dinheiro: s.dinheiro - volta, aves: [...s.aves, { ...dela, chegou: abs(e) }] }
    return {
      reacao: r, foiEmbora: true,
      estado: anotarCompra(comLendas(trocado, (l) => ({ visita: null, rolos: { ...l.rolos, [v.quem]: (l.rolos[v.quem] ?? 0) + 1 } })), dela.nome, volta, e.dinheiro, true),
    }
  }
  const paciencia = v.paciencia - (r.tipo === 'ofende' ? 1 : 0)
  return { reacao: r, foiEmbora: paciencia <= 0, estado: comLendas(e, () => ({ visita: paciencia > 0 ? { ...v, paciencia } : null })) }
}
const receber = (e: Estado, quem: Lenda): Estado =>
  comLendas(e, (l) => ({ visita: { quem, desde: abs(e), paciencia: LENDAS[quem].paciencia }, conheceu: { [quem]: abs(e), ...l.conheceu } }))
export const podeChamar = (e: Estado) => !e.lendas.visita && (!e.lendas.chamouEm || abs(e) - e.lendas.chamouEm >= ESPERA_PARA_CHAMAR)
export function chamar(e: Estado, quem: Lenda): Estado | string {
  if (!e.lendas.conheceu[quem] || !vivas(e).includes(quem)) return 'Você ainda não tem esse telefone.'
  if (!podeChamar(e)) return 'Dê um tempo antes de ligar de novo.'
  return comLendas(receber(e, quem), () => ({ chamouEm: abs(e) }))
}

/* ---------- o adeus ao Keko ---------- */
const ANO_DO_ADEUS = 5
const SEMANA_DO_ADEUS = 35
/** Só depois de meio ano de amizade: ninguém se despede de quem não conheceu. */
const horaDoAdeus = (e: Estado) =>
  !e.lendas.adeusKeko && e.ano >= ANO_DO_ADEUS && e.semana === SEMANA_DO_ADEUS && !!e.lendas.conheceu.keko && abs(e) - e.lendas.conheceu.keko >= 24
function despedida(e: Estado): Estado {
  const s = criarSorteio(e.semente, 'heranca')
  const potencial = Object.fromEntries(CAMPOS.map((c) => [c, Math.round(Math.min(90, Math.max(62, s.normal(74, 5))))])) as Atributos
  const atributos = Object.fromEntries(CAMPOS.map((c) => [c, Math.round(potencial[c] * 0.82)])) as Atributos
  const heranca = deFora({
    id: 'heranca-keko', nome: LENDAS.keko.estrela, especie: 'coleiro', sexo: 'macho', anos: 2, pai: 'Do plantel do Keko', mae: 'Do plantel do Keko',
    nota: 'Era a ave de estimação do Keko. Ele queria que ficasse com você.', potencial, atributos,
    estados: { forma: 60, energia: 85, fogo: 50 }, plano: ['descanso', 'descanso'],
  }, abs(e))
  return {
    ...comLendas(e, (l) => ({ adeusKeko: abs(e), heranca, visita: l.visita?.quem === 'keko' ? null : l.visita })),
    rivais: e.rivais.map((r) => (r.id === LENDAS.keko.rival ? { ...r, nome: 'Família do Keko', aves: r.aves.map((a) => (a.nome === LENDAS.keko.estrela ? { ...a, nome: 'Saudade' } : a)) } : r)),
  }
}
export function buscarHeranca(e: Estado): Estado | string {
  const ave = e.lendas.heranca
  if (!ave) return 'Não tem ave esperando.'
  if (noQuintal(e).length >= vagas(e)) return 'Não cabe mais gaiola na varanda.'
  return { ...comLendas(e, () => ({ heranca: null })), aves: [...e.aves, { ...ave, chegou: abs(e) }] }
}

export type EventoDasLendas = { tipo: 'rolo'; quem: Lenda; primeira: boolean } | { tipo: 'adeusKeko' }
export function andarLendas(antes: Estado): { estado: Estado; eventos: EventoDasLendas[] } {
  let e = antes
  if (horaDoAdeus(e)) return { estado: despedida(e), eventos: [{ tipo: 'adeusKeko' }] }
  if (e.lendas.visita && abs(e) - e.lendas.visita.desde >= SEMANAS_DE_VISITA) e = comLendas(e, () => ({ visita: null }))
  // Na muda, ninguém sai de casa com passarinho.
  if (e.lendas.visita || abs(e) < PRIMEIRA_VISITA || e.semana <= FIM_DA_MUDA) return { estado: e, eventos: [] }
  const s = criarSorteio(e.semente, 'visita', abs(e))
  const novas = vivas(e).filter((k) => !e.lendas.conheceu[k])
  // O Keko é sempre o primeiro a aparecer: é ele quem apresenta o rolo.
  const quem = novas.includes('keko') ? 'keko' : s.uniforme() < 0.12 ? (novas.length && s.uniforme() < 0.6 ? novas[s.inteiro(novas.length)]! : vivas(e)[s.inteiro(vivas(e).length)]!) : null
  // Nas semanas de luto, ninguém vem fazer negócio.
  if (!quem || (e.lendas.adeusKeko && abs(e) - e.lendas.adeusKeko < 4)) return { estado: e, eventos: [] }
  return { estado: receber(e, quem), eventos: [{ tipo: 'rolo', quem, primeira: !e.lendas.conheceu[quem] }] }
}
