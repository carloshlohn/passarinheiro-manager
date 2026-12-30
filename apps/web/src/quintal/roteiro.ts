import { idade, nomeDaEspecie, type Ave } from './aves.ts'
import { LENDAS, type Lenda } from './lendas.ts'
import { ditoEm, responder, type Resposta } from './casa.ts'
import type { Evento } from './cruza.ts'
import { mudarAve, reais, type Estado, type Resultado } from './estado.ts'
import { DIVISOES, minhaPosicao } from './liga.ts'
import { DIALETOS } from './classico.ts'
import { SEMANA_DA_ANILHA, minhasNaAnilha } from './liga.ts'
import { DOENCAS, tratar } from './saude.ts'
import { recusarConvite, textoDoBalanco } from './clandestina.ts'
import { MODELOS, QUALIDADES, mudarFolga, textoDoPedido } from './oficina.ts'
import { MARCAS, assinar, recusar, textoDaMeta } from './patrocinio.ts'

export type Quem = 'avo' | 'nestor' | 'lucia' | 'portao' | 'locutor' | 'valdir' | 'fiscal' | 'iara' | 'renata' | Lenda
export const NOMES: Record<Quem, string> = {
  avo: 'Vô Tonico',
  nestor: 'Nestor Bico de Ouro',
  lucia: 'Dra. Lúcia, veterinária',
  portao: 'Desconhecido no portão',
  locutor: 'Edmilson, locutor',
  valdir: 'Valdir, representante',
  fiscal: 'Fiscal Moreira',
  iara: 'Iara, bióloga',
  renata: '[Renata, sua esposa/Rafael, seu marido]',
  geraldo: 'Geraldo, lenda do coleiro',
  sergio: 'Sérgio, rei do rolo',
  keko: 'Keko, alegria da roda',
  divila: 'Divila, lenda do bicudo',
  pescao: 'Pescão, lenda do curió',
  carlos: 'Carlos Lohn, o melhor do trinca',
  murilo: 'Murilo Mattos, o melhor do coleiro',
}
export type Destino = 'inscricao' | 'viveiro' | 'casa' | 'oficina' | 'mercado' | 'rolo' | 'renata' | 'vender' | 'leilao' | 'convite' | 'sitio' | 'copa' | 'bagagem' | 'saude' | 'clube' | 'jornal' | 'reserva' | 'amigos' | 'ranking' | 'metas' | 'criador' | { nascimento: string } | { ficha: string }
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
export const valdir = (texto: string) => fala('valdir', texto, 'Foi um prazer')
const lucia = (texto: string, ...o: (Opcao | string)[]) => fala('lucia', texto, ...o)

const renata = (texto: string, ...o: (Opcao | string)[]) => fala('renata', texto, ...o)
/** "achou o recibo" vira "achei o recibo": as descobertas são contadas por ela. */
const emPrimeira = (x: string) => x.replace(/^achou/, 'achei').replace(/^encontrou/, 'encontrei').replace(/^viu/, 'vi').replace(/^ouviu/, 'ouvi').replace(/^recebeu/, 'recebi')
const APRESENTA: Record<Lenda, string> = {
  keko: 'Escuta essa risada no portão! É o Keko. Se tem alegria em roda de passarinho, é por causa dele. Ele adora um rolo: você dá um, ele dá outro, e às vezes corre um dinheiro para igualar.',
  geraldo: 'Tira o chapéu, que vem chegando o Geraldo. Aprendi metade do que sei com ele. A outra metade ele não me contou.',
  sergio: 'Esse é o Sérgio. Já trocou uma bicicleta por um trinca e o trinca por um carro. Conta o dinheiro duas vezes e fica de olho.',
  divila: 'O Divila veio. Ele não fala, então presta atenção. Se ele disser não duas vezes, acabou a conversa.',
  pescao: 'Ihh, é o Pescão. O homem entende de curió como ninguém. Só não acredita em número nenhum que sair daquela boca.',
  carlos: 'Ajeita a camisa, que esse é o Carlos Lohn. O melhor de trinca que eu já vi, e olha que eu já vi muita coisa. Quem ganha dele uma vez conta para os bisnetos.',
  murilo: 'Não acredito. Murilo Mattos, no nosso quintal! No coleiro, ninguém chega perto. Presta atenção em como ele olha para a ave antes de falar qualquer coisa.',
}
/** A pergunta que a Renata faz a cada ave comprada. */
export function perguntaDaRenata(e: Estado): Fala | null {
  const p = e.casa.perguntas[0]
  if (!p || e.casa.separado) return null
  const responde = (texto: string, r: Resposta): Opcao => {
    const depois = responder(e, r).casa.confianca
    const caiu = Math.round(e.casa.confianca - depois)
    const dito = ditoEm(p, r)
    const pesou = caiu >= 9
    return {
      texto, efeito: { aviso: caiu ? `Confiança caiu ${caiu}` : '[Ela/Ele] acreditou', aplicar: (x) => responder(x, r) },
      vai: renata(
        r === 'presente' ? (p.rolo ? 'Elas por elas? Olha só, que beleza. Assim eu gosto.' : 'Presente? De quem? Ah, deixa. Que gente boa.')
          : r === 'metade' ? `${reais(dito)}... Hum. ${pesou ? 'Ainda acho muito.' : 'Está bom.'} Você está suando.`
            : pesou ? `${reais(p.preco)}?! Num passarinho?! [Obrigada/Obrigado] por falar a verdade. Mas vamos com calma, por favor.` : `${reais(p.preco)}. Tá. [Obrigada/Obrigado] por me contar.`,
        r === 'verdade' ? 'Prometo ir com calma' : 'Pois é...',
      ),
    }
  }
  return renata(
    p.rolo ? `Esse ${p.ave} aí veio no lugar do outro? E quanto você deu de volta nesse rolo?` : `Quem é ${p.ave}? Mais um? Quanto você pagou?`,
    responde(`A verdade: ${reais(p.preco)}`, 'verdade'), responde(`"Só ${reais(ditoEm(p, 'metade'))}"`, 'metade'), responde(p.rolo ? '"Foi elas por elas"' : '"Ganhei de presente"', 'presente'),
  )
}

/** Para quem já jogava antes de existir o personagem. */
export const SE_APRESENTA = avo('Engraçado: eu falo de você para todo mundo, e nunca tirei um retrato seu. Vem cá, deixa eu te ver direito.', { texto: 'Montar meu personagem', abre: 'criador' }, 'Depois, vô')

const JA_TENHO: Opcao = { texto: 'Já tenho uma carreira', abre: 'bagagem' }
export const ABERTURA = avo('Chegou, @nome? Senta aí. Minhas pernas não aguentam mais madrugada de torneio, então o quintal agora é seu.', {
  texto: 'E os passarinhos, vô?',
  vai: avo('O Faísca é cria minha, neto de campeão. A Estrela é a mãe que o bairro inteiro queria ter. E tem o Trovão, um trinca novinho.', {
    texto: 'Quando é o torneio?',
    vai: avo('Segunda semana de agosto. Até lá, abre o caderno e acerta o treino de cada um. Todo dia tem manhã e tarde.', {
      texto: 'E se eu puxar demais?',
      vai: avo('Aí ele chega cansado e esfria na estaca. Pássaro bom é pássaro descansado. Vai, dá uma volta pelo quintal.', { texto: 'Dar nome ao criadouro', abre: 'clube' }, 'Deixa comigo'),
    }),
  }),
}, JA_TENHO)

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
  26: avo('É hoje! Não dormi nada. São dois campeonatos: o Faísca canta contra coleiros, e o Trovão, contra trincas. Dá para levar os dois.', DIA_DE_RODA, 'Só mais uma olhada'),
  27: avo('Tá vendo aquela bancada? Fiz gaiola nela por trinta anos, e pagou muita conta. O fim de semana é seu: cuida dos bichos, faz um bico ou aprende a marcenaria.', {
    texto: 'Ver a oficina', abre: 'oficina',
  }, {
    texto: 'Vou fazer bico', efeito: { aviso: 'Fim de semana: fazer um bico', aplicar: (e) => mudarFolga(e, 'bico') },
  }, 'Fico com os bichos'),
  28: fala('nestor', 'Segunda etapa. Trouxe o Faraó com fome de roda. E pedi estaca perto da sua.', 'Que bom, ele aprende'),
  29: avo('Setembro! Agora o viveiro abre. Junta um macho com uma fêmea e, com sorte, em três semanas tem filhote. Mas quem namora perde fogo e não compete na semana.', {
    texto: 'Ver os casais', abre: 'viveiro',
  }, 'Vou pensar no par'),
  31: lucia('Montei um cantinho de saúde ali perto da mangueira. Ave cansada, apertada ou mal alimentada adoece. Dá uma passada lá de vez em quando.', { texto: 'Ver a enfermaria', abre: 'saude' }, '{Obrigado/Obrigada}, doutora'),
}
const OUTROS_ANOS: Record<number, Fala> = {
  22: fala('nestor', 'Ouvi dizer que agora você cria em casa. Quero ver esses filhotes na estaca, longe da saia da mãe.', 'Vai ver em agosto'),
  29: avo('Setembro de novo. Olha a árvore antes de juntar: irmão com irmão dá filhote fraco.', { texto: 'Ver os casais', abre: 'viveiro' }, 'Depois eu vejo'),
}
/** As cenas citam as três primeiras aves, que podem ter mudado de nome. */
function comNomesDeHoje<T>(x: T, e: Estado): T {
  if (typeof x === 'string') {
    return (['faisca', 'estrela', 'trovao'] as const).reduce((s: string, id, i) => {
      const atual = [...e.aves, ...e.arquivo].find((a) => a.id === id)?.nome
      return atual ? s.replaceAll(['Faísca', 'Estrela', 'Trovão'][i]!, atual) : s
    }, x) as T
  }
  if (Array.isArray(x)) return x.map((y) => comNomesDeHoje(y, e)) as T
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'quem' || k === 'abre' ? v : comNomesDeHoje(v, e)])) as T
  return x
}
export function cenaDaSemana(e: Estado, temTorneio: boolean): Fala | null {
  const cena = comNomesDeHoje((e.ano === 1 ? PRIMEIRO_ANO : OUTROS_ANOS)[e.semana], e)
  if (e.semana === SEMANA_DA_ANILHA && minhasNaAnilha(e).length) {
    return fala('locutor', 'Chegou a Copa Anilha de Ouro! Hoje só canta quem nasceu no quintal do dono. Quem criou, traz. Quem comprou, assiste.', { texto: 'Ver quem pode ir', abre: 'inscricao' }, 'Já vou')
  }
  if (cena) return cena
  if (e.semana === 48) return avo('Última etapa da temporada. Depois vem a muda, e passarinho nenhum compete trocando pena.', DIA_DE_RODA, 'Já vou')
  return temTorneio ? avo('Semana de torneio! Tem roda para cada espécie. Quem vai para a estaca?', { ...DIA_DE_RODA, texto: 'Escolher a ave' }, 'Depois eu vejo') : null
}

const ATRIBUTO = { fibra: 'fibra', ritmo: 'ritmo', folego: 'fôlego', regularidade: 'regularidade', temperamento: 'temperamento' }
const NUMERO = ['', 'um', 'dois', 'três']
const eMais = (nomes: string[]) => nomes.join(', ').replace(/, ([^,]*)$/, ' e $1')
export function falaDoEvento(ev: Evento, e: Estado): Fala {
  const nome = (id: string) => [...e.aves, ...e.arquivo].find((a) => a.id === id)?.nome ?? 'a ave'
  switch (ev.tipo) {
    case 'adoeceu': {
      const d = DOENCAS[ev.ave.doenca!.tipo]
      return lucia(
        `${ev.ave.nome} ${d.sinal}. É ${d.nome.toLowerCase()}. ${d.pega ? 'Pega nas outras, então quanto antes tratar, melhor.' : 'Não pega nas outras, mas precisa de cuidado.'}`,
        { texto: `Tratar agora, ${reais(d.custo)}`, efeito: { aviso: `${ev.ave.nome} foi para o tratamento`, aplicar: (x) => { const r = tratar(x, ev.ave.id); return typeof r === 'string' ? x : r } } },
        { texto: 'Ver a enfermaria', abre: 'saude' }, 'Vou esperar',
      )
    }
    case 'sarou':
      return lucia(`${ev.nome} está de alta! Já pode voltar à rotina, com calma.`, 'Que alívio')
    case 'sequela':
      return lucia(`${ev.nome} piorou por falta de tratamento e ficou com sequela: perdeu 4 de ${ATRIBUTO[ev.campo]}. Não deixa passar de novo, por favor.`, { texto: 'Ir à enfermaria', abre: 'saude' }, 'Entendi')
    case 'semNome':
      return avo('Todo criadouro bom tem nome e escudo, e o nosso ainda leva só o meu apelido. Já é hora de você pôr a sua marca. A Kombi está esperando a pintura.', { texto: 'Escolher nome e escudo', abre: 'clube' }, 'Está bom assim, vô')
    case 'podeClassico':
      return avo(`Semana de canto clássico! Não é briga de fibra: ${ev.ave.nome} canta sozinho por cinco minutos, e três juízes dão nota. Vale voz, melodia e canto puro, de uma terra só.`, { texto: 'Ver a apresentação', abre: 'inscricao' }, 'Depois eu vejo')
    case 'classicoFim': {
      const { dialeto, divisao, posicao, destino, campeao } = ev.fim
      return avo(
        `No canto clássico, fechamos o ${DIALETOS[dialeto].nome} em ${posicao}° no ${DIVISOES[divisao].nome}. ${campeao ? 'Somos campeões do circuito! ' : ''}${destino === 'sobe' ? 'E subimos de divisão. Lá em cima, qualquer nota estranha custa caro.' : destino === 'desce' ? 'Caímos de divisão. Canto se conserta no próximo filhote.' : 'Seguimos na mesma divisão.'}`,
        { texto: 'Ver o ranking', abre: 'ranking' }, 'Que canto bonito, vô',
      )
    }
    case 'novaEspecie':
      return ev.especie === 'canario'
        ? avo('Um amigo de Minas vai trazer canário-da-terra para a nossa feira. Ave valente, canta comprido, e cada ninhada vem cheia. Só te digo uma coisa: canário é para CANTAR. Quem põe para brigar é criminoso, e aqui não entra.', { texto: 'Ver o mercado', abre: 'mercado' }, 'Aqui não entra mesmo')
        : avo('Olha aquele azul no fio! Azulão. Canta pouco, mas canto dele vale ouro, e é ave que estranha barulho. Seu nome já chegou em quem cria. Se quiser começar, o mercado tem.', { texto: 'Ver o mercado', abre: 'mercado' }, 'Que ave bonita')
    case 'renataChega':
      return renata('Amor, combinei com seu avô: o quintal é seu, e eu dou a maior força. Só que o dinheiro é da casa. Comprou passarinho, eu quero saber quanto custou. Pode ser?', { texto: 'Combinado', vai: renata('Então está combinado. E não inventa história, que eu descubro. Eu SEMPRE descubro.', { texto: 'Como a gente está?', abre: 'renata' }, 'Pode deixar') }, 'E se for baratinho?')
    case 'descobriu': {
      const { segredo: s, como, perda } = ev
      const era = s.dito ? `Você disse ${reais(s.dito)}. Foi ${reais(s.preco)}.` : `Você disse que ${s.rolo ? 'foi elas por elas' : 'era presente'}. Foi ${reais(s.preco)}.`
      return renata(`Hoje eu ${emPrimeira(como)}. ${s.ave}. ${era} Não é o dinheiro. É você olhar na minha cara e mentir.`, `Desculpa (perdeu ${perda} de confiança)`)
    }
    case 'calou':
      return renata(`Você nem me contou do ${ev.ave}. Fui olhar o extrato [sozinha/sozinho]. Custava falar?`, 'Eu ia te contar')
    case 'desconfiada':
      return renata('Todo mês é um passarinho novo e uma conta atrasada. Eu gosto de te ver feliz, mas estou começando a me sentir [a última/o último] a saber das coisas.', { texto: 'Vou cuidar mais da gente', abre: 'renata' }, 'Vou me controlar')
    case 'ultimato':
      return renata('Senta aqui, que agora é sério. Ou você muda, ou eu vou para a casa da minha irmã. E a gente divide o que tem no banco. Não quero isso. Mas não vou ficar sendo [enganada/enganado].', { texto: 'Me diz o que eu faço', abre: 'renata' }, 'Me dá uma chance')
    case 'separou':
      return renata(
        `Fiz a minha mala. ${ev.partilha ? `Levei a minha metade: ${reais(ev.partilha)}. ` : ''}Cuida bem dos passarinhos. Espero que valham o que custaram.`,
        { texto: '[Renata/Rafael]...', vai: avo(ev.definitivo ? 'Duas vezes, {meu neto/minha neta}. Duas. Dessa vez [ela/ele] não volta, e [ela está certa/ele está certo].' : 'Deixa [ela/ele] respirar. Quem a gente ama não se segura na porta: se merece de volta. Dá um tempo e aprende com isso.', 'Eu sei, vô') },
      )
    case 'renataLiga':
      return renata('Oi. Sou eu. Fiquei sabendo de você pelo seu avô. Não estou prometendo nada. Mas se quiser conversar, com a verdade na mesa, eu escuto.', { texto: 'Quero muito', abre: 'renata' }, 'Agora não consigo')
    case 'renataVoltou':
      return renata('Trouxe a mala de volta. E um caderno novo: agora as contas do passarinho ficam aqui, na nossa letra. Sem conversinha.', 'Sem conversinha. [Bem-vinda/Bem-vindo] de volta')
    case 'rolo': {
      const { quem, primeira } = ev
      const chega = fala(quem, LENDAS[quem].falas.chega, { texto: 'Bora fazer um rolo', abre: 'rolo' }, 'Já te atendo')
      return primeira ? avo(APRESENTA[quem], { texto: 'Pode entrar!', vai: chega }) : chega
    }
    case 'adeusKeko':
      return avo('Senta, {meu neto/minha neta}. O Keko foi embora ontem. Estava na roda, rindo, contando piada, e o coração parou. Foi infarto. Não deu tempo de nada.', {
        texto: 'O Keko? Não pode ser...',
        vai: fala('geraldo', 'Quarenta anos de amizade. Hoje nenhuma gaiola saiu de casa. Fizemos um minuto de silêncio, e os passarinhos cantaram por cima. Ele ia gostar.', {
          texto: 'Ia mesmo',
          vai: avo('A família ligou. Ele deixou um pedido: que o Parceiro, a ave que dormia do lado da cama dele, ficasse com você. Está esperando lá. E olha: dor no peito não se deixa para depois. Marquei o meu cardiologista. Marca o seu.', { texto: 'Vou buscar o Parceiro', abre: 'rolo' }, 'Preciso de um tempo, vô'),
        }),
      })
    case 'podeReserva':
      return fala('iara', 'Oi! Sou a Iara, cuido de uma vereda a dois dias daqui. O bicudo sumiu de lá faz tempo. Ouvi dizer que você cria direito, com papel e família conhecida. Quer me ajudar a trazer ele de volta?', {
        texto: 'Como funciona?',
        vai: fala('iara', 'Você manda casais sem parentesco. Eles fazem exame, passam um mês no viveiro da vereda e, na época do capim maduro, a gente abre a porta e espera. Sem espantar ninguém.', { texto: 'Ver a reserva', abre: 'reserva' }, 'Vou pensar com carinho'),
      }, 'Agora não posso')
    case 'prontos':
      return fala('iara', `${ev.casais > 1 ? `${ev.casais} casais já conhecem` : 'O casal já conhece'} os sons da mata e está voando bem. É só abrir a porta. Quer vir?`, { texto: 'Ir à vereda', abre: 'reserva' }, 'Daqui a pouco')
    case 'nasceuLivre':
      return ev.primeiro
        ? fala('iara', 'Senta que é notícia boa. Achei um ninho no buriti. Tem bicudo que nasceu LIVRE na vereda, filho dos que você soltou!', { texto: 'Conta tudo!', vai: avo('Passei a vida ouvindo que passarinheiro só tira da mata. Hoje a gente devolveu. Vou mostrar para todo mundo na praça.', { texto: 'Ver a vereda', abre: 'reserva' }, 'Mostra, vô') })
        : fala('iara', `Terminou a ronda dos ninhos: ${ev.filhotes === 1 ? '1 filhote voou' : `${ev.filhotes} filhotes voaram`} este ano na vereda.`, 'Que notícia boa')
    case 'censo':
      return fala('iara', `Fechei a contagem do ano: ${ev.povo === 1 ? '1 bicudo livre' : `${ev.povo} bicudos livres`}. ${ev.capturados ? `Perdemos ${ev.capturados} para gente que captura, e isso me tira o sono.` : 'E ninguém foi capturado!'} ${ev.perdas ? `Outros ${ev.perdas} a natureza levou, faz parte.` : ''}`.trim(), { texto: 'Ver a reserva', abre: 'reserva' }, '{Obrigado/Obrigada}, Iara')
    case 'legado':
      return fala('iara', 'Contei três vezes para ter certeza. Mais de 60 bicudos livres, de famílias diferentes, fazendo ninho sem precisar da gente. Acabou o trabalho de salvar. Agora é só cuidar.', {
        texto: 'A gente conseguiu?',
        vai: avo('Conseguimos, {meu neto/minha neta}. Taça enferruja, dinheiro acaba. Mas todo ano, em setembro, vai ter bicudo cantando naquela vereda, e nenhum deles vai saber o nosso nome. É assim que tem que ser.', {
          texto: 'Escutar o canto', abre: 'reserva',
        }, '{Obrigado/Obrigada} por tudo, vô'),
      })
    case 'podeSitio':
      return avo('Lembra do sítio do seu bisavô, depois da ponte? Está à venda. Lá tem açude, ipê e espaço de verdade. E dá para criar curió e bicudo, que era o sonho dele.', { texto: 'Ver o sítio', abre: 'sitio' }, 'Um dia, vô')
    case 'copa':
      return avo('Junho chegou, e o terreiro está livre. Que tal a gente fazer a nossa Copa do Sítio? Quem organiza bem ganha dinheiro e nome.', { texto: 'Organizar a copa', abre: 'copa' }, 'Este mês ainda não')
    case 'convite':
      return fala(
        'portao',
        e.clandestinas
          ? `Psiu. Sábado tem outra. ${e.suspeita >= 35 ? 'Mas anda esperto, que teu nome está rodando por aí.' : 'O pessoal perguntou por você.'}`
          : `Psiu. Voltei. Sábado tem roda de ${nomeDaEspecie(e.convite?.especie ?? 'coleiro')} no sítio, e o primeiro leva R$ 2.500. Ninguém pede papel.`,
        { texto: 'Ouvir a proposta', abre: 'convite' },
        { texto: 'Não, {obrigado/obrigada}', efeito: { aviso: 'Convite recusado', aplicar: recusarConvite } },
      )
    case 'batidaEmCasa':
      return fala('fiscal', `Recebemos denúncia de ave sem registro neste endereço. ${textoDoBalanco(ev.balanco)}`, { texto: 'Eu entendo', vai: avo('Eu podia dizer que avisei. Mas não vou. Vamos cuidar de quem ficou.', 'Vamos, vô') })
    case 'podeLicenca':
      return avo('O pessoal já te conhece, e tem gente querendo comprar cria nossa. Mas vender sem papel é crime. Com a licença comercial, a gente vende de cabeça erguida.', { texto: 'Ver a licença', abre: 'vender' }, 'Vou juntar o dinheiro')
    case 'licencaPronta':
      return lucia('Saiu! Assinei como responsável técnica, e o criadouro agora é comercial. Pode vender o que nasce aqui e registrar até 35 filhotes por temporada.', { texto: 'Pôr uma ave à venda', abre: 'vender' }, 'Que notícia boa')
    case 'vendida':
      return avo(`${ev.nome} foi para a casa nova. O comprador pagou ${reais(ev.preco)} e prometeu mandar notícia.`, 'Boa sorte para ele')
    case 'leilao':
      return fala('locutor', 'Atenção, criadores! Leilão nesta semana, com três aves de linhagem premiada. Quem não vier, chora depois.', { texto: 'Ver os lotes', abre: 'leilao' }, 'Desta vez não')
    case 'equipeSaiu':
      return avo('Sem dinheiro para o salário, o pessoal teve que procurar outro serviço. Ninguém saiu de mal com a gente.', 'Eu chamo de volta quando der')
    case 'familiaAjudou':
      return avo('Um mês no vermelho não dá, {filho/filha}. A família se juntou e cobriu a dívida. Mas a rua inteira ficou sabendo: perdemos 5 de reputação.', 'Vou pôr a casa em ordem')
    case 'gaiolaPronta': {
      const { modelo, qualidade } = ev.gaiola
      return avo(
        `${MODELOS[modelo].nome} pronta! ${['Está honesta, sem defeito.', 'Ficou caprichada, dá gosto de ver.', 'Olha, isso é uma obra-prima. Nem eu fazia assim.'][qualidade]} Qualidade: ${QUALIDADES[qualidade].toLowerCase()}.`,
        { texto: 'Ir para a oficina', abre: 'oficina' }, 'Depois eu vejo',
      )
    }
    case 'encomenda':
      return avo(`${ev.encomenda.cliente} passou aqui com um pedido: ${textoDoPedido(ev.encomenda.pedido)}. Paga ${reais(ev.encomenda.paga)}.`, { texto: 'Ver a encomenda', abre: 'oficina' }, 'Depois eu vejo')
    case 'prazoPerdido':
      return avo(`${ev.encomenda.cliente} cansou de esperar e desistiu do pedido. Palavra dada é coisa séria: perdemos 1 de reputação.`, 'Não vai se repetir')
    case 'temporada': {
      const { especie, divisao, posicao, destino, titulos } = ev.fim
      const roda = nomeDaEspecie(especie)
      const taca = titulos.length
        ? ` ${titulos.map((t) => (t.tipo === 'ave' ? `${t.nome} é a ave do ano` : 'O título de criadouro do ano é nosso')).join(', e ')}!`
        : ''
      if (destino === 'sobe')
        return avo(
          `Fechamos o ano em ${posicao}° na roda de ${roda}. Subimos para o ${divisao === 'bairro' ? 'Estadual' : 'NACIONAL'}!${taca} Lá o nível é outro: ave melhor, viagem e prêmio de ${reais(DIVISOES[divisao === 'bairro' ? 'estadual' : 'nacional'].premios[0]!)}.`,
          'Pode esperar a gente',
        )
      if (destino === 'desce')
        return avo(`Ficamos em ${posicao}° no ${divisao === 'nacional' ? 'Nacional' : 'Estadual'} de ${roda} e caímos para o ${divisao === 'nacional' ? 'Estadual' : 'Bairro'}.${taca} Já caí três vezes. A gente treina e volta.`, 'Ano que vem a gente sobe')
      return avo(
        `A temporada de ${roda} acabou: ${posicao}° no ${{ bairro: 'Bairro', estadual: 'Estadual', nacional: 'Nacional' }[divisao]}.${taca}${divisao === 'nacional' ? ' Continuamos entre os grandes.' : ' Os 4 primeiros sobem. Ano que vem tem mais.'}`,
        'Vamos em frente',
      )
    }
    case 'proposta': {
      const m = MARCAS.find((x) => x.nome === ev.marca)!
      const opcao = (tipo: 'segura' | 'ousada'): Opcao => ({
        texto: `${textoDaMeta(m[tipo])}, bônus de ${reais(m[tipo].bonus)}`,
        efeito: { aviso: `Contrato assinado com ${m.nome}`, aplicar: (x) => assinar(x, m.nome, tipo) },
      })
      return fala(
        'valdir',
        `Bom dia! Represento ${m.nome}. Pagamos ${reais(m.semanal)} por semana até janeiro, e mais um bônus se você cumprir a meta. Qual delas você encara?`,
        opcao('segura'), opcao('ousada'),
        { texto: 'Este ano, não', efeito: { aviso: 'Proposta recusada', aplicar: recusar } },
      )
    }
    case 'contratoFalhou':
      return fala('valdir', `A meta de ${ev.marca} não saiu. Contrato encerrado, e o pessoal ficou chateado. Você perdeu 3 de reputação.`, 'Eu entendo')
    case 'ano':
      return avo('Fevereiro: começou a muda. Eles trocam pena, ficam quietos e a forma cai. Não adianta forçar. Em maio a gente volta a treinar.', 'Paciência, então')
    case 'aposentou':
      return avo(`${ev.nome} já cantou tudo que tinha para cantar. Vai descansar comigo na varanda. O nome fica na árvore da família.`, '{Obrigado/Obrigada} por tudo')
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

/** O que se ouve na volta da roda. */
export function voltaDaRoda(e: Estado, r: Resultado, nestorFoi: boolean): Fala {
  const roda = `No campeonato de ${nomeDaEspecie(r.especie)}, estamos em ${minhaPosicao(e, r.especie)}°.`
  const ver: Opcao = { texto: 'Ver o ranking', abre: 'ranking' }
  if (r.posicao === 1 && nestorFoi) return fala('nestor', `Sorte de principiante. Na próxima etapa a gente conversa.`, { texto: 'Até lá, Nestor', vai: avo(`Você viu a cara dele? ${roda}`, ver, 'Vi sim, vô') })
  if (r.posicao === 1) return avo(`Primeiro lugar${r.divisao === 'nacional' ? ' NO NACIONAL' : r.divisao === 'estadual' ? ' no Estadual' : ''}! Vou ligar para a família inteira. ${roda}`, ver, 'Liga mesmo, vô')
  if (r.posicao && r.posicao <= 10) return avo(`${r.posicao}° lugar! Tô orgulhoso. ${roda}`, ver, 'Valeu, vô')
  return avo(`Hoje não foi o dia. Descansa ele, mexe no treino e volta. ${roda}`, ver, 'Na próxima tem mais')
}

export const MUDANCA = avo('Olha isso... O açude, o ipê florido. Trouxemos tudo: as gaiolas, a oficina, até o Caramelo.', {
  texto: 'O bisavô ia gostar',
  vai: avo('Ia chorar, isso sim. Agora cabem mais 12 aves, e o mercado já tem curió e bicudo. Na roda deles, o cronômetro só corre enquanto a ave canta. Ganha quem canta mais tempo.', { texto: 'Ver o mercado', abre: 'mercado' }, 'Vamos começar'),
})
export function voltaDosCampeoes(nome: string, posicao: number | null): Fala {
  if (posicao === 1) return avo(`Eu... eu vi. ${nome}, campeão dos campeões. Setenta anos criando passarinho, e eu vi isso acontecer na nossa casa. {Obrigado/Obrigada}, {meu neto/minha neta}.`, { texto: 'É nosso, vô', vai: fala('nestor', 'Vim apertar sua mão. Do meu Faraó eu não abro mão, mas hoje o bairro inteiro é ' + nome + '.', 'Valeu, Nestor') })
  return avo(posicao && posicao <= 3 ? `Pódio entre os melhores do Brasil! ${nome} fez a assistência ficar de pé.` : `Só de estar entre os 30 melhores, ${nome} já fez história. Ano que vem a gente volta.`, 'Que dia, vô')
}

export function voltaDoClassico(nome: string, posicao: number, nota: number): Fala {
  const n = nota.toFixed(2).replace('.', ',')
  if (posicao === 1) return avo(`Nota ${n}, e o melhor canto do dia! Quando ${nome} abriu a entrada, até o vendedor de pastel parou.`, { texto: 'Ver o ranking', abre: 'ranking' }, 'Arrepiei, vô')
  if (posicao <= 3) return avo(`Nota ${n} e pódio. ${nome} canta que é uma beleza.`, 'Canta mesmo')
  return avo(`Nota ${n}, ${posicao}° lugar. Canto clássico se faz no ninho: professor bom, um dialeto só e silêncio em volta.`, 'Vou caprichar no próximo filhote')
}
export function voltaDaAnilha(nome: string, posicao: number | null): Fala {
  if (posicao === 1) return avo(`Anilha de Ouro! E ${nome} nasceu aqui, na nossa frente. Isso não se compra, se cria.`, { texto: 'Ver o jornal', abre: 'jornal' }, 'É cria da casa, vô')
  return avo(posicao && posicao <= 10 ? `${posicao}° entre as crias de todo mundo. ${nome} mostrou de que ninho saiu.` : `${nome} é novo ainda. Quem cria aprende a esperar. Ano que vem tem outra ninhada.`, 'Valeu a viagem')
}

/** O que se ouve na volta do sítio. */
export function voltaDoSitio(e: Estado, batida: boolean, posicao: number | null): Fala {
  if (batida) return avo('Senta aqui. Dinheiro a gente faz outra gaiola e ganha de novo. O que eles levam é que não tem preço. Chega disso, tá?', 'Tá bom, vô')
  if (posicao && posicao <= 3) return avo('Chegou tarde ontem. E com dinheiro que não veio do ginásio. Não vou perguntar, mas passarinho apreendido não volta, {filho/filha}.', 'Eu sei, vô')
  return avo(e.clandestinas === 1 ? 'Eu vi a lama no pneu da Kombi. Seu bisavô perdeu a melhor fêmea dele numa dessas.' : 'De novo com lama no pneu. Uma hora a sorte acaba.', 'Vou pensar nisso')
}

export function conselho(e: Estado): Fala {
  const adultas = e.aves.filter((a) => idade(a, e) >= 36)
  const cansada = adultas.find((a) => a.estados.energia < 45)
  if (cansada) return avo(`${cansada.nome} está com a energia lá embaixo. Dá uma semana de descanso, senão esfria na estaca.`)
  const doente = e.aves.find((a) => a.doenca && !a.doenca.alta)
  if (doente) return avo(`${doente.nome} não está bem. Fala com a Lúcia antes de pensar em roda.`, { texto: 'Ir à enfermaria', abre: 'saude' })
  const aluno = e.aves.find((a: Ave) => a.professor === 'nenhum' && idade(a, e) >= 5 && idade(a, e) < 32)
  if (aluno) return avo(`${aluno.nome} está sem professor. Filhote sem aula canta de qualquer jeito, e o marcador não conta.`, { texto: 'Escolher professor', abre: { ficha: aluno.id } })
  const quente = adultas.find((a) => a.estados.fogo > 85)
  if (quente) return avo(`${quente.nome} está quente demais. Ave assim quer brigar, não quer cantar. Passeio resolve.`)
  const dicas = [
    'Quando a vizinha esfria, a sua sente. Por isso eu sempre treinei a fibra primeiro.',
    'Os últimos cinco minutos da final são de quem tem fôlego. Voadeira, {meu filho/minha filha}.',
    'Fêmea boa vale mais que macho campeão. O campeão canta uma temporada, ela dá linhagem.',
    'Passeio acalma. Ave mansa não se assusta com torcida.',
  ]
  return avo(dicas[e.semana % dicas.length]!, 'Valeu, vô')
}
export const CACHORRO = avo('Esse é o Orelha. Veio da Praia Brava, em Florianópolis, onde era cão de todo mundo. Aqui ele tem sol, sombra e sossego, e nem olha para os passarinhos.', {
  texto: 'Fazer carinho', vai: avo('Olha o rabo dele! Bicho sente quem é de bem. Cachorro ou passarinho, aqui ninguém maltrata.', 'Bom menino, Orelha'),
}, 'Bom menino')
