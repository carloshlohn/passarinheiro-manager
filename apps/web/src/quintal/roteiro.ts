import { idade, type Ave } from './aves.ts'
import type { Evento } from './cruza.ts'
import { mudarAve, type Estado } from './estado.ts'

export type Quem = 'avo' | 'nestor' | 'lucia' | 'portao' | 'locutor'
export const NOMES: Record<Quem, string> = {
  avo: 'Vô Tonico',
  nestor: 'Nestor Bico de Ouro',
  lucia: 'Dra. Lúcia, veterinária',
  portao: 'Desconhecido no portão',
  locutor: 'Edmilson, locutor',
}
export type Destino = 'inscricao' | 'viveiro' | 'casa' | { nascimento: string } | { ficha: string }
export interface Opcao {
  texto: string
  vai?: Fala
  /** Muda o jogo e aparece como aviso na tela. */
  efeito?: { aviso: string; aplicar: (e: Estado) => Estado }
  abre?: Destino
}
export interface Fala {
  quem: Quem
  texto: string
  opcoes: Opcao[]
}

const fala = (quem: Quem, texto: string, ...opcoes: (Opcao | string)[]): Fala => ({
  quem,
  texto,
  opcoes: (opcoes.length ? opcoes : ['Certo']).map((o) => (typeof o === 'string' ? { texto: o } : o)),
})
const estados = (id: string, campo: 'forma' | 'fogo', n: number) => (e: Estado) =>
  mudarAve(e, id, (a) => ({ ...a, estados: { ...a.estados, [campo]: Math.min(100, a.estados[campo] + n) } }))

export const avo = (texto: string, ...o: (Opcao | string)[]) => fala('avo', texto, ...o)
const lucia = (texto: string, ...o: (Opcao | string)[]) => fala('lucia', texto, ...o)

export const ABERTURA = avo('Chegou, hein? Senta aí. Minhas pernas não aguentam mais madrugada de torneio, então o quintal agora é seu.', {
  texto: 'E os passarinhos, vô?',
  vai: avo('O Faísca é cria minha, neto de campeão. A Estrela é a mãe que o bairro inteiro queria ter. E tem o Trovão, um trinca novinho.', {
    texto: 'Quando é o torneio?',
    vai: avo('Segunda semana de agosto. Até lá, abre o caderno e acerta o treino de cada um. Todo dia tem manhã e tarde.', {
      texto: 'E se eu puxar demais?',
      vai: avo('Aí ele chega cansado e esfria na estaca. Pássaro bom é pássaro descansado. Vai, dá uma volta pelo quintal.', 'Deixa comigo'),
    }),
  }),
})

const DIA_DE_RODA: Opcao = { texto: 'Vamos para a roda', abre: 'inscricao' }
/** Cenas da primeira temporada, por semana. */
const PRIMEIRO_ANO: Record<number, Fala> = {
  22: fala(
    'nestor',
    'Então o velho largou a criação na mão de aprendiz? Esse coleirinho aí não aguenta dez minutos do lado do meu Faraó.',
    { texto: 'A gente se vê na roda.', vai: avo('Boa. Resposta curta. O resto quem dá é o passarinho.') },
    {
      texto: 'Canta aí, Faísca, mostra pra ele!',
      efeito: { aviso: 'Faísca ganhou 6 de fogo', aplicar: estados('faisca', 'fogo', 6) },
      vai: fala('nestor', 'Hum. Tem voz, o danado. Vamos ver se tem fibra.', 'Vamos ver'),
    },
  ),
  23: lucia(
    'Vim ver a turma, como sempre fiz para o seu avô. Posso examinar um deles com calma. Qual você prefere?',
    { texto: 'O Faísca', efeito: { aviso: 'Faísca ganhou 8 de forma', aplicar: estados('faisca', 'forma', 8) } },
    { texto: 'O Trovão', efeito: { aviso: 'Trovão ganhou 8 de forma', aplicar: estados('trovao', 'forma', 8) } },
  ),
  24: fala(
    'portao',
    'Psiu. Sábado tem roda no sítio, sem papel e sem pergunta. O primeiro leva R$ 2.500. Nem anilha eu olho.',
    {
      texto: 'Que horas começa?',
      vai: avo('Eu ouvi isso, viu? Se o IBAMA bate lá, é multa e levam o Faísca. Ave apreendida não volta.', {
        texto: 'Tem razão, vô. Não vou.',
        vai: fala('portao', 'Você que sabe. Outra hora eu volto.'),
      }),
    },
    { texto: 'Não mexo com isso.', vai: fala('portao', 'Todo mundo diz isso no começo. Eu volto.') },
  ),
  25: avo('Semana que vem é a primeira etapa. Olha a energia de quem vai para a estaca: abaixo de 60, eu não levava.', 'Vou conferir'),
  26: avo('É hoje! Não dormi nada. A Kombi já está virada para a rua.', DIA_DE_RODA, 'Só mais uma olhada'),
  28: fala('nestor', 'Segunda etapa. Trouxe o Faraó com fome de roda. E pedi estaca perto da sua.', 'Que bom, ele aprende'),
  29: avo('Setembro! Agora o viveiro abre. Junta um macho com uma fêmea e, com sorte, em três semanas tem filhote. Mas quem namora perde fogo e não compete na semana.', {
    texto: 'Ver os casais', abre: 'viveiro',
  }, 'Vou pensar no par'),
}
const OUTROS_ANOS: Record<number, Fala> = {
  22: fala('nestor', 'Ouvi dizer que agora você cria em casa. Quero ver esses filhotes na estaca, longe da saia da mãe.', 'Vai ver em agosto'),
  29: avo('Setembro de novo. Olha a árvore antes de juntar: irmão com irmão dá filhote fraco.', { texto: 'Ver os casais', abre: 'viveiro' }, 'Depois eu vejo'),
}
export function cenaDaSemana(e: Estado, temTorneio: boolean): Fala | null {
  const cena = (e.ano === 1 ? PRIMEIRO_ANO : OUTROS_ANOS)[e.semana]
  if (cena) return cena
  if (e.semana === 48) return avo('Última etapa da temporada. Depois vem a muda, e passarinho nenhum compete trocando pena.', DIA_DE_RODA, 'Já vou')
  return temTorneio ? avo('Semana de torneio! Quem vai para a estaca?', { ...DIA_DE_RODA, texto: 'Escolher a ave' }, 'Depois eu vejo') : null
}

const NUMERO = ['', 'um', 'dois', 'três']
const eMais = (nomes: string[]) => nomes.join(', ').replace(/, ([^,]*)$/, ' e $1')
export function falaDoEvento(ev: Evento, e: Estado): Fala {
  const nome = (id: string) => [...e.aves, ...e.arquivo].find((a) => a.id === id)?.nome ?? 'a ave'
  switch (ev.tipo) {
    case 'ano':
      return avo('Fevereiro: começou a muda. Eles trocam pena, ficam quietos e a forma cai. Não adianta forçar. Em maio a gente volta a treinar.', 'Paciência, então')
    case 'aposentou':
      return avo(`${ev.nome} já cantou tudo que tinha para cantar. Vai descansar comigo na varanda. O nome fica na árvore da família.`, 'Obrigado por tudo')
    case 'ovos':
      return avo(`${nome(ev.ninhada.maeId)} botou ${NUMERO[ev.ninhada.ovos]} ovos! Agora ninguém mexe no viveiro. Daqui a duas semanas a gente sabe.`, 'Vou deixar quieto')
    case 'nasceram': {
      const n = ev.ninhada.filhotes.length
      return lucia(
        n === 1 ? 'Nasceu um filhote, e já pedindo comida! Já pode receber anilha e nome.' : `Nasceram ${NUMERO[n]} filhotes, e já pedindo comida! Já podem receber anilha e nome.`,
        { texto: n === 1 ? 'Conhecer o filhote' : 'Conhecer os filhotes', abre: { nascimento: ev.ninhada.id } },
      )
    }
    case 'gorou':
      return lucia(`Os ovos de ${nome(ev.ninhada.maeId)} não vingaram. Acontece, e ela está bem. Dá para tentar de novo quando ela descansar.`, 'Coitada')
    case 'desmamou': {
      const nomes = ev.ninhada.filhotes.map(nome)
      return avo(
        `${eMais(nomes)} ${nomes.length > 1 ? 'saíram' : 'saiu'} do ninho! Filhote canta o que escuta. Escolhe um professor bom, porque depois dos oito meses não tem conserto.`,
        { texto: 'Escolher professor', abre: { ficha: ev.ninhada.filhotes[0]! } }, 'Depois eu escolho',
      )
    }
    case 'sexo':
      return lucia(`Agora é certeza: ${ev.ave.nome} é ${ev.ave.sexo === 'macho' ? 'macho. Vamos ter voz nova no quintal!' : 'fêmea. Olho nela, que linhagem vem da mãe.'}`, 'Boa notícia')
    case 'adulta':
      return ev.ave.sexo === 'macho'
        ? avo(`${ev.ave.nome} virou adulto. Já pode treinar e ir para a estaca. Esse é cria da casa!`, { texto: 'Montar o treino', abre: { ficha: ev.ave.id } }, 'Depois eu monto')
        : avo(`${ev.ave.nome} virou adulta. Em mais um mês já pode ir para o viveiro.`)
  }
}

export function conselho(e: Estado): Fala {
  const adultas = e.aves.filter((a) => idade(a, e) >= 36)
  const cansada = adultas.find((a) => a.estados.energia < 45)
  if (cansada) return avo(`${cansada.nome} está com a energia lá embaixo. Dá uma semana de descanso, senão esfria na estaca.`)
  const aluno = e.aves.find((a: Ave) => a.professor === 'nenhum' && idade(a, e) >= 5 && idade(a, e) < 32)
  if (aluno) return avo(`${aluno.nome} está sem professor. Filhote sem aula canta de qualquer jeito, e o marcador não conta.`, { texto: 'Escolher professor', abre: { ficha: aluno.id } })
  const quente = adultas.find((a) => a.estados.fogo > 85)
  if (quente) return avo(`${quente.nome} está quente demais. Ave assim quer brigar, não quer cantar. Passeio resolve.`)
  const dicas = [
    'Quando a vizinha esfria, a sua sente. Por isso eu sempre treinei a fibra primeiro.',
    'Os últimos cinco minutos da final são de quem tem fôlego. Voadeira, meu filho.',
    'Fêmea boa vale mais que macho campeão. O campeão canta uma temporada, ela dá linhagem.',
    'Passeio acalma. Ave mansa não se assusta com torcida.',
  ]
  return avo(dicas[e.semana % dicas.length]!, 'Valeu, vô')
}
export const CACHORRO = avo('Esse é o Caramelo. Apareceu aqui em 2019 e nunca mais foi embora. Não encosta nos passarinhos, só dorme.', 'Bom menino')
