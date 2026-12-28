/** Todos os números de equilíbrio do jogo. Ver a seção 4.2 do GDD. */
export const BALANCEAMENTO = {
  versao: 1,
  prova: {
    minutosClassificatoria: 10,
    minutosFinal: 15,
    esfriar: {
      base: 0.035,
      contagio: 0.05,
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
    cantosPorMinuto: { coleiro: 14, trinca: 11 },
    ritmo: { minimo: 0.35, ganho: 0.65 },
    quedaDeFolego: { maxima: 0.6, minutos: 15 },
    forma: { minimo: 0.7, ganho: 0.3 },
    energia: { minimo: 0.6, ganho: 0.4 },
    oscilacao: { minima: 0.05, ganho: 0.25 },
    cantosValidos: {
      coleiro: { minimo: 0.94, ganho: 0.06 },
      trinca: { minimo: 0.8, ganho: 0.2 },
    },
    minutoForte: 1.35,
    minutosDaRetaFinal: 3,
  },
} as const
