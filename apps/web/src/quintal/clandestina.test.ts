// @vitest-environment jsdom
import { expect, test } from 'vitest'
import { abs, podeCompetir, type Ave } from './aves.ts'
import {
  andarClandestina, autuar, chanceDeBatida, comprarSemOrigem, fecharClandestina, montarClandestina, nivelDeSuspeita, podemIrAoSitio, suspenso,
} from './clandestina.ts'
import { juntarCasal, type Evento } from './cruza.ts'
import { avancarSemana, carregar, novaCarreira, podemIr, proximaEtapa, type Estado } from './estado.ts'
import { liberar } from './saude.ts'
import { naoVende } from './negocio.ts'

const base: Estado = { ...novaCarreira('sitio'), ano: 2, semana: 27, dinheiro: 9000, reputacao: 40, avisos: ['licenca'] }
const convidado: Estado = { ...base, convite: { especie: 'coleiro', oferta: null } }
const faisca = base.aves[0]!
const irregular: Ave = { ...faisca, id: 'breu', nome: 'Breu', semRegistro: true }
/** Procura uma semente com ou sem batida. */
function roda(batida: boolean, e = convidado) {
  for (let i = 0; ; i++) {
    const s = { ...e, semente: `r${i}` }
    const r = montarClandestina(faisca, s)
    if ((r.minutoDaBatida !== null) === batida) return { s, r }
  }
}

test('convite só vem do segundo ano em diante, em semana ímpar, e dura uma semana', () => {
  let vieram = 0
  let ofertas = 0
  for (let i = 0; i < 40; i++) {
    let e: Estado = { ...novaCarreira(`c${i}`), folga: 'bico' }
    while (e.ano < 3) {
      const r = avancarSemana(e)
      const chegou = r.eventos.some((x) => x.tipo === 'convite')
      expect(!!r.estado.convite).toBe(chegou)
      e = r.estado
      if (!chegou) continue
      vieram++
      if (e.convite!.oferta) ofertas++
      expect(e.ano).toBe(2)
      expect(e.semana % 2).toBe(1)
      expect(podemIrAoSitio(e).every((a) => a.especie === e.convite!.especie)).toBe(true)
    }
  }
  // 12 semanas possíveis por ano, 35% cada
  expect(vieram / 40).toBeGreaterThan(3)
  expect(vieram / 40).toBeLessThan(5.5)
  expect(ofertas).toBeGreaterThan(0)
  expect(andarClandestina({ ...base, suspensoAte: abs(base) + 9 }).estado.convite).toBeNull()
})

test('sem batida: paga inscrição, recebe prêmio e não dá ponto nem fama', () => {
  const { s, r } = roda(false)
  expect(r.classificacao.length).toBeGreaterThan(10)
  const { estado, balanco } = fecharClandestina(s, 'faisca', r)
  expect(balanco).toBeNull()
  expect(estado.dinheiro).toBe(s.dinheiro - 200 + r.premio)
  expect(estado).toMatchObject({ reputacao: s.reputacao, resultados: [], suspeita: 10, clandestinas: 1, convite: null })
  expect(podeCompetir(estado.aves[0]!, estado)).toBe(false)
  expect(montarClandestina(faisca, s)).toEqual(r)
})

test('a batida para a prova, multa, suspende e não paga prêmio', () => {
  const { s, r } = roda(true)
  // o relógio da tela não pode denunciar a batida
  expect(r.prova.previsto).toBe(15)
  expect(r.prova.minutos).toBe(r.minutoDaBatida)
  expect(r.minutoDaBatida).toBeGreaterThanOrEqual(3)
  expect(r.minutoDaBatida).toBeLessThanOrEqual(14)
  expect(r.prova.falas.at(-1)!.texto).toContain('fiscalização')
  expect(r.premio).toBe(0)
  const { estado, balanco } = fecharClandestina(s, 'faisca', r)
  expect(balanco).toMatchObject({ multa: 1500, reincidente: false, semanas: 4 })
  expect(estado).toMatchObject({ dinheiro: s.dinheiro - 1700, reputacao: 25 })
  expect(suspenso(estado)).toBe(true)
  expect(podemIr({ ...estado, semana: 28 })).toEqual([])
  expect(proximaEtapa(estado)).toContain('Suspenso por 4')
  expect(suspenso({ ...estado, semana: 31 })).toBe(false)
})

test('ave registrada é levada em 4 de cada 10 batidas; sem registro, sempre', () => {
  let levou = 0
  for (let i = 0; i < 400; i++) if (autuar({ ...base, semente: `a${i}` }, ['faisca'], 'roda').balanco.levadas.length) levou++
  expect(Math.abs(levou / 400 - 0.4)).toBeLessThan(0.08)
  const { estado, balanco } = autuar({ ...base, aves: [...base.aves, irregular] }, ['breu'], 'casa')
  expect(balanco).toMatchObject({ multa: 4000, levadas: ['Breu'] })
  expect(estado.arquivo.at(-1)).toMatchObject({ id: 'breu', destino: 'apreendida' })
  expect(estado.reputacao).toBe(30)
})

test('segunda autuação em um ano vira processo e cassa a licença', () => {
  const e: Estado = { ...base, autuadoEm: abs(base) - 20, licenca: { semanas: 0 }, equipe: ['vendedor', 'tratador'], anuncios: [{ aveId: 'x', preco: 1 }] }
  const { estado, balanco } = autuar(e, ['faisca'], 'roda')
  expect(balanco).toMatchObject({ reincidente: true, perdeuLicenca: true })
  expect(estado).toMatchObject({ licenca: null, equipe: ['tratador'], anuncios: [], suspensoAte: 3 * 48 + 1 })
  expect(autuar({ ...e, autuadoEm: abs(base) - 60 }, ['faisca'], 'roda').balanco.reincidente).toBe(false)
})

test('suspeita sobe o risco até o teto e baixa com o tempo', () => {
  expect([0, 40, 100].map((suspeita) => chanceDeBatida({ ...base, suspeita }))).toEqual([0.08, 0.18, 0.33])
  expect([0, 15, 35, 60].map(nivelDeSuspeita)).toEqual(['limpo', 'comentado', 'visado', 'na mira'])
  expect(andarClandestina({ ...base, suspeita: 10 }).estado.suspeita).toBe(9)
  let batidas = 0
  for (let i = 0; i < 2000; i++) {
    const r = andarClandestina({ ...base, semente: `h${i}`, suspeita: 50, aves: [...base.aves, irregular] })
    if (r.eventos.some((x: Evento) => x.tipo === 'batidaEmCasa')) batidas++
  }
  expect(Math.abs(batidas / 2000 - 0.02)).toBeLessThan(0.012)
})

test('ave sem registro não compete, não se vende e passa isso aos filhotes', () => {
  const oferta = { ave: irregular, preco: 700 }
  const e = liberar(comprarSemOrigem({ ...convidado, convite: { especie: 'coleiro', oferta } }) as Estado, 'breu')
  expect(e).toMatchObject({ dinheiro: 8300, suspeita: 5, convite: { oferta: null } })
  const breu = e.aves.at(-1)!
  expect(podeCompetir(breu, e)).toBe(false)
  expect(podemIrAoSitio(e).map((a) => a.id)).toContain('breu')
  expect(naoVende({ ...breu, paiId: 'x' }, e)).toContain('sem registro')
  const setembro = { ...e, semana: 30, convite: null }
  expect(juntarCasal(setembro, 'breu', 'estrela')).toContain('sem direito a anilha')
  let s = juntarCasal(setembro, 'breu', 'estrela', true) as Estado
  expect(s.ninhadas[0]!.semAnilha).toBe(true)
  for (let i = 0; i < 3; i++) s = avancarSemana(s).estado
  for (const a of s.aves.filter((x) => x.paiId)) expect(a.semRegistro).toBe(true)
})

test('save da quinta versão continua', () => {
  const e = novaCarreira('v5')
  const novos = ['convite', 'suspeita', 'suspensoAte', 'autuadoEm', 'clandestinas', 'sitio', 'campeoes', 'copaEm', 'copas', 'racao', 'prevenidoAte', 'curadas']
  localStorage.setItem('passarinheiro.carreira', JSON.stringify({ ...Object.fromEntries(Object.entries(e).filter(([k]) => !novos.includes(k))), versao: 5 }))
  expect(carregar()).toEqual(e)
})
