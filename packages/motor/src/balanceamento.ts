/** Todos os números de equilíbrio do jogo. Ver a seção 4.2 do GDD. */
export const BALANCEAMENTO = {
  versao: 1,
  prova: {
    minutosClassificatoria: 10,
    minutosFinal: 15,
    esfriar: {
      base: 0.035,
      contagio: 0.05,
      /** O azulão se abala com a vizinha fria; o canário quase não liga. */
      contagioDaEspecie: { coleiro: 1, trinca: 1, curio: 1, bicudo: 1, canario: 0.6, azulao: 1.7 },
      pressao: 0.0015,
      pressaoSemVizinhas: 40,
      temperamento: 0.0008,
      fogoMinimo: 50,
      fogoBaixo: 0.003,
      fogoMaximo: 85,
      fogoAlto: 0.006,
      limites: [0.005, 0.4],
    },
    voltar: { base: 0.25, fibra: 0.005, limites: [0.25, 0.75] },
    piados: { base: 0.3, temperamento: 0.012, aviso: 3, desclassifica: 5 },
    /** Para curió, bicudo e canário, são segundos de canto por minuto. */
    cantosPorMinuto: { coleiro: 14, trinca: 11, curio: 56, bicudo: 50, canario: 53, azulao: 9 },
    segundosNoMinuto: 60,
    ritmo: { minimo: 0.35, ganho: 0.65 },
    quedaDeFolego: { maxima: 0.6, minutos: 15 },
    forma: { minimo: 0.7, ganho: 0.3 },
    energia: { minimo: 0.6, ganho: 0.4 },
    oscilacao: { minima: 0.05, ganho: 0.25 },
    cantosValidos: {
      coleiro: { minimo: 0.94, ganho: 0.06 },
      trinca: { minimo: 0.8, ganho: 0.2 },
      curio: { minimo: 0.8, ganho: 0.2 },
      bicudo: { minimo: 0.85, ganho: 0.15 },
      canario: { minimo: 0.88, ganho: 0.12 },
      azulao: { minimo: 0.8, ganho: 0.2 },
    },
    minutoForte: 1.35,
    /** O tempo varia menos que a contagem de cantos. */
    minutoForteNoTempo: 1.2,
    minutosDaRetaFinal: 3,
  },
  /** Seção 4.4 do GDD. Efeitos por turno. */
  treino: {
    taxaPrincipal: 0.045,
    taxaSecundaria: 0.015,
    muda: { forma: -5, formaMinima: 30 },
    fimDeSemana: { forma: -3, energia: 10, fogoMeta: 50, fogoVolta: 0.1 },
    atividades: {
      voadeira: { principal: 'folego', secundario: 'regularidade', forma: 4, energia: -6, fogo: 0 },
      passeio: { principal: 'temperamento', secundario: 'regularidade', forma: 2, energia: -2, fogo: -2 },
      parelha: { principal: 'fibra', secundario: 'ritmo', forma: 2, energia: -8, fogo: 5 },
      professor: { principal: null, secundario: null, forma: 0, energia: -2, fogo: 0 },
      escuta: { principal: 'ritmo', secundario: 'regularidade', forma: 0, energia: -1, fogo: 0 },
      enfemear: { principal: null, secundario: null, forma: 0, energia: -3, fogo: 8 },
      descanso: { principal: null, secundario: null, forma: 0, energia: 10, fogo: -4 },
    },
  },
  /** Seções 4.5 e 4.6 do GDD. */
  genetica: {
    desvioDosFilhos: 8.5,
    desvioDoPotencial: 5,
    perdaPorConsanguinidade: 40,
    estreia: [0.5, 0.7],
    chanceDeDoisOvos: { coleiro: 0.8, trinca: 0.6, curio: 0.8, bicudo: 0.7, canario: 0.3, azulao: 0.75 },
    vingar: { base: 0.65, porNivelDoViveiro: 0.03, consanguinidade: 0.6 },
  },
  encarte: { inicio: 30, passo: 0.08 },
} as const
