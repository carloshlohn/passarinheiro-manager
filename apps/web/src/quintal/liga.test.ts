// @vitest-environment jsdom
import { porLendas } from './lendas.ts'
import { expect, test } from 'vitest'
import { avancarSemana, carregar, fecharTorneio, gravar, jaCompetiu, novaCarreira, podemIr, type Estado } from './estado.ts'
import type { Evento } from './cruza.ts'
import { DIVISOES, EU, etapaSemMim, fecharLiga, minhaPosicao, novaLiga, ranking, rivaisDaEtapa, type Divisao } from './liga.ts'
import { cumprirMetas, proximasMetas } from './metas.ts'
import { assinar, contarParaContrato, proposta, recusar } from './patrocinio.ts'
import { montarTorneio } from './torneio.ts'

const conta = (e: Estado, especie: string, d: Divisao) => e.rivais.filter((r) => r.especie === especie && r.divisao === d).length
function ate(e: Estado, ano: number, semana: number) {
  const eventos: Evento[] = []
  while (e.ano * 48 + e.semana < ano * 48 + semana) {
    const r = avancarSemana(e)
    e = r.estado
    eventos.push(...r.eventos)
  }
  return { e, eventos }
}
function competir(e: Estado, id = 'faisca') {
  const ave = e.aves.find((a) => a.id === id)!
  const t = montarTorneio(ave, e)
  const { linhas } = t.correrFinal(false)
  const eu = linhas.find((l) => l.aveId === id)!
  return fecharTorneio(e, id, {
    posicao: eu.posicao, pontos: eu.pontos, cantos: eu.cantosFinal ?? 0, minutosFrios: 0, foiFinal: true, linhas, inscritas: t.inscritas,
  })
}
const comPontos = (e: Estado, pontos: number): Estado => ({
  ...e, tabela: { ...e.tabela, coleiro: { ...e.tabela.coleiro, criadores: { ...e.tabela.coleiro.criadores, [EU]: pontos } } },
})

test('liga nasce completa, igual para a mesma semente e sem nomes repetidos', () => {
  const e = novaCarreira('t')
  for (const s of ['coleiro', 'trinca']) {
    expect(conta(e, s, 'bairro')).toBe(29)
    expect(conta(e, s, 'estadual')).toBe(40)
    const nomes = e.rivais.filter((r) => r.especie === s).flatMap((r) => r.aves.map((a) => a.nome))
    expect(new Set(nomes).size).toBe(nomes.length)
    const donos = e.rivais.filter((r) => r.especie === s).map((r) => r.nome)
    expect(donos.every(Boolean)).toBe(true)
    expect(new Set(donos).size).toBe(donos.length)
    expect(donos.filter((n) => /^(Criadouro|Sítio|Rancho|Chácara) (Rancho|Sítio|Quintal|Recanto)/.test(n))).toEqual([])
  }
  expect(porLendas(novaLiga('t'))).toEqual(e.rivais)
  expect(novaLiga('u')).not.toEqual(e.rivais)
})

test('a roda tem perto de 40 aves no Bairro e de 80 no Estadual', () => {
  const media = (d: Divisao) => {
    let n = 0
    for (let i = 0; i < 30; i++) n += rivaisDaEtapa({ ...novaCarreira(`m${i}`), semana: 26, divisao: { coleiro: d, trinca: d, curio: d, bicudo: d, canario: d, azulao: d } }, 'coleiro').length
    return n / 30
  }
  expect(Math.abs(media('bairro') - 40)).toBeLessThan(4)
  expect(Math.abs(media('estadual') - 81)).toBeLessThan(5)
})

test('etapa sem o jogador também pontua, uma vez só', () => {
  const e = ate(novaCarreira('t'), 1, 27).e
  expect(jaCompetiu({ ...e, semana: 26 }, 'coleiro')).toBe(true)
  const total = Object.values(e.tabela.coleiro.criadores).reduce((a, b) => a + b, 0)
  expect(total).toBeGreaterThan(300)
  expect(total).toBeLessThanOrEqual(465)
  expect(ate(e, 1, 28).e.tabela).toEqual(e.tabela)
})

test('competir soma na tabela e fecha só aquela espécie', () => {
  const e = ate(novaCarreira('t'), 1, 26).e
  expect(podemIr(e).map((a) => a.id)).toEqual(['faisca', 'trovao'])
  const s = competir(e)
  expect(podemIr(s).map((a) => a.id)).toEqual(['trovao'])
  expect(s.tabela.coleiro.criadores[EU]).toBe(s.resultados[0]!.pontos)
  expect(s.tabela.trinca.criadores).toEqual({})
  expect(ranking(s, 'coleiro')).toHaveLength(30)
  const depois = avancarSemana(s).estado
  expect(depois.tabela.coleiro).toEqual(s.tabela.coleiro)
  expect(Object.keys(depois.tabela.trinca.criadores).length).toBeGreaterThan(20)
})

test('campeão do Bairro sobe, ganha título e fama', () => {
  const e = comPontos(ate(novaCarreira('t'), 1, 48).e, 999)
  const { e: s, eventos } = ate(e, 2, 1)
  const fim = eventos.find((x) => x.tipo === 'temporada')
  expect(fim).toMatchObject({ fim: { posicao: 1, destino: 'sobe', divisao: 'bairro' } })
  expect(s.divisao).toMatchObject({ coleiro: 'estadual', trinca: 'bairro' })
  expect(s.titulos).toMatchObject([{ ano: 1, tipo: 'criadouro', divisao: 'bairro' }])
  expect(s.reputacao).toBeGreaterThan(9)
  expect(conta(s, 'coleiro', 'bairro')).toBe(30)
  expect(conta(s, 'coleiro', 'estadual')).toBe(39)
  expect(minhaPosicao(s, 'coleiro')).toBe(40)
  expect(Object.keys(s.tabela.coleiro.criadores)).toHaveLength(0)
})

test('último do Estadual desce, e as divisões mantêm o tamanho por muitos anos', () => {
  let e: Estado = { ...novaCarreira('t'), divisao: { ...novaCarreira('t').divisao, coleiro: 'estadual' } }
  e = { ...e, rivais: e.rivais.map((r) => (r.id === 'coleiro-estadual-0' ? { ...r, divisao: 'bairro' } : r)) }
  const r = fecharLiga(etapaSemMim({ ...e, semana: 26 }, 'coleiro'))
  expect(r.fins).toMatchObject([{ especie: 'coleiro', destino: 'desce' }])
  let s = r.estado
  for (let ano = 2; ano < 14; ano++) {
    s = fecharLiga({ ...s, ano }).estado
    for (const especie of ['coleiro', 'trinca'] as const) {
      expect(conta(s, especie, 'bairro')).toBe(29)
      expect(conta(s, especie, 'estadual')).toBe(40)
      expect(conta(s, especie, 'nacional')).toBe(50)
    }
    for (const rival of s.rivais) for (const a of rival.aves) for (const v of a.valores) expect(v >= 5 && v <= 97).toBe(true)
  }
  const nivel = (d: Divisao) => {
    const v = s.rivais.filter((x) => x.divisao === d).map((x) => x.nivel)
    return v.reduce((a, b) => a + b, 0) / v.length
  }
  expect(Math.abs(nivel('bairro') - DIVISOES.bairro.nivel)).toBeLessThan(6)
  expect(Math.abs(nivel('estadual') - DIVISOES.estadual.nivel)).toBeLessThan(6)
  expect(s.rivais.find((x) => x.id === 'nestor-coleiro')!.aves[0]!.nome).toBe('Faraó')
})

test('patrocínio: proposta pela fama, bônus na hora e cobrança no fim', () => {
  const e = { ...novaCarreira('t'), semana: 25, reputacao: 22 }
  expect(proposta({ ...e, reputacao: 2 })).toBeNull()
  expect(proposta(e)!.nome).toBe('Ração Canta Galo')
  expect(proposta(recusar(e))).toBeNull()
  let s = assinar(e, 'Pet Shop da Sônia', 'ousada')
  expect(proposta(s)).toBeNull()
  s = contarParaContrato(s, { posicao: 5 })
  expect(s.patrocinio!.feito).toBe(0)
  s = contarParaContrato(contarParaContrato(s, { posicao: 2 }), { posicao: 3 })
  expect(s.dinheiro - e.dinheiro).toBe(900)
  expect(contarParaContrato(s, { posicao: 1 }).dinheiro).toBe(s.dinheiro)
  const falhou = ate(assinar(e, 'Pet Shop da Sônia', 'segura'), 2, 1)
  expect(falhou.eventos.map((x) => x.tipo)).toContain('contratoFalhou')
  expect(falhou.e.patrocinio).toBeNull()
})

test('metas pagam uma vez e saem da lista', () => {
  const e = { ...novaCarreira('t'), obras: { ...novaCarreira('t').obras, voadeira: { nivel: 1 as const, semanas: 0 } } }
  const { estado, novas } = cumprirMetas(e)
  expect(novas.map((m) => m.id)).toEqual(['obra'])
  expect(estado.dinheiro).toBe(e.dinheiro + 200)
  expect(cumprirMetas(estado).novas).toEqual([])
  expect(proximasMetas(estado).map((m) => m.id)).not.toContain('obra')
})

test('save da segunda versão ganha a liga, com os pontos já feitos', () => {
  const novo = ate(novaCarreira('velho'), 1, 30).e
  const daLiga = ['rivais', 'divisao', 'tabela', 'disputadas', 'titulos', 'metas', 'patrocinio', 'recusouPatrocinio', 'patrociniosCumpridos', 'folga', 'bancada', 'encomendas', 'encomendasEntregues', 'licenca', 'anuncios', 'vendasDoAno', 'vendas', 'arremates', 'equipe', 'avisos', 'noVermelho', 'convite', 'suspeita', 'suspensoAte', 'autuadoEm', 'clandestinas', 'sitio', 'campeoes', 'copaEm', 'copas', 'racao', 'prevenidoAte', 'curadas']
  const v2 = Object.fromEntries(Object.entries(novo).filter(([k]) => !daLiga.includes(k)))
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({
    ...v2, versao: 2, resultados: [{ ano: 1, semana: 28, aveId: 'faisca', ave: 'Faísca', posicao: 3, cantos: 90, pontos: 28 }],
  }))
  const s = carregar()!
  expect(s).toMatchObject({ versao: 14, semana: 30, ano: 1 })
  expect(s.resultados[0]).toMatchObject({ especie: 'coleiro', divisao: 'bairro' })
  expect(s.tabela.coleiro.criadores[EU]).toBe(28)
  expect(s.tabela.coleiro.aves.faisca).toMatchObject({ dono: EU, pontos: 28, etapas: 1 })
  expect(podemIr(s)).toHaveLength(2)
  expect(gravar(s)).toBe(true)
  expect(carregar()).toEqual(s)
})

test('na roda só entra ave da mesma espécie, em qualquer divisão', () => {
  for (const especie of ['coleiro', 'trinca', 'curio', 'bicudo'] as const)
    for (const divisao of ['bairro', 'estadual', 'nacional'] as const) {
      const base = novaCarreira('esp')
      const e: Estado = { ...base, semana: 26, sitio: true, divisao: { ...base.divisao, [especie]: divisao } }
      const donos = new Map(e.rivais.map((r) => [r.id, r]))
      const roda = rivaisDaEtapa(e, especie)
      expect(roda.length).toBeGreaterThan(20)
      expect(roda.every((x) => donos.get(x.dono)!.especie === especie && donos.get(x.dono)!.divisao === divisao)).toBe(true)
    }
})

test('coleiro no Nacional não abre o Nacional para o trinca do Bairro', () => {
  const base = novaCarreira('niveis')
  const e: Estado = { ...base, semana: 26, dinheiro: 9000, divisao: { ...base.divisao, coleiro: 'nacional', trinca: 'bairro' } }
  const nivel = (id: string) => {
    const donos = new Map(e.rivais.map((r) => [r.id, r]))
    const t = montarTorneio(e.aves.find((a) => a.id === id)!, e)
    return new Set(t.inscritas.filter((i) => i.dono !== EU).map((i) => donos.get(i.dono)!.divisao))
  }
  expect(nivel('faisca')).toEqual(new Set(['nacional']))
  expect(nivel('trovao')).toEqual(new Set(['bairro']))
  const s = competir(e, 'trovao')
  expect(s.resultados.at(-1)).toMatchObject({ especie: 'trinca', divisao: 'bairro' })
  expect(s.dinheiro).toBeGreaterThanOrEqual(e.dinheiro - DIVISOES.bairro.inscricao)
  // e quando um sobe ou desce, o outro fica onde está
  const virada = fecharLiga({ ...e, tabela: { ...e.tabela, trinca: { aves: {}, criadores: { [EU]: 999 } } } }).estado
  expect(virada.divisao).toMatchObject({ coleiro: 'estadual', trinca: 'estadual' })
  const soTrinca = fecharLiga({ ...e, divisao: { ...e.divisao, coleiro: 'bairro' }, tabela: { ...e.tabela, trinca: { aves: {}, criadores: { [EU]: 999 } } } }).estado
  expect(soTrinca.divisao).toMatchObject({ coleiro: 'bairro', trinca: 'estadual' })
})
