export { BALANCEAMENTO } from './balanceamento.ts'
export { chanceDeEsfriar, simularProva, vizinhasDe, type EntradaProva } from './prova.ts'
export { placarNoMinuto, type LinhaPlacar } from './placar.ts'
export { criarSorteio, type Sorteio } from './sorteio.ts'
export type * from './tipos.ts'
export { medePorTempo } from './tipos.ts'
export {
  pontosDaPosicao,
  simularClassificatoria,
  simularFinal,
  vagasNaFinal,
  type Apuracao,
  type Classificatoria,
  type Entrada,
  type LinhaApuracao,
} from './torneio.ts'
export {
  aprenderCanto,
  chanceDeVingar,
  consanguinidade,
  gerarFilhote,
  parentesco,
  sortearOvos,
  type Filhote,
  type Pedigree,
} from './genetica.ts'
export { semanaDeMuda, treinarSemana, type Atividade, type AveEmTreino } from './treino.ts'
