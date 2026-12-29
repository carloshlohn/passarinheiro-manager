import { liberar } from './saude.ts'
import { expect, test } from 'vitest'
import { faixa, idade, noQuintal, ofertas, podeCompetir, type Ave } from './aves.ts'
import {
  consanguinidadeDoCasal, escolherMestre, juntarCasal, previsao, qualidadeDoProfessor, temCasal, type Evento,
} from './cruza.ts'
import {
  avancarSemana, comecarObra, comprar, comprarCd, doar, impedimento, mudarAve, novaCarreira, pedirExame, type Estado,
} from './estado.ts'

function ate(e: Estado, ano: number, semana: number) {
  const eventos: Evento[] = []
  while (e.ano * 48 + e.semana < ano * 48 + semana) {
    const r = avancarSemana(e)
    e = r.estado
    eventos.push(...r.eventos)
  }
  return { e, eventos }
}
const setembro = (semente = 't') => ate(novaCarreira(semente), 1, 29).e
const casal = (e: Estado) => juntarCasal(e, 'faisca', 'estrela') as Estado
const filhos = (e: Estado) => e.aves.filter((a) => a.paiId)
/** Uma carreira em que a primeira ninhada vingou. */
function comFilhotes() {
  for (let i = 0; ; i++) {
    const r = ate(casal(setembro(`s${i}`)), 1, 32)
    if (filhos(r.e).length >= 2) return r
  }
}

test('cruza só abre em setembro e só entre a mesma espécie', () => {
  expect(temCasal(ate(novaCarreira('t'), 1, 28).e)).toBe(false)
  expect(typeof juntarCasal(novaCarreira('t'), 'faisca', 'estrela')).toBe('string')
  const e = setembro()
  expect(temCasal(e)).toBe(true)
  expect(juntarCasal(e, 'trovao', 'estrela')).toMatch(/espécie/)
  expect(typeof juntarCasal(e, 'estrela', 'faisca')).toBe('string')
})

test('namoro tira 15 de fogo e o torneio daquela semana', () => {
  const e = ate(novaCarreira('t'), 1, 30).e
  const s = casal(e)
  const antes = e.aves[0]!
  expect(s.aves[0]!.estados.fogo).toBeCloseTo(antes.estados.fogo - 15)
  expect(podeCompetir(antes, e)).toBe(true)
  expect(podeCompetir(s.aves[0]!, s)).toBe(false)
  expect(podeCompetir(avancarSemana(s).estado.aves[0]!, avancarSemana(s).estado)).toBe(true)
})

test('viveiro sem reforma aceita um casal por vez, e dois depois', () => {
  const rica = { ...setembro(), dinheiro: 9000 }
  const comPar = liberar(comprar(rica, ofertas(rica).find((o) => o.ave.id === 'jurema')!) as Estado, 'jurema')
  expect(juntarCasal(casal(comPar), 'trovao', 'jurema')).toMatch(/ocupado/)
  const reformada = ate(comecarObra(comPar, 'viveiro') as Estado, 1, 31).e
  expect(typeof juntarCasal(casal(reformada), 'trovao', 'jurema')).toBe('object')
})

test('ovos na primeira semana, nascimento na terceira, desmame na oitava', () => {
  const { e, eventos } = comFilhotes()
  expect(eventos.map((x) => x.tipo).filter((t) => t !== 'encomenda' && t !== 'semNome')).toEqual(['ovos', 'nasceram'])
  for (const f of filhos(e)) {
    expect(idade(f, e)).toBe(0)
    expect(f).toMatchObject({ pai: 'Faísca', mae: 'Estrela', sexoConhecido: false, canto: 30, especie: 'coleiro' })
    expect(f.potencial.fibra).toBeGreaterThan(0)
  }
  expect(noQuintal(e)).toHaveLength(3)
  const d = ate(e, 1, 37)
  expect(d.eventos.map((x) => x.tipo)).toContain('desmamou')
  expect(noQuintal(d.e)).toHaveLength(3 + filhos(e).length)
})

test('anilha é cobrada por filhote', () => {
  const { e } = comFilhotes()
  const id = e.ninhadas[0]!
  expect(id.filhotes).toHaveLength(filhos(e).length)
  const semNinhada = ate({ ...e, ninhadas: [], aves: e.aves.filter((a) => !a.paiId), semana: 29, dinheiro: 0 }, 1, 32).e
  const comNinhada = ate({ ...e, ninhadas: [{ ...id, filhotes: [], ovos: 0 }], aves: e.aves.filter((a) => !a.paiId), semana: 29, dinheiro: 0 }, 1, 32).e
  expect(semNinhada.dinheiro - comNinhada.dinheiro).toBe(20 * filhos(comNinhada).length)
})

test('no máximo duas ninhadas por fêmea na temporada', () => {
  let e = casal(setembro())
  e = casal(ate(e, 1, 37).e)
  e = ate({ ...e, obras: { ...e.obras, gaiolas: { nivel: 1, semanas: 0 } } }, 1, 45).e
  expect(juntarCasal(e, 'faisca', 'estrela')).toMatch(/duas vezes/)
})

test('sem gaiola para o desmame, a semana não passa', () => {
  const { e } = comFilhotes()
  const cheia = { ...ate(e, 1, 36).e }
  const sobra = { ...cheia, aves: [...cheia.aves, ...[1, 2].map((i): Ave => ({ ...cheia.aves[0]!, id: `x${i}` }))] }
  expect(impedimento(cheia)).toBeNull()
  expect(impedimento(sobra)).toMatch(/gaiolas/)
  // com a obra em andamento, o avô dá um jeito até ela acabar
  expect(impedimento(comecarObra({ ...sobra, dinheiro: 5000 }, 'gaiolas') as Estado)).toBeNull()
  expect(impedimento({ ...sobra, obras: { ...sobra.obras, gaiolas: { nivel: 1, semanas: 0 } } })).toBeNull()
})

test('coleiro mostra o sexo na 28ª semana; o exame adianta', () => {
  const { e } = comFilhotes()
  const f = filhos(e)[0]!
  const naHora = ate(e, 2, 32 + 28 - 48)
  expect(naHora.eventos.filter((x) => x.tipo === 'sexo')).toHaveLength(filhos(e).length)
  expect(ate(e, 2, 11).e.aves.find((a) => a.id === f.id)!.sexoConhecido).toBe(false)
  const r = avancarSemana(pedirExame(e, f.id) as Estado).estado.aves.find((a) => a.id === f.id)!
  expect(r).toMatchObject({ sexoConhecido: true, sexo: f.sexo })
  expect(r.exame).toBeUndefined()
})

test('filhote vira adulto na temporada seguinte, treina e ensina sobre a mãe', () => {
  const { e } = comFilhotes()
  const { e: agosto, eventos } = ate(e, 2, 26)
  expect(eventos.filter((x) => x.tipo === 'adulta')).toHaveLength(filhos(e).length)
  const machos = filhos(agosto).filter((a) => a.sexo === 'macho')
  for (const m of machos) expect(podeCompetir(m, agosto)).toBe(true)
  for (const f of filhos(agosto).filter((a) => a.sexo === 'femea')) expect(podeCompetir(f, agosto)).toBe(false)
  expect(agosto.aves.find((a) => a.id === 'estrela')!.estudo).toBe(3 * machos.length)
})

test('professor melhor ensina melhor, e o mestre precisa dar aula', () => {
  const { e: berco } = comFilhotes()
  const e = ate(berco, 1, 37).e
  const id = filhos(e)[0]!.id
  const canto = (s: Estado) => ate(s, 2, 16).e.aves.find((a) => a.id === id)!.canto
  const campeao = comprarCd(e, filhos(e)[0]!, 'campeao') as Estado
  expect(e.dinheiro - campeao.dinheiro).toBe(400)
  expect((comprarCd(campeao, filhos(e)[0]!, 'campeao') as Estado).dinheiro).toBe(campeao.dinheiro)
  expect(canto(campeao)).toBeGreaterThan(60)
  expect(canto(e)).toBeLessThan(41)

  const comMestre = escolherMestre(e, id, 'faisca')
  const aluno = comMestre.aves.find((a) => a.id === id)!
  expect(comMestre.aves[0]!.plano).toEqual(['voadeira', 'professor'])
  expect(qualidadeDoProfessor(aluno, comMestre)).toBe(60)
  expect(qualidadeDoProfessor(aluno, mudarAve(comMestre, 'faisca', (a) => ({ ...a, plano: ['voadeira', 'passeio'] })))).toBe(40)
})

test('previsão usa as faixas visíveis e pune parentes', () => {
  const { e } = comFilhotes()
  const [faisca, estrela] = e.aves as [Ave, Ave]
  const filha = { ...filhos(e)[0]!, sexo: 'femea' as const }
  const s = { ...e, aves: e.aves.map((a) => (a.id === filha.id ? filha : a)) }
  expect(consanguinidadeDoCasal(faisca, estrela, s).palavra).toBe('nenhuma')
  expect(consanguinidadeDoCasal(faisca, filha, s)).toEqual({ f: 0.25, palavra: 'perigosa' })
  const [de, ate_] = previsao(faisca, estrela, s).fibra
  expect(de).toBe(Math.round((faixa(faisca, 'fibra')[0] + faixa(estrela, 'fibra')[0]) / 2 - 8))
  expect(ate_).toBeGreaterThan(de)
})

test('quem está com ninhada não pode ser doado, e o pedigree lembra de quem saiu', () => {
  const e = casal(setembro())
  expect(typeof doar(e, 'estrela')).toBe('string')
  expect(typeof doar(e, 'faisca')).toBe('string')
  const { e: f } = comFilhotes()
  const s = doar(ate(f, 1, 37).e, 'estrela') as Estado
  const [a, b] = filhos(s) as [Ave, Ave]
  expect(consanguinidadeDoCasal(a, b, s).f).toBe(0.25)
})
