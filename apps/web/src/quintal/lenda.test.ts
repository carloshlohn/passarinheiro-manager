// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { abs, arteDe, marca, ofertas, type Ave } from './aves.ts'
import { avancarSemana, carregar, contasDaSemana, fecharTorneio, novaCarreira, vagas, type Estado } from './estado.ts'
import { DIVISOES, EU, especiesAbertas, fecharCampeoes, fecharLiga, minhasNosCampeoes, rivaisDosCampeoes } from './liga.ts'
import { comprarSitio, fazerCopa, podeCopa } from './sitio.ts'
import { montarTorneio } from './torneio.ts'

const base = novaCarreira('lenda')
const rico: Estado = { ...base, ano: 8, dinheiro: 60000, reputacao: 60, licenca: { semanas: 0 }, avisos: ['licenca', 'sitio'] }
const comSitio = comprarSitio(rico) as Estado
const craque: Ave = {
  ...base.aves[0]!, id: 'craque', nome: 'Craque', especie: 'curio', nasc: 7 * 48, canto: 85,
  atributos: { fibra: 92, ritmo: 92, folego: 92, regularidade: 92, temperamento: 92 }, estados: { forma: 90, energia: 90, fogo: 70 },
}
const noNacional: Estado = { ...comSitio, semana: 48, aves: [...comSitio.aves, craque], divisao: { ...comSitio.divisao, curio: 'nacional' } }
function ultimaEtapa(e: Estado) {
  const t = montarTorneio(craque, e)
  const { linhas } = t.correrFinal(false)
  const eu = linhas.find((l) => l.aveId === 'craque')!
  return fecharTorneio(e, 'craque', { posicao: eu.posicao, pontos: eu.pontos, cantos: 1, minutosFrios: 0, foiFinal: true, linhas, inscritas: t.inscritas })
}

test('sítio pede licença, fama e dinheiro, e abre espaço e espécies', () => {
  expect(comprarSitio(base)).toContain('licença')
  expect(comprarSitio({ ...rico, reputacao: 5 })).toContain('reputação')
  expect(comprarSitio({ ...rico, dinheiro: 100 })).toContain('Faltam')
  expect(comSitio.dinheiro).toBe(35000)
  expect(vagas(comSitio)).toBe(vagas(rico) + 12)
  expect(especiesAbertas(rico)).toHaveLength(2)
  expect(especiesAbertas(comSitio)).toHaveLength(4)
  const especies = (e: Estado) => new Set(ofertas(e).map((o) => o.ave.especie))
  expect(especies(rico)).toEqual(new Set(['coleiro', 'trinca']))
  expect(especies(comSitio)).toEqual(new Set(['coleiro', 'trinca', 'curio', 'bicudo']))
  expect(contasDaSemana(comSitio).linhas).toContainEqual(['Sítio', -60])
})

test('sem sítio, a liga de curió nem anda; com sítio, anda', () => {
  const etapa = (e: Estado) => Object.keys(avancarSemana({ ...e, semana: 26 }).estado.tabela.curio.criadores).length
  expect(etapa(rico)).toBe(0)
  expect(etapa(comSitio)).toBeGreaterThan(10)
})

test('curió é marcado por tempo, e o macho novo ainda é pardo', () => {
  expect([marca('curio', 125), marca('coleiro', 125), marca('bicudo', 60)]).toEqual(['2:05', '125', '1:00'])
  expect(arteDe(craque, comSitio)).toBe('curio')
  expect(arteDe({ ...craque, nasc: abs(comSitio) - 20 }, comSitio)).toBe('femea')
})

test('campeão do Estadual sobe para o Nacional, e o último do Nacional desce', () => {
  const e: Estado = { ...rico, divisao: { ...rico.divisao, coleiro: 'estadual', trinca: 'nacional' } }
  const r = fecharLiga({ ...e, tabela: { ...e.tabela, coleiro: { aves: {}, criadores: { [EU]: 999 } } } })
  expect(r.estado.divisao).toMatchObject({ coleiro: 'nacional', trinca: 'estadual' })
  expect(r.fins.map((f) => f.destino)).toEqual(['sobe', 'desce'])
})

test('Nacional é mais forte que o Estadual, que é mais forte que o Bairro', () => {
  const nivel = (d: string) => {
    const v = base.rivais.filter((r) => r.divisao === d).map((r) => r.nivel)
    return v.reduce((a, b) => a + b, 0) / v.length
  }
  for (const d of ['bairro', 'estadual', 'nacional'] as const) expect(Math.abs(nivel(d) - DIVISOES[d].nivel)).toBeLessThan(2)
})

test('Campeões: só depois da última etapa do Nacional, com as 30 melhores, uma vez por ano', () => {
  expect(minhasNosCampeoes(noNacional)).toEqual([])
  const e = ultimaEtapa(noNacional)
  expect(minhasNosCampeoes(e).map((a) => a.id)).toEqual(['craque'])
  expect(minhasNosCampeoes({ ...e, divisao: { ...e.divisao, curio: 'estadual' } })).toEqual([])
  expect(rivaisDosCampeoes(e, 'curio')).toHaveLength(29)
  const t = montarTorneio(e.aves.at(-1)!, e, 'campeoes')
  expect(t.inscritas).toHaveLength(30)
  const s = fecharCampeoes(e, craque, 1)
  expect(s.dinheiro - e.dinheiro).toBe(20000)
  expect(s.titulos.at(-1)).toMatchObject({ tipo: 'campeoes', nome: 'Craque', especie: 'curio' })
  expect(minhasNosCampeoes(s)).toEqual([])
})

test('Copa do Sítio: uma por ano, na época certa, e a fama traz público', () => {
  const junho = { ...comSitio, semana: 20 }
  expect(podeCopa({ ...rico, semana: 20 })).toBe(false)
  expect(podeCopa({ ...comSitio, semana: 30 })).toBe(false)
  const r = fazerCopa(junho, ['som', 'comida'])
  if (typeof r === 'string') throw new Error(r)
  expect(r.balancete.custo).toBe(4000)
  expect(r.estado.dinheiro).toBe(junho.dinheiro - 4000 + r.balancete.receita)
  expect(podeCopa(r.estado)).toBe(false)
  expect(podeCopa({ ...r.estado, ano: 9 })).toBe(true)
  const publico = (reputacao: number) => {
    let n = 0
    for (let i = 0; i < 40; i++) {
      const x = fazerCopa({ ...junho, reputacao, semente: `p${i}` }, [])
      if (typeof x !== 'string') n += x.balancete.publico
    }
    return n / 40
  }
  expect(publico(90)).toBeGreaterThan(publico(30) * 1.5)
})

test('save da sexta versão ganha o Nacional e as espécies novas, sem mexer nos rivais antigos', () => {
  const antigos = base.rivais.filter((r) => r.divisao !== 'nacional' && (r.especie === 'coleiro' || r.especie === 'trinca'))
  const dois = <T,>(x: { coleiro: T; trinca: T }) => ({ coleiro: x.coleiro, trinca: x.trinca })
  const { sitio, campeoes, copaEm, copas, ...resto } = base
  expect([sitio, campeoes.length, copaEm, copas]).toEqual([false, 0, 0, 0])
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({
    ...resto, versao: 6, rivais: antigos, divisao: dois(base.divisao), tabela: dois(base.tabela), disputadas: dois(base.disputadas),
  }))
  const s = carregar()!
  expect(s.rivais).toHaveLength(base.rivais.length)
  expect(s.rivais.slice(0, antigos.length)).toEqual(antigos)
  expect({ ...s, rivais: [] }).toEqual({ ...base, rivais: [] })
})
