import { criarSorteio } from '@passarinheiro/motor'
import { abs, nomeDaEspecie, noQuintal } from './aves.ts'
import { DIALETOS, ETAPAS_CLASSICAS } from './classico.ts'
import { ehEtapa, reais, type Estado } from './estado.ts'
import { DIVISOES, EU, SEMANA_DA_ANILHA, campeonato, especiesAbertas, ranking, rankingDasAves } from './liga.ts'
import { LENDAS } from './lendas.ts'
import { LEILOES, temLeilao } from './negocio.ts'
import { podeCopa } from './sitio.ts'

export interface Noticia {
  titulo: string
  texto: string
}
export interface Edicao {
  numero: number
  manchete: Noticia
  notas: Noticia[]
  agenda: string[]
  classificado: string
}

const CLASSIFICADOS = [
  'Vende-se gaiola usada, boa de grade e ruim de porta. Falar com Zé da Quitanda.',
  'Troco violão sem corda por comedouro com tampa.',
  'Procura-se capa de gaiola azul, esquecida na última roda. Valor sentimental.',
  'Aulas de assobio. Primeira lição grátis, a vizinhança que aguente.',
  'Perdeu-se um boné do Sítio Boa Vista. Quem achar pode ficar, estava feio.',
  'Conserto de Kombi em domicílio. Levo a Kombi e o domicílio.',
  'Alpiste novo na quitanda. Chegue cedo, que o Nestor compra tudo.',
  'Vende-se despertador. Motivo: comprei um coleiro.',
]
const CURIOSIDADES: Noticia[] = [
  { titulo: 'Silêncio também treina', texto: 'Criadores antigos defendem um dia inteiro de descanso antes da roda.' },
  { titulo: 'Filhote aprende de ouvido', texto: 'Depois do oitavo mês, o canto está formado. Professor bom é investimento.' },
  { titulo: 'Olho na anilha', texto: 'Ave sem registro não entra em torneio oficial e pode ser apreendida.' },
  { titulo: 'Mãe também conta', texto: 'Metade da genética vem dela. Fêmea de boa linhagem anda disputada.' },
]

const vez = (n: number) => (n <= 0 ? 'nesta semana' : n === 1 ? 'na semana que vem' : `em ${n} semanas`)

/** A edição da semana sai pronta da situação da carreira: nada fica guardado. */
export function jornal(e: Estado): Edicao {
  const s = criarSorteio(e.semente, 'jornal', abs(e))
  const { nome } = e.clube
  const noticias: Noticia[] = []
  const recentes = e.resultados.filter((r) => abs(e) - (r.ano * 48 + r.semana) <= 1)
  const melhor = [...recentes].sort((a, b) => (a.posicao ?? 99) - (b.posicao ?? 99))[0]
  for (const t of e.titulos.filter((x) => x.tipo === 'anilha' && x.ano === e.ano && e.semana - SEMANA_DA_ANILHA <= 1)) {
    noticias.push({ titulo: `${t.nome} leva a Anilha de Ouro`, texto: `Nascida e criada no ${nome}, a ave venceu a copa que só aceita cria da casa.` })
  }
  const canto = e.classicos.at(-1)
  if (canto && canto.posicao <= 3 && abs(e) - (canto.ano * 48 + canto.semana) <= 1) {
    noticias.push({ titulo: `${canto.ave} encanta os juízes`, texto: `Nota ${canto.nota.toFixed(2).replace('.', ',')} no canto ${DIALETOS[canto.dialeto].nome} e ${canto.posicao}° lugar para ${nome}.` })
  }
  const { reserva } = e
  if (reserva?.legado && e.titulos.some((t) => t.tipo === 'legado' && t.ano === e.ano)) {
    noticias.unshift({ titulo: 'O bicudo voltou', texto: `Mais de 60 aves livres na vereda. O trabalho começou com casais do ${nome}, e agora a mata segue sozinha.` })
  } else if (reserva?.povo) {
    noticias.push({ titulo: 'Bicudo solto na vereda', texto: `${reserva.povo === 1 ? 'Uma ave vive livre' : `São ${reserva.povo} aves livres`} na reserva, graças aos casais do ${nome}.` })
  }
  const { adeusKeko, visita } = e.lendas
  if (adeusKeko && abs(e) - adeusKeko <= 1) {
    noticias.unshift({ titulo: 'Adeus, Keko', texto: 'O coração do passarinheiro mais querido da região parou neste fim de semana. As rodas fazem um minuto de silêncio, e ninguém vai conseguir ficar quieto sem lembrar da risada dele.' })
  }
  if (visita) noticias.push({ titulo: `${LENDAS[visita.quem].nome} na cidade`, texto: `Lenda do passarinho foi vista entrando no ${nome}. Vem rolo por aí.` })
  if (e.semana <= 2) {
    const ano = e.titulos.filter((t) => t.ano === e.ano - 1)
    if (ano.length) noticias.push({ titulo: `Ano de taça para ${nome}`, texto: `Foram ${ano.length === 1 ? 'uma conquista' : `${ano.length} conquistas`} na temporada que passou.` })
  }
  if (melhor) {
    const onde = `na roda de ${nomeDaEspecie(melhor.especie)} do ${DIVISOES[melhor.divisao].nome}`
    const p = melhor.posicao
    noticias.push(
      p === 1 ? { titulo: `${melhor.ave} canta mais alto`, texto: `A ave do ${nome} venceu ${onde}. A assistência aplaudiu de pé.` }
        : p && p <= 3 ? { titulo: `${melhor.ave} sobe ao pódio`, texto: `Foi ${p}° lugar ${onde}, com ${melhor.pontos} pontos para ${nome}.` }
          : p ? { titulo: `${melhor.ave} chega à final`, texto: `Terminou em ${p}° ${onde}. Tem gente de olho.` }
            : { titulo: `${melhor.ave} para na classificatória`, texto: `Não foi o dia do ${nome} ${onde}. Tem volta.` },
    )
  }
  for (const especie of especiesAbertas(e)) {
    if (!Object.keys(e.tabela[especie].criadores).length) continue
    const linhas = ranking(e, especie)
    const lider = linhas[0]!
    const eu = linhas.find((l) => l.id === EU)!
    const ave = rankingDasAves(e, especie)[0]
    const divisao = DIVISOES[e.divisao[especie]].nome
    noticias.push({
      titulo: lider.id === EU ? `${nome} lidera entre os ${nomeDaEspecie(especie)}s` : `${lider.nome} na ponta`,
      texto: `${campeonato(especie)}, ${divisao}: ${lider.pontos} pontos na liderança${lider.id === EU ? '' : eu.pontos ? `, e ${nome} em ${eu.posicao}°` : ''}. ${ave ? `A ave da temporada, por enquanto, é ${ave.nome}.` : ''}`.trim(),
    })
    const nestor = linhas.find((l) => l.id === `nestor-${especie}`)
    if (nestor && eu.pontos && Math.abs(nestor.posicao - eu.posicao) <= 6) {
      noticias.push(nestor.posicao < eu.posicao
        ? { titulo: 'Nestor provoca', texto: `"Aprendiz tem que olhar para cima", disse Nestor, ${nestor.posicao}° entre os ${nomeDaEspecie(especie)}s.` }
        : { titulo: 'Nestor não comenta', texto: `Atrás do ${nome} na tabela, Nestor saiu do ginásio sem dar entrevista.` })
    }
  }
  const nascidos = e.ninhadas.filter((n) => n.filhotes.length && abs(e) - n.inicio >= 3 && abs(e) - n.inicio <= 5)
  if (nascidos.length) noticias.push({ titulo: `Berçário cheio no ${nome}`, texto: 'Tem filhote novo pedindo comida. A vizinhança já escolhe padrinho.' })
  const doentes = e.aves.filter((a) => a.doenca).length
  if (doentes) noticias.push({ titulo: 'Dra. Lúcia pede cuidado', texto: `Com ${doentes === 1 ? 'um caso' : `${doentes} casos`} no bairro, a veterinária lembra: tratar cedo evita sequela.` })
  noticias.push({ titulo: 'Quintal em números', texto: `${nome} tem ${noQuintal(e).length} aves e reputação ${Math.floor(e.reputacao)}.` })
  const curiosidade = CURIOSIDADES[s.inteiro(CURIOSIDADES.length)]!
  const [manchete, ...resto] = noticias.length > 1 ? noticias : [curiosidade, ...noticias]

  const agenda: string[] = []
  if (podeCopa(e)) agenda.push('Copa do Sítio: inscrições de barraca abertas.')
  const etapa = Array.from({ length: 49 - e.semana }, (_, i) => e.semana + i).find(ehEtapa)
  agenda.push(etapa ? `Próxima etapa dos campeonatos: ${vez(etapa - e.semana)}.` : 'A próxima temporada começa em agosto.')
  if (e.semana <= SEMANA_DA_ANILHA) agenda.push(`Copa Anilha de Ouro, só para cria da casa: ${vez(SEMANA_DA_ANILHA - e.semana)}.`)
  const classica = ETAPAS_CLASSICAS.find((x) => x >= e.semana)
  if (e.sitio && classica) agenda.push(`Canto clássico de curió: ${vez(classica - e.semana)}.`)
  const leilao = LEILOES.find((x) => x >= e.semana && temLeilao({ ...e, semana: x }))
  if (leilao) agenda.push(`Leilão de aves: ${vez(leilao - e.semana)}.`)
  if (e.encomendas.length) agenda.push(`Encomenda à espera na oficina: até ${reais(Math.max(...e.encomendas.map((x) => x.paga)))}.`)
  return {
    numero: abs(e) - 48, manchete: manchete!, notas: resto.slice(0, 4).concat(resto.length < 3 && manchete !== curiosidade ? [curiosidade] : []),
    agenda, classificado: CLASSIFICADOS[s.inteiro(CLASSIFICADOS.length)]!,
  }
}
