// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from './App.tsx'
import { cartaoDe, codigoDoCartao } from './quintal/amigos.ts'
import { juntarCasal } from './quintal/cruza.ts'
import { avancarSemana, carregar, gravar as gravarDeVerdade, novaCarreira, type Estado } from './quintal/estado.ts'

vi.mock('./quintal/imagens.ts', () => ({ url: () => '', carregarImagens: async () => new Map() }))
beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})
afterEach(cleanup)
const clicar = (nome: string | RegExp) => fireEvent.click(screen.getAllByRole('button', { name: nome })[0]!)
/** Quase todo teste começa com o personagem já criado. */
const gravar = (e: Estado) => gravarDeVerdade({ ...e, avisos: [...e.avisos, 'criador'] })
/** Responde às falas da frente até chegar a vez de quem interessa. */
const ate = (nome: RegExp) => {
  for (let i = 0; i < 12 && !screen.queryByRole('dialog', { name: nome }); i++) fireEvent.click(document.querySelector('.opcoes button:last-child')!)
  return screen.getByRole('dialog', { name: nome })
}
const naSemana = (n: number) => {
  let e: Estado = novaCarreira('teste')
  while (e.semana < n) e = avancarSemana(e).estado
  gravar(e)
}

test('carreira nova começa com o avô, e o diálogo termina no quintal', async () => {
  render(<App />)
  fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Ana' } })
  clicar('Mulher')
  clicar('Cabelo: próximo')
  clicar('Começar no quintal do vô')
  expect(carregar()!.criador).toMatchObject({ nome: 'Ana', genero: 'mulher', cabelo: 4 })
  expect(screen.getByRole('dialog', { name: 'Vô Tonico' })).toBeTruthy()
  for (const o of ['E os passarinhos, vô?', 'Quando é o torneio?', 'E se eu puxar demais?', 'Deixa comigo']) clicar(o)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(await screen.findByRole('button', { name: 'Mercado' })).toBeTruthy()
})

test('avançar a semana abre a cena do rival e a escolha muda a ave', () => {
  naSemana(21)
  render(<App />)
  clicar('Avançar semana')
  expect(ate(/Nestor/)).toBeTruthy()
  const antes = carregar()!.aves[0]!.estados.fogo
  clicar(/Canta aí/)
  expect(screen.getByRole('status').textContent).toContain('fogo')
  expect(carregar()!.aves[0]!.estados.fogo).toBeCloseTo(antes + 6)
})

test('plano de treino muda e fica salvo', () => {
  naSemana(21)
  render(<App />)
  clicar(/^Faísca/)
  clicar('Escuta')
  expect(carregar()!.aves[0]!.plano).toEqual(['escuta', 'passeio'])
})

test('a ficha prevê o ganho do treino, e a semana seguinte mostra quanto subiu', () => {
  naSemana(21)
  render(<App />)
  clicar(/^Faísca/)
  expect(screen.getByText('Esta semana deve render').parentElement!.textContent).toMatch(/\+\d,\d Fôlego/)
  clicar('Voltar')
  clicar('Avançar semana')
  while (document.querySelector('.opcoes button')) fireEvent.click(document.querySelector('.opcoes button:last-child')!)
  expect(screen.getAllByRole('button', { name: /^Faísca/ })[0]!.textContent).toMatch(/Geral \d+ \+\d,\d/)
  clicar(/^Faísca/)
  expect(screen.getByText(/desde que começou a treinar aqui/)).toBeTruthy()
})

test('dá para treinar uma ave atrás da outra sem sair da tela das aves', () => {
  naSemana(21)
  render(<App />)
  clicar('Aves')
  const tela = within(screen.getByRole('dialog', { name: 'Suas aves' }))
  expect(tela.getByRole('heading', { name: 'Faísca' })).toBeTruthy()
  fireEvent.click(within(tela.getByRole('group', { name: 'Manhã' })).getByRole('button', { name: 'Escuta' }))
  fireEvent.click(tela.getByRole('button', { name: /^Trovão/ }))
  expect(tela.getByRole('heading', { name: 'Trovão' })).toBeTruthy()
  fireEvent.click(within(tela.getByRole('group', { name: 'Tarde' })).getByRole('button', { name: 'Escuta' }))
  expect(screen.getByRole('dialog', { name: 'Suas aves' })).toBeTruthy()
  expect(carregar()!.aves.filter((a) => a.sexo === 'macho').map((a) => a.plano)).toEqual([['escuta', 'passeio'], ['passeio', 'escuta']])
})

test('doar uma ave mantém a tela das aves aberta, com outra ave', () => {
  naSemana(21)
  vi.stubGlobal('confirm', () => true)
  render(<App />)
  clicar(/^Trovão/)
  clicar('Família')
  clicar('Doar para outro criador')
  expect(within(screen.getByRole('dialog', { name: 'Suas aves' })).getByRole('heading', { name: 'Faísca' })).toBeTruthy()
})

test('cada atributo e cada estado diz o que faz', () => {
  naSemana(21)
  render(<App />)
  clicar(/^Faísca/)
  // o status fica no alto em qualquer aba, sem rolar
  for (const x of ['Forma', 'Energia', 'Fogo']) expect(document.querySelector('.cabecalho')!.textContent).toContain(x)
  clicar('Atributos')
  for (const t of [/Coragem na roda/, /canta por minuto/, /até o fim da prova/, /minuto muito fraco/, /pia menos/]) expect(screen.getByText(t)).toBeTruthy()
  clicar('Estado')
  expect(screen.getByText(/entre 50 e 85/)).toBeTruthy()
})

test('a voadeira explica o treino e muda o turno de cada macho', async () => {
  naSemana(21)
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Voadeira' }))
  expect(screen.getByText(/Forma \+4, energia -6/)).toBeTruthy()
  clicar('Faísca de manhã')
  clicar('Faísca à tarde')
  expect(carregar()!.aves[0]!.plano).toEqual(['descanso', 'voadeira'])
})

test('o cachorro do quintal é o Orelha, e aceita carinho', async () => {
  naSemana(21)
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Orelha' }))
  clicar('Fazer carinho')
  expect(screen.getByRole('button', { name: 'Bom menino, Orelha' })).toBeTruthy()
})

test('torneio vai da inscrição ao resultado e não se repete na semana', async () => {
  naSemana(26)
  render(<App />)
  clicar('Ir ao torneio')
  clicar('Levar Faísca')
  fireEvent.click(await screen.findByRole('button', { name: 'Colocar na estaca' }))
  await screen.findByRole('button', { name: 'Pular' })
  clicar('Pular')
  clicar('Ver a apuração')
  clicar(/Vai para a final|Assistir à final/)
  clicar('Pular')
  clicar('Ver a apuração')
  clicar('Voltar para o quintal')
  expect(carregar()!.resultados).toHaveLength(1)
  // a roda de trinca continua aberta; a de coleiro, não
  clicar('Ir ao torneio')
  expect(screen.queryByRole('button', { name: 'Levar Faísca' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Levar Trovão' })).toBeTruthy()
  expect(carregar()!.metas).toContain('final')
})

test('dá para pular a etapa', () => {
  naSemana(26)
  render(<App />)
  clicar('Ir ao torneio')
  clicar(/Seguir sem competir/)
  expect(carregar()!.semana).toBe(27)
})

test('o caderno mostra a espécie de cada ave', () => {
  naSemana(21)
  render(<App />)
  expect(screen.getAllByRole('button', { name: /^Faísca\s*Coleiro/ })[0]).toBeTruthy()
  expect(screen.getAllByRole('button', { name: /^Trovão\s*Trinca-ferro/ })[0]).toBeTruthy()
})

test('do casal ao batismo e ao professor', async () => {
  // procura uma carreira em que os ovos vinguem
  let e = novaCarreira('x')
  for (let i = 0; !e.aves.some((a) => a.paiId); i++) {
    e = novaCarreira(`s${i}`)
    while (e.semana < 29) e = avancarSemana(e).estado
    gravar(e)
    e = juntarCasal(e, 'faisca', 'estrela') as Estado
    for (let k = 0; k < 3; k++) e = avancarSemana(e).estado
  }
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Cruza' }))
  clicar('Estrela')
  clicar('Faísca')
  clicar('Juntar Faísca e Estrela')
  expect(carregar()!.ninhadas).toHaveLength(1)
  clicar('Voltar')
  for (let k = 0; k < 3; k++) {
    clicar(/^(Avançar semana|Ir ao torneio)$/)
    if (screen.queryByRole('button', { name: /Seguir sem competir/ })) clicar(/Seguir sem competir/)
    while (!screen.queryAllByLabelText(/^Filhote/).length && screen.queryByRole('dialog')) {
      const d = screen.getByRole('dialog')
      fireEvent.click(d.querySelector('.opcoes button:last-child')!)
    }
  }
  fireEvent.change(screen.getAllByLabelText(/^Filhote/)[0]!, { target: { value: 'Campeão' } })
  clicar(/Colocar a/)
  expect(carregar()!.aves.map((a) => a.nome)).toContain('Campeão')
})

test('na muda dá para avançar até maio de uma vez', () => {
  let e = novaCarreira('muda')
  while (e.ano < 2) e = avancarSemana(e).estado
  gravar(e)
  render(<App />)
  clicar(/até maio/)
  expect(carregar()).toMatchObject({ ano: 2, semana: 13 })
})

test('ranking e metas abrem pelo caderno', () => {
  naSemana(28)
  render(<App />)
  clicar(/^Campeonatos/)
  expect(screen.getAllByText(/Campeonato de Coleiro, divisão Bairro/).length).toBeGreaterThan(0)
  expect(screen.getByText(/° Criadouro do Avô/, { selector: 'td' })).toBeTruthy()
  clicar(/^Ver os/)
  expect(screen.getByText(/° Nestor Bico de Ouro/, { selector: 'td' })).toBeTruthy()
  clicar('Voltar')
  clicar(/^Meta do avô/)
  expect(screen.getByText(/Cumpridas: 0 de/)).toBeTruthy()
})

test('proposta de patrocínio vira contrato', () => {
  gravar({ ...novaCarreira('p'), semana: 26, reputacao: 30, avisos: ['licenca'] })
  render(<App />)
  clicar('Ir ao torneio')
  clicar(/Seguir sem competir/)
  expect(ate(/Valdir/)).toBeTruthy()
  clicar(/2 vitórias/)
  expect(carregar()!.patrocinio).toMatchObject({ marca: 'Ração Canta Galo', alvo: 2 })
})

test('oficina: do fim de semana à gaiola vendida', async () => {
  gravar({ ...novaCarreira('of'), semana: 30 })
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Oficina' }))
  clicar('Fazer um bico')
  expect(carregar()!.folga).toBe('bico')
  clicar('Fazer')
  expect(carregar()).toMatchObject({ folga: 'oficina', bancada: { emObra: { modelo: 'simples' } } })
  clicar('Voltar')
  clicar(/Avançar semana|Ir ao torneio/)
  if (screen.queryByRole('button', { name: /Seguir sem competir/ })) clicar(/Seguir sem competir/)
  while (!screen.queryByRole('button', { name: 'Ir para a oficina' })) fireEvent.click(document.querySelector('.opcoes button:last-child')!)
  clicar('Ir para a oficina')
  clicar(/^Vender por/)
  expect(carregar()!.bancada).toMatchObject({ prontas: [], vendidas: 1 })
  expect(carregar()!.metas).toContain('gaiola')
})

test('mercado: contratar, disputar um lote e ver o lote sair', () => {
  gravar({ ...novaCarreira('merc'), ano: 2, semana: 14, dinheiro: 90000, reputacao: 9 })
  render(<App />)
  clicar(/^Mercado/)
  clicar('Equipe')
  clicar(/Contratar por R\$ 40/)
  expect(carregar()!.equipe).toEqual(['tratador'])
  clicar('Leilão')
  const quantos = screen.getAllByRole('button', { name: /^Disputar/ }).length
  clicar(/^Disputar/)
  while (!screen.queryByRole('button', { name: /^Pagar e levar/ })) clicar(/^Dar R/)
  clicar(/^Pagar e levar/)
  expect(carregar()).toMatchObject({ arremates: 1 })
  // a ave nova ganha nome antes de voltar para os lotes
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Trovoada' } })
  clicar('Dar este nome')
  expect(carregar()!.aves.at(-1)!.nome).toBe('Trovoada')
  expect(screen.getAllByRole('button', { name: /^Disputar/ })).toHaveLength(quantos - 1)
})

test('convite do portão: recusar é simples, ir leva à roda e volta', async () => {
  const e: Estado = { ...novaCarreira('port'), ano: 2, semana: 27, convite: { especie: 'coleiro', oferta: null } }
  gravar(e)
  const { unmount } = render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Portão' }))
  clicar('Recusar o convite')
  expect(carregar()).toMatchObject({ convite: null, clandestinas: 0 })
  unmount()
  gravar(e)
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Portão' }))
  clicar('Ir com Faísca')
  clicar('Pular')
  clicar(/Ver quem levou|Encarar a fiscalização/)
  clicar('Voltar para o quintal')
  expect(carregar()).toMatchObject({ convite: null, clandestinas: 1, resultados: [] })
  expect(screen.getByRole('dialog', { name: 'Vô Tonico' })).toBeTruthy()
})

test('levar a carreira: o código de um lugar abre no outro', async () => {
  const antiga: Estado = { ...novaCarreira('mudanca'), ano: 5, semana: 20, dinheiro: 7777 }
  const { empacotar } = await import('./quintal/bagagem.ts')
  const codigo = await empacotar(antiga)
  render(<App />)
  clicar('Já tenho uma carreira')
  fireEvent.change(screen.getByLabelText('Código da carreira'), { target: { value: 'errado' } })
  clicar('Conferir código')
  expect(await screen.findByText(/não é um código de carreira/)).toBeTruthy()
  fireEvent.change(screen.getByLabelText('Código da carreira'), { target: { value: codigo } })
  clicar('Conferir código')
  fireEvent.click(await screen.findByRole('button', { name: 'Continuar esta carreira' }))
  expect(carregar()).toMatchObject({ semente: 'mudanca', ano: 5, dinheiro: 7777 })
})

test('cada espécie tem o seu campeonato na inscrição', () => {
  naSemana(26)
  render(<App />)
  clicar('Ir ao torneio')
  const secao = (nome: string) => screen.getByRole('heading', { name: nome }).closest('section')!
  expect(secao('Campeonato de Coleiro').textContent).toContain('Levar Faísca')
  expect(secao('Campeonato de Coleiro').textContent).not.toContain('Trovão')
  clicar(/^Trinca-ferro/)
  expect(secao('Campeonato de Trinca-ferro').textContent).toContain('Levar Trovão')
  expect(screen.queryByText('Campeonato de Curió')).toBeNull()
})

test('nome e escudo do criadouro ficam salvos e aparecem no jornal', () => {
  naSemana(28)
  render(<App />)
  clicar(/^Passarinheiro Manager/)
  fireEvent.change(screen.getByLabelText('Nome do criadouro'), { target: { value: 'Canto da Serra' } })
  clicar('Nota')
  clicar('Fundo verde')
  clicar('Salvar nome e escudo')
  expect(carregar()!.clube).toMatchObject({ nome: 'Canto da Serra', escudo: { simbolo: 1, cor: 2 } })
  clicar(/^Jornal da semana/)
  expect(screen.getByRole('dialog', { name: 'Jornal da semana' }).textContent).toContain('Canto da Serra')
})

test('ave antiga também troca de nome na ficha', () => {
  naSemana(21)
  render(<App />)
  clicar(/^Faísca/)
  clicar('Família')
  fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'Raio' } })
  clicar('Trocar')
  expect(carregar()!.aves[0]!.nome).toBe('Raio')
})

test('canto clássico vai do preparo à planilha dos juízes', async () => {
  const n = novaCarreira('cla')
  const curio = { ...n.aves[0]!, id: 'c', nome: 'Seresta', especie: 'curio' as const, dialeto: 'praia' as const }
  gravar({ ...n, semana: 29, sitio: true, avisos: ['clube', 'classico'], aves: [...n.aves, curio] })
  render(<App />)
  clicar('Ir ao torneio')
  clicar('Apresentar Seresta')
  fireEvent.click(await screen.findByRole('button', { name: 'Pendurar na estaca' }))
  clicar('Pular')
  clicar('Ver as notas')
  expect(screen.getByRole('dialog', { name: 'Planilha dos juízes' }).textContent).toContain('Colocação das notas')
  clicar('Voltar para o quintal')
  expect(carregar()!.classicos).toHaveLength(1)
})

test('reserva: do casal ao viveiro e à porta aberta', async () => {
  vi.stubGlobal('confirm', () => true)
  const n = novaCarreira('res')
  const bicudo = (id: string, sexo: 'macho' | 'femea') => ({ ...n.aves[0]!, id, nome: id, sexo, especie: 'bicudo' as const })
  gravar({ ...n, semana: 30, sitio: true, reputacao: 50, dinheiro: 20000, avisos: ['clube', 'reserva', 'classico', 'licenca'], aves: [...n.aves, bicudo('Rei', 'macho'), bicudo('Lua', 'femea')] })
  const { unmount } = render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Reserva' }))
  clicar('Entrar na parceria')
  clicar(/^Fazer os exames/)
  const e = carregar()!
  expect(e.reserva!.viveiro).toHaveLength(1)
  unmount()
  gravar({ ...e, semana: 34 })
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Reserva' }))
  clicar('Abrir as portas')
  expect(carregar()!.reserva).toMatchObject({ viveiro: [], soltos: 2 })
  expect(screen.getByText('As portas estão abertas')).toBeTruthy()
})

test('roda entre amigos: o link traz o cartão, e a roda vai até o campeão', async () => {
  const outro = { ...novaCarreira('zé'), clube: { ...novaCarreira('zé').clube, nome: 'Rancho do Zé' } }
  history.replaceState(null, '', `/#${codigoDoCartao(cartaoDe(outro.aves[0]!, outro))}`)
  naSemana(21)
  render(<App />)
  expect((await screen.findByRole('alert')).textContent).toContain('Rancho do Zé')
  expect(location.hash).toBe('')
  // sem nome no criadouro, primeiro vem o batismo; depois a tela volta com o cartão
  clicar('Dar nome ao criadouro')
  fireEvent.change(screen.getByLabelText('Nome do criadouro'), { target: { value: 'Canto da Serra' } })
  clicar('Salvar nome e escudo')
  const antes = carregar()
  clicar('Abrir a roda')
  clicar('Começar a rodada 1')
  clicar('Pular')
  clicar('Ver a tabela')
  clicar('Ir direto ao resultado')
  expect(screen.getByRole('heading', { name: /venceu!/ })).toBeTruthy()
  expect((screen.getByLabelText('Texto para mandar') as HTMLTextAreaElement).value).toContain('#RODA1.')
  expect(carregar()).toEqual(antes)
})

test('comprar ave: batiza, e a Renata pergunta quanto custou', async () => {
  gravar({ ...novaCarreira('re'), avisos: ['renata'] })
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Mercado' }))
  clicar('Comprar por R$ 980')
  clicar('Manter Pingo')
  clicar('Voltar')
  expect(ate(/Renata/).textContent).toContain('Quanto você pagou?')
  clicar(/Ganhei de presente/)
  expect(carregar()!.casa).toMatchObject({ confianca: 70, segredos: [{ ave: 'Pingo', dito: 0 }] })
  clicar('Pois é...')
  clicar('Renata')
  clicar(/Contar a verdade/)
  expect(carregar()!.casa).toMatchObject({ confianca: 65, segredos: [] })
})

test('rolo com o Keko: escolhe a ave, ajusta a volta e fecha', async () => {
  const n = novaCarreira('ro')
  gravar({ ...n, dinheiro: 90000, avisos: ['renata'], lendas: { ...n.lendas, conheceu: { keko: 69 }, visita: { quem: 'keko', desde: 69, paciencia: 5 } } })
  render(<App />)
  fireEvent.click(await screen.findByRole('button', { name: 'Rolo' }))
  fireEvent.click(screen.getAllByRole('button', { name: /^Trovão/ }).at(-1)!)
  for (let i = 0; i < 12; i++) clicar('Mais 500')
  clicar(/^Propor/)
  const e = carregar()!
  expect(e.lendas.rolos.keko).toBe(1)
  expect(e.aves.map((a) => a.id)).not.toContain('trovao')
  expect(e.dinheiro).toBe(90000 - 6000 + 200) // a primeira meta do rolo paga 200
  expect(screen.getByRole('dialog', { name: 'Ave nova no quintal' })).toBeTruthy()
})

test('jogando de mulher, o marido é o Rafael, na conversa e na tela', async () => {
  const n = novaCarreira('mul')
  gravar({ ...n, criador: { ...n.criador, nome: 'Ana', genero: 'mulher' }, avisos: ['renata'], casa: { ...n.casa, perguntas: [{ ave: 'Pingo', preco: 900, tinha: 2500 }] } })
  render(<App />)
  expect(screen.getByRole('dialog', { name: 'Rafael, seu marido' })).toBeTruthy()
  clicar(/^A verdade/)
  expect(document.querySelector('.papo')!.textContent).toContain('Obrigado por')
  clicar(/ir com calma/)
  fireEvent.click(await screen.findByRole('button', { name: 'Rafael' }))
  expect(screen.getByRole('dialog', { name: 'Você e o Rafael' }).textContent).toContain('O que ele não sabe')
  expect(document.body.textContent).not.toMatch(/Renata|\[|\{/)
})

test('quem já jogava é convidado a montar o personagem, sem perder nada', async () => {
  gravarDeVerdade({ ...novaCarreira('velha'), semana: 30, dinheiro: 4321 })
  render(<App />)
  clicar('Montar meu personagem')
  fireEvent.change(screen.getByLabelText('Seu nome'), { target: { value: 'Beto' } })
  clicar('Salvar')
  expect(carregar()).toMatchObject({ dinheiro: 4321, semana: 30, criador: { nome: 'Beto' } })
})
