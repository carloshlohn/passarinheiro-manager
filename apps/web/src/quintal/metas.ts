import type { Especie } from '@passarinheiro/motor'
import { ADULTA, idade } from './aves.ts'
import { NOME_PADRAO } from './clube.ts'
import { EU, ranking } from './liga.ts'
import type { Estado, Resultado } from './estado.ts'

interface Meta {
  id: string
  texto: string
  premio: number
  feita: (e: Estado) => boolean
}
const cria = (e: Estado, id: string) => !!e.aves.find((a) => a.id === id)?.paiId || e.arquivo.some((a) => a.id === id && a.paiId)
const algum = (e: Estado, f: (r: Resultado) => boolean) => e.resultados.some(f)
const ate = (n: number) => (r: Resultado) => r.posicao !== null && r.posicao <= n

/** Metas do avô, da mais simples à mais longa. */
export const METAS: readonly Meta[] = [
  { id: 'final', texto: 'Leve uma ave até a final de uma etapa', premio: 150, feita: (e) => algum(e, (r) => r.posicao !== null) },
  { id: 'dez', texto: 'Fique entre os 10 primeiros', premio: 250, feita: (e) => algum(e, ate(10)) },
  { id: 'obra', texto: 'Termine a primeira reforma', premio: 200, feita: (e) => Object.values(e.obras).some((o) => o.nivel) },
  { id: 'ninhada', texto: 'Tenha a primeira ninhada', premio: 300, feita: (e) => e.ninhadas.some((n) => n.filhotes.length) },
  { id: 'gaiola', texto: 'Venda a primeira gaiola feita por você', premio: 150, feita: (e) => e.bancada.vendidas > 0 },
  { id: 'encomenda', texto: 'Entregue 3 encomendas', premio: 300, feita: (e) => e.encomendasEntregues >= 3 },
  { id: 'rolo', texto: 'Feche o primeiro rolo', premio: 200, feita: (e) => Object.keys(e.lendas.rolos).length > 0 },
  { id: 'lendas', texto: 'Conheça as sete lendas', premio: 600, feita: (e) => Object.keys(e.lendas.conheceu).length === 7 },
  { id: 'casa', texto: 'Tenha 90 de confiança [da Renata/do Rafael]', premio: 500, feita: (e) => !e.casa.separado && e.casa.confianca >= 90 },
  { id: 'podio', texto: 'Suba ao pódio', premio: 400, feita: (e) => algum(e, ate(3)) },
  { id: 'patrocinio', texto: 'Cumpra a meta de um patrocinador', premio: 400, feita: (e) => e.patrociniosCumpridos > 0 },
  {
    id: 'encarte', texto: 'Forme um filhote com canto 65 ou mais', premio: 400,
    feita: (e) => e.aves.some((a) => a.paiId && a.canto >= 65 && idade(a, e) >= 32),
  },
  { id: 'vitoria', texto: 'Vença uma etapa', premio: 600, feita: (e) => algum(e, ate(1)) },
  { id: 'cria', texto: 'Leve para a roda uma ave nascida no quintal', premio: 500, feita: (e) => algum(e, (r) => cria(e, r.aveId)) },
  {
    id: 'nestor', texto: 'Passe o Nestor no ranking depois de 6 etapas', premio: 500,
    feita: (e) => (['coleiro', 'trinca'] as Especie[]).some((s) => {
      const nestor = e.rivais.find((r) => r.id === `nestor-${s}`)
      const etapas = Math.max(0, ...Object.values(e.tabela[s].aves).map((a) => a.etapas))
      if (etapas < 6 || nestor?.divisao !== e.divisao[s]) return false
      const r = ranking(e, s)
      return r.findIndex((l) => l.id === EU) < r.findIndex((l) => l.id === nestor.id)
    }),
  },
  { id: 'estadual', texto: 'Suba para o Estadual', premio: 1000, feita: (e) => Object.values(e.divisao).some((d) => d !== 'bairro') || e.resultados.some((r) => r.divisao !== 'bairro') },
  { id: 'cria-podio', texto: 'Faça pódio com uma ave nascida no quintal', premio: 1000, feita: (e) => algum(e, (r) => ate(3)(r) && cria(e, r.aveId)) },
  { id: 'bairro', texto: 'Seja campeão do Bairro', premio: 1200, feita: (e) => e.titulos.some((t) => t.tipo === 'criadouro') },
  {
    id: 'netos', texto: 'Crie um neto adulto da sua própria linhagem', premio: 1000,
    feita: (e) => e.aves.some((a) => idade(a, e) >= ADULTA && [a.paiId, a.maeId].some((id) => id && cria(e, id))),
  },
  { id: 'saude', texto: 'Cure uma ave doente e previna o plantel', premio: 400, feita: (e) => e.prevenidoAte > 0 && e.curadas > 0 },
  { id: 'clube', texto: 'Dê nome e escudo ao criadouro', premio: 200, feita: (e) => e.clube.nome !== NOME_PADRAO },
  { id: 'desafios', texto: 'Cumpra 10 desafios da semana', premio: 500, feita: (e) => e.desafios >= 10 },
  { id: 'anilha', texto: 'Vença a Copa Anilha de Ouro', premio: 2500, feita: (e) => e.titulos.some((t) => t.tipo === 'anilha') },
  { id: 'mestre', texto: 'Faça uma gaiola de exposição', premio: 1000, feita: (e) => e.bancada.prontas.some((g) => g.modelo === 'exposicao') },
  { id: 'leilao', texto: 'Arremate uma ave em leilão', premio: 500, feita: (e) => e.arremates > 0 },
  { id: 'licenca', texto: 'Tire a licença comercial', premio: 1500, feita: (e) => e.licenca?.semanas === 0 },
  { id: 'vendas', texto: 'Venda 5 aves da sua criação', premio: 1500, feita: (e) => e.vendas >= 5 },
  { id: 'equipe', texto: 'Tenha 3 pessoas trabalhando com você', premio: 1000, feita: (e) => e.equipe.length >= 3 },
  { id: 'reforma-3', texto: 'Leve uma construção ao nível 3', premio: 1500, feita: (e) => Object.values(e.obras).some((o) => o.nivel === 3) },
  { id: 'estadual-vitoria', texto: 'Vença uma etapa do Estadual', premio: 2500, feita: (e) => algum(e, (r) => ate(1)(r) && r.divisao === 'estadual') },
  { id: 'dois', texto: 'Tenha coleiro e trinca no Estadual ao mesmo tempo', premio: 2500, feita: (e) => e.divisao.coleiro !== 'bairro' && e.divisao.trinca !== 'bairro' },
  { id: 'quintal', texto: 'Leve todas as construções ao nível 2', premio: 4000, feita: (e) => Object.values(e.obras).every((o) => o.nivel >= 2) },
  { id: 'vendas-30', texto: 'Venda 30 aves da sua criação', premio: 5000, feita: (e) => e.vendas >= 30 },
  { id: 'campeao', texto: 'Seja campeão estadual', premio: 6000, feita: (e) => e.titulos.some((t) => t.tipo === 'criadouro' && t.divisao === 'estadual') },
  { id: 'novas', texto: 'Faça pódio com um canário ou um azulão', premio: 1500, feita: (e) => algum(e, (r) => ate(3)(r) && (r.especie === 'canario' || r.especie === 'azulao')) },
  { id: 'sitio', texto: 'Compre o sítio', premio: 5000, feita: (e) => e.sitio },
  { id: 'copa', texto: 'Organize a Copa do Sítio', premio: 2000, feita: (e) => e.copas > 0 },
  { id: 'tempo', texto: 'Faça pódio com um curió ou um bicudo', premio: 3000, feita: (e) => algum(e, (r) => ate(3)(r) && (r.especie === 'curio' || r.especie === 'bicudo')) },
  { id: 'classico', texto: 'Faça pódio no canto clássico', premio: 2000, feita: (e) => e.classicos.some((r) => r.posicao <= 3) },
  { id: 'nota-nove', texto: 'Tire nota 9 ou mais no canto clássico', premio: 4000, feita: (e) => e.classicos.some((r) => r.nota >= 9) },
  { id: 'classico-campeao', texto: 'Seja campeão de um circuito de canto clássico', premio: 5000, feita: (e) => e.titulos.some((t) => t.tipo === 'classico') },
  { id: 'nacional', texto: 'Suba para o Nacional', premio: 6000, feita: (e) => Object.values(e.divisao).includes('nacional') || e.resultados.some((r) => r.divisao === 'nacional') },
  { id: 'nacional-vitoria', texto: 'Vença uma etapa do Nacional', premio: 8000, feita: (e) => algum(e, (r) => ate(1)(r) && r.divisao === 'nacional') },
  { id: 'nacional-campeao', texto: 'Seja campeão nacional', premio: 15000, feita: (e) => e.titulos.some((t) => t.tipo === 'criadouro' && t.divisao === 'nacional') },
  { id: 'campeoes', texto: 'Vença o Torneio dos Campeões', premio: 25000, feita: (e) => e.titulos.some((t) => t.tipo === 'campeoes') },
  { id: 'reserva', texto: 'Vire parceiro da reserva do bicudo', premio: 2000, feita: (e) => !!e.reserva },
  { id: 'soltura', texto: 'Solte o primeiro casal de bicudos', premio: 2000, feita: (e) => !!e.reserva?.soltos },
  { id: 'livre', texto: 'Veja nascer um bicudo livre', premio: 4000, feita: (e) => !!e.reserva?.nascidos },
  { id: 'legado', texto: 'Traga o bicudo de volta: 60 aves livres, de 10 famílias', premio: 0, feita: (e) => !!e.reserva?.legado },
  { id: 'quatro', texto: 'Tenha quatro espécies no Nacional', premio: 30000, feita: (e) => Object.values(e.divisao).filter((d) => d === 'nacional').length >= 4 },
]

export function cumprirMetas(e: Estado): { estado: Estado; novas: Meta[] } {
  const novas = METAS.filter((m) => !e.metas.includes(m.id) && m.feita(e))
  if (!novas.length) return { estado: e, novas }
  return {
    novas,
    estado: { ...e, metas: [...e.metas, ...novas.map((m) => m.id)], dinheiro: e.dinheiro + novas.reduce((s, m) => s + m.premio, 0) },
  }
}
export const proximasMetas = (e: Estado) => METAS.filter((m) => !e.metas.includes(m.id))
