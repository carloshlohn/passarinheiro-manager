// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { abs, ofertas } from './aves.ts'
import { CORES, batizarClube, clubePadrao, desafioDaSemana, pagarDesafio, pontosDoEscudo } from './clube.ts'
import { avancarSemana, comprar, ehEtapa, lerCarreira, novaCarreira, renomear, type Estado } from './estado.ts'
import { jornal } from './jornal.ts'
import { EU, SEMANA_DA_ANILHA, fecharAnilha, minhasNaAnilha, ranking, rivaisDaAnilha } from './liga.ts'
import { cenaDaSemana } from './roteiro.ts'
import { montarTorneio } from './torneio.ts'

const base = novaCarreira('clube')

test('ave comprada pode ganhar outro nome, e o mural não a oferece de novo', () => {
  const o = ofertas(base)[0]!
  const e = renomear(comprar(base, o) as Estado, o.ave.id, '  Rei   do Brejo ') as Estado
  expect(e.aves.at(-1)!.nome).toBe('Rei do Brejo')
  expect(ofertas(e).map((x) => x.ave.id)).not.toContain(o.ave.id)
})

test('nome novo vale na árvore, na tabela e no histórico', () => {
  const filho = { ...base.aves[0]!, id: 'f', nome: 'Filho', paiId: 'faisca', maeId: 'estrela', pai: 'Faísca', mae: 'Estrela' }
  const linha = { nome: 'Faísca', dono: EU, pontos: 9, etapas: 1, cantos: 5 }
  const antes: Estado = {
    ...base, aves: [...base.aves, filho],
    tabela: { ...base.tabela, coleiro: { criadores: { [EU]: 9 }, aves: { faisca: linha } } },
    resultados: [{ ano: 1, semana: 26, especie: 'coleiro', divisao: 'bairro', aveId: 'faisca', ave: 'Faísca', posicao: 1, cantos: 5, pontos: 9 }],
  }
  const e = renomear(antes, 'faisca', 'Raio') as Estado
  expect(e.aves.at(-1)).toMatchObject({ pai: 'Raio', mae: 'Estrela' })
  expect(e.tabela.coleiro.aves.faisca!.nome).toBe('Raio')
  expect(e.resultados[0]!.ave).toBe('Raio')
})

test('nome vazio, repetido ou de ave que já saiu não passa', () => {
  expect(renomear(base, 'faisca', '   ')).toContain('Escolha')
  expect(renomear(base, 'faisca', 'estrela')).toContain('Já tem')
  expect(renomear(base, 'sumiu', 'Raio')).toContain('saiu')
  expect((renomear(base, 'faisca', 'a'.repeat(40)) as Estado).aves[0]!.nome).toHaveLength(16)
})

test('as cenas do primeiro ano usam o nome atual das aves', () => {
  const e = renomear({ ...base, semana: 22 }, 'faisca', 'Raio') as Estado
  const cena = JSON.stringify(cenaDaSemana(e, false))
  expect(cena).toContain('Canta aí, Raio')
  expect(cena).not.toContain('Faísca')
})

test('o nome do criadouro aparece no ranking e na apuração', () => {
  const e = batizarClube({ ...base, semana: 26 }, ' Canto da Serra ', { ...clubePadrao().escudo, forma: 2 }) as Estado
  expect(ranking(e, 'coleiro').find((l) => l.id === EU)!.nome).toBe('Canto da Serra')
  expect(montarTorneio(e.aves[0]!, e).criadouros.get('faisca')).toBe('Canto da Serra')
  expect(batizarClube(base, 'nestor bico de ouro', clubePadrao().escudo)).toContain('Já existe')
  expect(batizarClube(base, ' ', clubePadrao().escudo)).toContain('precisa')
})

test('todo escudo tem 16 por 18 pontos e mostra as duas cores', () => {
  for (let forma = 0; forma < 4; forma++) for (let faixa = 0; faixa < 4; faixa++) for (let simbolo = 0; simbolo < 6; simbolo++) {
    const p = pontosDoEscudo({ forma, faixa, simbolo, cor: 0, cor2: 4 })
    expect([p.length, p[0]!.length]).toEqual([18, 16])
    const cores = new Set(p.flat())
    expect(cores.has(CORES[0][1]) && cores.has(CORES[4][1])).toBe(true)
  }
})

test('desafio não muda no meio da semana e paga uma vez', () => {
  for (let semana = 1; semana <= 48; semana++) {
    const e = { ...base, ano: 3, semana }
    const d = desafioDaSemana(e)
    expect(desafioDaSemana({ ...e, dinheiro: 9, disputadas: { ...e.disputadas, coleiro: abs(e) } }).texto).toBe(d.texto)
    if (ehEtapa(semana)) expect(d.feito(e)).toBe(false)
  }
  let e: Estado = { ...base, desafios: 4 }
  while (!desafioDaSemana(e).feito(e)) e = { ...e, semana: e.semana + 1 }
  expect(pagarDesafio(e)).toMatchObject({ desafios: 5, dinheiro: e.dinheiro + 40, reputacao: e.reputacao + 1 })
})

const cria = { ...base.aves[0]!, id: 'cria', nome: 'Cria', paiId: 'faisca', nasc: 3 * 48 }
const naCopa: Estado = { ...base, ano: 5, semana: SEMANA_DA_ANILHA, aves: [...base.aves, cria],
  rivais: base.rivais.map((r, i) => ({ ...r, aves: r.aves.map((a) => ({ ...a, desde: i % 4 ? 3 : 1 })) })),
}
test('na Anilha de Ouro só entra ave jovem nascida no quintal', () => {
  expect(minhasNaAnilha(naCopa).map((a) => a.id)).toEqual(['cria'])
  expect(minhasNaAnilha({ ...naCopa, ano: 7 })).toEqual([])
  expect(minhasNaAnilha({ ...naCopa, semana: 36 })).toEqual([])
  expect(minhasNaAnilha({ ...naCopa, suspensoAte: 9999 })).toEqual([])
  const rivais = rivaisDaAnilha(naCopa, 'coleiro')
  expect(rivais.length).toBeGreaterThan(9)
  expect(rivais.length).toBeLessThan(30)
  expect(montarTorneio(cria, naCopa, 'anilha').correrFinal(false).linhas.some((l) => l.aveId === 'cria')).toBe(true)
})

test('vencer a Anilha dá taça, prêmio e fama, e só uma vez por ano', () => {
  const e = fecharAnilha(naCopa, cria, 1)
  expect(e).toMatchObject({ dinheiro: naCopa.dinheiro + 1200, reputacao: 4, tabela: naCopa.tabela })
  expect(e.titulos.at(-1)).toMatchObject({ tipo: 'anilha', nome: 'Cria' })
  expect(minhasNaAnilha(e)).toEqual([])
  expect(jornal(e).manchete.titulo).toContain('Anilha de Ouro')
})

test('o jornal sai toda semana, sem campo vazio', () => {
  let e = base
  while (e.ano < 3) {
    const j = jornal(e)
    expect(JSON.stringify(j)).not.toMatch(/undefined|NaN|""/)
    expect(j.notas.length).toBeGreaterThan(0)
    expect(new Set([j.manchete, ...j.notas].map((n) => n.titulo)).size).toBe(j.notas.length + 1)
    e = avancarSemana(e).estado
  }
})

test('save da versão 8 ganha clube sem perder nada', () => {
  const velho: Partial<Estado> = { ...base, dinheiro: 777 }
  delete velho.clube
  delete velho.anilhas
  delete velho.desafios
  const e = lerCarreira(JSON.stringify({ ...velho, versao: 8 }))!
  expect(e).toMatchObject({ versao: 13, dinheiro: 777, clube: { nome: 'Criadouro do Avô' }, anilhas: [], desafios: 0 })
})
