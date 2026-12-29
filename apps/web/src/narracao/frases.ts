import type { Evento } from '@passarinheiro/motor'

/** Os nomes de ave podem ser de qualquer gênero: evite adjetivos que concordem. */
/** Curió e bicudo: o cronômetro conta segundos de canto. */
export const MINUTO_FORTE_NO_TEMPO: readonly string[] = [
  '{ave} não fecha o bico: {cantos} segundos cantando neste minuto!',
  'Que minuto de {ave}! {cantos} segundos no cronômetro.',
  'O cronômetro de {ave} quase não para: {cantos} segundos.',
  '{cantos} segundos num minuto só. É {ave}!',
  'Escuta {ave}! {cantos} segundos sem dar folga.',
]

export const FRASES: Record<Evento['tipo'], readonly string[]> = {
  esfriou: [
    '{ave} esfriou! Silêncio naquela estaca.',
    '{ave} parou de cantar. O dono já coça a cabeça.',
    'Silêncio na gaiola de {ave}.',
    '{ave} sentiu a pressão da vizinhança e calou.',
    'Olha lá: {ave} fechou o bico.',
    '{ave} esfriou, e quem está do lado pode sentir.',
  ],
  voltou: [
    '{ave} voltou! Tem fibra ali.',
    '{ave} abriu o canto de novo.',
    'Respira o dono: {ave} está na briga outra vez.',
    '{ave} sacudiu as penas e voltou a cantar.',
    'Não entregou a roda: {ave} voltou.',
    '{ave} respondeu às vizinhas e retomou o canto.',
  ],
  assumiuPonta: [
    '{ave} assume a ponta da roda!',
    'Mudou a liderança: agora é {ave}.',
    '{ave} passou todo mundo!',
    'Quem canta mais nesta roda é {ave}.',
    'O marcador não para: {ave} na frente!',
    'Atenção, passarinheiros: {ave} lidera.',
  ],
  piouFrio: [
    '{ave} está piando frio. Perigo!',
    'O fiscal chegou perto de {ave}: é pio frio.',
    '{ave} só pia, não canta. Assim vai sair da roda.',
    'Pio frio de {ave}. O chefe de roda está contando.',
    'Mais um pio e {ave} se complica.',
    '{ave} pia sem cantar, e o dono nem pisca.',
  ],
  desclassificada: [
    'Acabou para {ave}: fora da roda por piar frio.',
    'O chefe de roda manda recolher {ave}.',
    '{ave} piou frio cinco vezes e está fora.',
    'Sai da estaca: {ave}. A roda não perdoa.',
    'Fim de prova para {ave}, por pio frio.',
    '{ave} deixa a roda. Hoje não era o dia.',
  ],
  minutoForte: [
    '{ave} disparou: {cantos} cantos no minuto!',
    'Que minuto de {ave}! Foram {cantos} cantos.',
    '{ave} não quer saber de vizinho: {cantos} no minuto.',
    '{cantos} cantos num minuto só. É {ave}!',
    'Escuta {ave}! O marcador bateu {cantos} neste minuto.',
    '{ave} emenda uma frase na outra: {cantos} cantos.',
  ],
  retaFinal: [
    'Reta final! Faltam três minutos.',
    'Três minutos no relógio. Agora é fôlego.',
    'Entramos nos três minutos finais!',
    'Faltam três minutos, e a roda ainda está aberta.',
    'Últimos três minutos: quem tem fibra aparece agora.',
    'Três minutos para o fim. Ninguém fala na assistência.',
  ],
}
