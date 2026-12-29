import { mudarAve, type Estado } from './estado.ts'

export type Quem = 'avo' | 'nestor' | 'lucia' | 'portao' | 'locutor'
export const NOMES: Record<Quem, string> = {
  avo: 'Vô Tonico',
  nestor: 'Nestor Bico de Ouro',
  lucia: 'Dra. Lúcia, veterinária',
  portao: 'Desconhecido no portão',
  locutor: 'Edmilson, locutor',
}
export interface Opcao {
  texto: string
  vai?: Fala
  /** Muda o jogo e aparece como aviso na tela. */
  efeito?: { aviso: string; aplicar: (e: Estado) => Estado }
  torneio?: true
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

/** Cena que abre cada semana, quando há uma. */
export const CENAS: Record<number, Fala> = {
  22: fala(
    'nestor',
    'Então o velho largou a criação na mão de aprendiz? Esse coleirinho aí não aguenta dez minutos do lado do meu Faraó.',
    {
      texto: 'A gente se vê na roda.',
      vai: avo('Boa. Resposta curta. O resto quem dá é o passarinho.'),
    },
    {
      texto: 'Canta aí, Faísca, mostra pra ele!',
      efeito: { aviso: 'Faísca ganhou 6 de fogo', aplicar: estados('faisca', 'fogo', 6) },
      vai: fala('nestor', 'Hum. Tem voz, o danado. Vamos ver se tem fibra.', 'Vamos ver'),
    },
  ),
  23: fala(
    'lucia',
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
        vai: fala('portao', 'Você que sabe. Ano que vem eu volto.'),
      }),
    },
    { texto: 'Não mexo com isso.', vai: fala('portao', 'Todo mundo diz isso no primeiro ano. Eu volto.') },
  ),
  25: avo('Semana que vem é a primeira etapa. Olha a energia de quem vai para a estaca: abaixo de 60, eu não levava.', 'Vou conferir'),
  26: avo('É hoje! Não dormi nada. A Kombi já está virada para a rua.', { texto: 'Vamos para a roda', torneio: true }, 'Só mais uma olhada'),
  28: fala('nestor', 'Segunda etapa. Trouxe o Faraó com fome de roda. E pedi estaca perto da sua.', 'Que bom, ele aprende'),
  48: avo('Última etapa da temporada. Depois vem a muda, e passarinho nenhum compete trocando pena.', 'Vamos fechar bonito'),
}

export function conselho(e: Estado): Fala {
  const cansada = e.aves.find((a) => a.estados.energia < 45)
  if (cansada) return avo(`${cansada.nome} está com a energia lá embaixo. Dá uma semana de descanso, senão esfria na estaca.`)
  const quente = e.aves.find((a) => a.estados.fogo > 85)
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
export const VIVEIRO = avo('Os ninhos estão prontos, mas a cruza só abre em setembro. Quando chegar a hora, a Estrela é a primeira.', 'Vou esperar')
