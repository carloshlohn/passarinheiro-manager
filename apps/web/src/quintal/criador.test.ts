import { expect, test } from 'vitest'
import { TONS, criadorPadrao, falar, lerCriador, salvarCriador } from './criador.ts'
import { lerCarreira, novaCarreira } from './estado.ts'

const mulher = { ...criadorPadrao(), genero: 'mulher' as const }

test('as falas mudam com quem joga e com quem está casado', () => {
  const t = 'Calma, {meu neto/minha neta}. [A Renata/O Rafael] já volta, [ela/ele] disse.'
  expect(falar(t, criadorPadrao())).toBe('Calma, meu neto. A Renata já volta, ela disse.')
  expect(falar(t, mulher)).toBe('Calma, minha neta. O Rafael já volta, ele disse.')
  expect(falar('Faltam R$ 10. Vence em 2/3.', mulher)).toBe('Faltam R$ 10. Vence em 2/3.')
})

test('salvar limpa o nome e exige um', () => {
  const e = novaCarreira('c')
  expect(salvarCriador(e, { ...mulher, nome: '   ' })).toMatch(/nome/)
  const r = salvarCriador(e, { ...mulher, nome: '  Ana   Maria ' })
  expect(typeof r !== 'string' && r.criador).toMatchObject({ nome: 'Ana Maria', genero: 'mulher' })
  expect(typeof r !== 'string' && r.avisos).toContain('criador')
})

test('aparência fora da lista volta ao padrão', () => {
  expect(lerCriador({ ...criadorPadrao(), pele: 99, cabelo: -1, roupa: 'x' })).toEqual(criadorPadrao())
  expect(TONS.pele.length).toBeGreaterThan(3)
})

test('carreira da versão 13 ganha criador e as duas lendas novas, sem ressuscitar o Keko', () => {
  const resto = novaCarreira('v13')
  const v13 = {
    ...resto, criador: undefined, versao: 13, lendas: { ...resto.lendas, adeusKeko: 275 },
    rivais: resto.rivais.map((r) => r.id === 'coleiro-nacional-1' ? { ...r, nome: 'Família do Keko' } : r.id === 'coleiro-nacional-2' || r.id === 'trinca-nacional-1' ? { ...r, nome: 'Outro', nivel: 55 } : r),
  }
  const e = lerCarreira(JSON.stringify(v13))!
  expect(e.versao).toBe(14)
  expect(e.criador).toEqual(criadorPadrao())
  const nome = (id: string) => e.rivais.find((r) => r.id === id)!.nome
  expect([nome('coleiro-nacional-1'), nome('coleiro-nacional-2'), nome('trinca-nacional-1')]).toEqual(['Família do Keko', 'Carlos Lohn', 'Murilo Mattos'])
})
