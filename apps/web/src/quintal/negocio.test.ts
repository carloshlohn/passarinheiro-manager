// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { abs, ofertas, type Ave } from './aves.ts'
import { limiteDeFilhotes, type Evento } from './cruza.ts'
import { avancarSemana, carregar, contasDaSemana, novaCarreira, type Estado } from './estado.ts'
import {
  EQUIPE, LICENCA, anunciar, arrematar, chanceDeVenda, contratar, dispensarDaEquipe, licenciado, lotes, pedirLicenca, perderLote, proximoLance,
  referencia, respostaDoRival,
} from './negocio.ts'
import { candidatas, entregar, type Encomenda, type Pedido } from './oficina.ts'

const ok = (x: Estado | string): Estado => {
  if (typeof x === 'string') throw new Error(x)
  return x
}
const base = novaCarreira('negocio')
const cria = (id: string, e: Estado, mais: Partial<Ave> = {}): Ave => ({ ...e.aves[0]!, id, nome: id, paiId: 'faisca', maeId: 'estrela', nasc: abs(e) - 60, ...mais })
const dono: Estado = { ...base, dinheiro: 20000, reputacao: 30, licenca: { semanas: 0 }, avisos: ['licenca'] }
const comCria: Estado = { ...dono, aves: [...dono.aves, cria('filho', dono), cria('filha', dono, { sexo: 'femea' }), cria('outro', dono)] }
function varias(e: Estado, n: number) {
  const eventos: Evento[] = []
  for (let i = 0; i < n; i++) {
    const r = avancarSemana(e)
    e = r.estado
    eventos.push(...r.eventos)
  }
  return { e, eventos }
}

test('licença pede fama e dinheiro, demora e passa a custar por semana', () => {
  expect(pedirLicenca(base)).toContain('reputação')
  expect(pedirLicenca({ ...base, reputacao: 30 })).toContain('Faltam')
  const s = ok(pedirLicenca({ ...base, reputacao: 30, dinheiro: 9000 }))
  expect(s.dinheiro).toBe(9000 - LICENCA.preco)
  expect(typeof pedirLicenca(s)).toBe('string')
  expect(licenciado(varias(s, 7).e)).toBe(false)
  const r = varias(s, 8)
  expect(licenciado(r.e)).toBe(true)
  expect(r.eventos.map((x) => x.tipo)).toContain('licencaPronta')
  expect(contasDaSemana(r.e).linhas).toContainEqual(['Licença comercial', -LICENCA.semanal])
  expect([limiteDeFilhotes(s), limiteDeFilhotes(r.e)]).toEqual([10, 35])
})

test('só vende ave nascida em casa e com licença', () => {
  expect(anunciar({ ...comCria, licenca: null }, 'filho', 500)).toContain('licença')
  expect(anunciar(comCria, 'trovao', 500)).toContain('nascida')
  const s = ok(anunciar(ok(anunciar(comCria, 'filho', 500)), 'filha', 500))
  expect(anunciar(s, 'outro', 500)).toContain('2 anúncios')
  expect(typeof anunciar({ ...s, equipe: ['vendedor'] }, 'outro', 500)).toBe('object')
})

test('quanto mais caro, menor a chance; e a venda paga e entra no arquivo', () => {
  const ref = referencia(comCria.aves.find((a) => a.id === 'filho')!, comCria)
  const chance = (f: number, e = comCria) => chanceDeVenda({ aveId: 'filho', preco: ref * f }, e)
  expect([0.9, 1.1, 1.3, 1.5].map((f) => chance(f))).toEqual([0.6, 0.35, 0.1, 0])
  expect(chance(1.1, { ...comCria, equipe: ['vendedor'] })).toBeCloseTo(0.525)
  let s = ok(anunciar(comCria, 'filho', 700))
  let eventos: Evento[] = []
  let antes = s
  while (s.vendas === 0) {
    antes = s
    ;({ estado: s, eventos } = avancarSemana(s))
  }
  expect(eventos).toContainEqual({ tipo: 'vendida', nome: 'filho', preco: 700 })
  expect(s.dinheiro - antes.dinheiro - contasDaSemana(antes).sobra).toBe(700)
  expect(s.arquivo.at(-1)).toMatchObject({ id: 'filho', destino: 'vendida' })
  expect(s.anuncios).toEqual([])
  const outro = s.aves.find((a) => a.id === 'outro')!
  expect(referencia(outro, s)).toBeLessThan(referencia(outro, { ...s, vendasDoAno: 0 }))
})

test('pódio valoriza a ave e os filhos dela', () => {
  const filho = comCria.aves.find((a) => a.id === 'filho')!
  const r = { ano: 1, semana: 26, especie: 'coleiro' as const, divisao: 'bairro' as const, ave: '', posicao: 1, cantos: 9, pontos: 30 }
  const antes = referencia(filho, comCria)
  expect(referencia(filho, { ...comCria, resultados: [{ ...r, aveId: 'faisca' }] })).toBeGreaterThan(antes)
  expect(referencia(filho, { ...comCria, resultados: [{ ...r, aveId: 'filho' }] })).toBeGreaterThan(antes)
})

test('equipe cobra salário, ajuda e vai embora se faltar dinheiro', () => {
  expect(contratar(base, 'tratador')).toContain('reputação 3')
  const s = ok(contratar(dono, 'tratador'))
  expect(contasDaSemana(dono).sobra - contasDaSemana(s).sobra).toBe(EQUIPE.tratador.salario)
  const parado: Estado = { ...dono, folga: 'bico' }
  expect(avancarSemana({ ...parado, equipe: ['tratador'] }).estado.aves[0]!.estados.energia).toBeGreaterThan(avancarSemana(parado).estado.aves[0]!.estados.energia)
  expect(avancarSemana({ ...parado, equipe: ['treinador'] }).estado.aves[0]!.atributos!.folego).toBeGreaterThan(avancarSemana(parado).estado.aves[0]!.atributos!.folego)
  const bancada = { ...parado.bancada, emObra: { modelo: 'exposicao' as const, progresso: 0 } }
  expect(avancarSemana({ ...parado, bancada, equipe: ['ajudante'] }).estado.bancada).toMatchObject({ feito: 0, emObra: { progresso: 0.5 } })
  expect(dispensarDaEquipe(s, 'tratador').equipe).toEqual([])
  const quebrado = varias({ ...base, folga: 'aves', dinheiro: -2000, reputacao: 20, equipe: ['tratador'] }, 4)
  expect(quebrado.eventos.map((x) => x.tipo)).toEqual(expect.arrayContaining(['equipeSaiu', 'familiaAjudou']))
  expect(quebrado.e.equipe).toEqual([])
  expect(quebrado.e.dinheiro).toBeGreaterThanOrEqual(0)
})

test('leilão: lances sobem, o rival desiste no limite e o lote sai da lista', () => {
  const e: Estado = { ...dono, ano: 2, semana: 14 }
  expect(lotes({ ...e, semana: 15 })).toEqual([])
  const l = lotes(e)
  expect(l).toHaveLength(3)
  expect(lotes(e)).toEqual(l)
  const lote = l[0]!
  let preco = lote.inicial
  for (let r = respostaDoRival(lote, preco); r !== null; r = respostaDoRival(lote, preco)) {
    expect(r).toBeGreaterThan(preco)
    expect(r).toBeLessThanOrEqual(lote.limite)
    preco = proximoLance(r)
  }
  const s = ok(arrematar({ ...e, dinheiro: preco }, lote, preco))
  expect(s).toMatchObject({ dinheiro: 0, arremates: 1 })
  expect(s.aves.at(-1)!.id).toBe(lote.ave.id)
  expect(lotes(s)).toHaveLength(2)
  expect(lotes(perderLote(e, lote))).toHaveLength(2)
  expect(arrematar({ ...e, dinheiro: 10 }, lote, preco)).toContain('Faltam')
})

test('encomenda de ave só aceita quem serve, e o jogador escolhe qual', () => {
  const pedido: Extract<Pedido, { tipo: 'ave' }> = { tipo: 'ave', especie: 'coleiro', sexo: 'macho', campo: 'fibra', minimo: 30 }
  const e: Estado = { ...comCria, encomendas: [{ id: 'x', cliente: 'Dona Cida', pedido, paga: 3000, prazo: abs(comCria) + 9, aceita: true } satisfies Encomenda] }
  expect(candidatas(e, pedido).map((a) => a.id).sort()).toEqual(['filho', 'outro'])
  expect(candidatas(e, { ...pedido, minimo: 99 })).toEqual([])
  expect(typeof entregar(e, 'x')).toBe('string')
  expect(typeof entregar(e, 'x', 'filha')).toBe('string')
  const s = ok(entregar(e, 'x', 'outro'))
  expect(s.dinheiro - e.dinheiro).toBe(3000)
  expect(s.aves.some((a) => a.id === 'outro')).toBe(false)
  expect(s).toMatchObject({ vendas: 1, encomendas: [] })
})

test('o mural se renova a cada três meses depois do primeiro ano', () => {
  const ids = (semana: number) => ofertas({ ...base, ano: 2, semana }).map((o) => o.ave.id)
  expect(ids(1)).toEqual(ids(12))
  expect(ids(13)).not.toEqual(ids(12))
})

test('save da quarta versão ganha o negócio', () => {
  const novos = ['licenca', 'anuncios', 'vendasDoAno', 'vendas', 'arremates', 'equipe', 'avisos', 'noVermelho', 'convite', 'suspeita', 'suspensoAte', 'autuadoEm', 'clandestinas', 'sitio', 'campeoes', 'copaEm', 'copas', 'racao', 'prevenidoAte', 'curadas']
  const v4 = Object.fromEntries(Object.entries(base).filter(([k]) => !novos.includes(k)))
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({ ...v4, versao: 4 }))
  expect(carregar()).toEqual(base)
})
