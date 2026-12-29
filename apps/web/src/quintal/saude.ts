import { criarSorteio } from '@passarinheiro/motor'
import { abs, desmamada, ehAdulta, emMuda, emQuarentena, noQuintal, recemChegada, type Ave, type Campo, type Doenca } from './aves.ts'
import { mudarAve, reais, vagas, type Estado } from './estado.ts'

export const DOENCAS: Record<Doenca, { nome: string; sinal: string; custo: number; semanas: number; pega: boolean; estraga: Campo }> = {
  coccidiose: { nome: 'Coccidiose', sinal: 'está de penas arrepiadas e comendo pouco', custo: 180, semanas: 2, pega: true, estraga: 'folego' },
  acaro: { nome: 'Ácaro', sinal: 'se coça sem parar e respira com chiado', custo: 140, semanas: 2, pega: true, estraga: 'regularidade' },
  rouquidao: { nome: 'Rouquidão', sinal: 'abre o bico e quase não sai canto', custo: 90, semanas: 1, pega: false, estraga: 'ritmo' },
  asa: { nome: 'Asa dolorida', sinal: 'está com uma asa caída', custo: 220, semanas: 3, pega: false, estraga: 'folego' },
}
const TIPOS = Object.keys(DOENCAS) as Doenca[]

export type Racao = 'simples' | 'boa' | 'campea'
export const RACOES: Record<Racao, { nome: string; custo: number; energia: number; risco: number; faz: string }> = {
  simples: { nome: 'Mistura simples', custo: 0, energia: 0, risco: 1, faz: 'O básico, sem custo a mais.' },
  boa: { nome: 'Sementes selecionadas', custo: 4, energia: 2, risco: 0.8, faz: 'Mais 2 de energia por semana e menos doença.' },
  campea: { nome: 'Mesa de campeão', custo: 10, energia: 4, risco: 0.6, faz: 'Mais 4 de energia por semana e bem menos doença.' },
}
export const PREVENCAO = { porAve: 25, semanas: 12, risco: 0.35 }
export const RISCO_DA_ENFERMARIA = [1, 0.7, 0.5, 0.3] as const
const RISCO_BASE = 0.005
const CONTAGIO = 0.05
/** Antes disto o jogador ainda está aprendendo o básico. */
const COMECA = 48 + 31

export type EventoDeSaude =
  | { tipo: 'adoeceu'; ave: Ave }
  | { tipo: 'sarou'; nome: string }
  | { tipo: 'sequela'; nome: string; campo: Campo }

export const prevenido = (e: Estado) => abs(e) < e.prevenidoAte
export const semanasDeTratamento = (e: Estado, d: Doenca) => Math.max(1, DOENCAS[d].semanas - (e.obras.enfermaria.nivel >= 2 ? 1 : 0))

/** Chance de a ave adoecer nesta semana. */
export function risco(a: Ave, e: Estado): number {
  const { energia } = a.estados
  const cheio = noQuintal(e).length / vagas(e) > 0.85
  return (
    RISCO_BASE *
    (energia < 40 ? 4 : energia < 60 ? 2 : 1) *
    (emMuda(a, e) ? 1.5 : 1) *
    (cheio ? 1.5 : 1) *
    (ehAdulta(a, e) ? 1 : 1.3) *
    RACOES[e.racao].risco *
    RISCO_DA_ENFERMARIA[e.obras.enfermaria.nivel] *
    (prevenido(e) ? PREVENCAO.risco : 1)
  )
}
export const riscoEmPalavras = (a: Ave, e: Estado) => {
  const r = risco(a, e)
  return r < 0.004 ? 'baixo' : r < 0.01 ? 'normal' : 'alto'
}

export function tratar(e: Estado, id: string): Estado | string {
  const a = e.aves.find((x) => x.id === id)
  if (!a?.doenca) return 'Esta ave não está doente.'
  if (a.doenca.alta) return 'O tratamento já começou.'
  const { custo } = DOENCAS[a.doenca.tipo]
  if (e.dinheiro < custo) return `Faltam ${reais(custo - e.dinheiro)}.`
  const alta = abs(e) + semanasDeTratamento(e, a.doenca.tipo)
  return mudarAve({ ...e, dinheiro: e.dinheiro - custo }, id, (x) => ({ ...x, doenca: { ...x.doenca!, alta } }))
}
export const custoDaPrevencao = (e: Estado) => PREVENCAO.porAve * noQuintal(e).length
export function prevenir(e: Estado): Estado | string {
  const custo = custoDaPrevencao(e)
  if (e.dinheiro < custo) return `Faltam ${reais(custo - e.dinheiro)}.`
  return { ...e, dinheiro: e.dinheiro - custo, prevenidoAte: abs(e) + PREVENCAO.semanas }
}
export const trocarRacao = (e: Estado, racao: Racao): Estado => ({ ...e, racao })
/** Soltar antes da hora: se a ave trouxe doença, ela aparece agora e pode passar para as outras. */
export const liberar = (e: Estado, id: string): Estado => mudarAve(e, id, (a) => ({ ...a, solta: true }))

function curar(a: Ave): Ave {
  const sa = { ...a }
  delete sa.doenca
  return sa
}

export function andarSaude(antes: Estado): { estado: Estado; eventos: EventoDeSaude[] } {
  let e = antes
  const eventos: EventoDeSaude[] = []
  const hoje = abs(e)
  // Quem já estava doente e solto no quintal pode passar para as outras.
  const soltas = antes.aves.filter((a) => a.doenca && !a.doenca.alta && !emQuarentena(a, antes) && DOENCAS[a.doenca.tipo].pega)
  for (const a of antes.aves) {
    if (!desmamada(a, antes)) continue
    const s = criarSorteio(antes.semente, 'saude', hoje, a.id)
    if (a.doenca) {
      if (a.doenca.alta) {
        if (hoje < a.doenca.alta) continue
        e = mudarAve({ ...e, curadas: e.curadas + 1 }, a.id, curar)
        eventos.push({ tipo: 'sarou', nome: a.nome })
        continue
      }
      const sorte = s.uniforme()
      if (sorte < 0.2) {
        e = mudarAve(e, a.id, curar)
        eventos.push({ tipo: 'sarou', nome: a.nome })
      } else if (sorte > 0.82 && !a.doenca.sequela) {
        const campo = DOENCAS[a.doenca.tipo].estraga
        const perder = (n: number) => Math.max(1, n - 4)
        e = mudarAve(e, a.id, (x) => ({
          ...x, doenca: { ...x.doenca!, sequela: true }, potencial: { ...x.potencial, [campo]: perder(x.potencial[campo]) },
          ...(x.atributos && { atributos: { ...x.atributos, [campo]: perder(x.atributos[campo]) } }),
        }))
        eventos.push({ tipo: 'sequela', nome: a.nome, campo })
      }
      continue
    }
    if (hoje < COMECA) continue
    // Quem está em quarentena não pega dos outros, mas pode ter chegado doente.
    const isolada = emQuarentena(a, antes)
    const vizinha = isolada ? undefined : soltas.find((x) => x.id !== a.id)
    const chance = risco(a, antes) * (recemChegada(a, antes) ? 6 : 1) + (vizinha ? CONTAGIO * RACOES[antes.racao].risco : 0)
    if (s.uniforme() >= chance) continue
    const tipo = vizinha && s.uniforme() < 0.8 ? vizinha.doenca!.tipo : TIPOS[s.inteiro(TIPOS.length)]!
    e = mudarAve(e, a.id, (x) => ({ ...x, doenca: { tipo, desde: hoje } }))
    eventos.push({ tipo: 'adoeceu', ave: e.aves.find((x) => x.id === a.id)! })
  }
  return { estado: e, eventos }
}

/* ---------- preparo no dia da roda ---------- */
export type Preparo = 'nada' | 'femea' | 'capa' | 'aquecer'
export const PREPAROS: Record<Preparo, { nome: string; faz: string; forma: number; energia: number; fogo: number }> = {
  nada: { nome: 'Chegar e colocar na estaca', faz: 'Sem mexer na ave.', forma: 0, energia: 0, fogo: 0 },
  femea: { nome: 'Levar a fêmea', faz: 'Mais 14 de fogo, menos 4 de energia.', forma: 0, energia: -4, fogo: 14 },
  capa: { nome: 'Deixar encapado até a hora', faz: 'Menos 12 de fogo, mais 5 de energia.', forma: 0, energia: 5, fogo: -12 },
  aquecer: { nome: 'Chegar cedo e ambientar', faz: 'Mais 8 de forma, menos 6 de energia.', forma: 8, energia: -6, fogo: 0 },
}
/** A fêmea que acompanha precisa ser da mesma espécie e estar livre e saudável. */
export const acompanhante = (a: Ave, e: Estado) =>
  e.aves.find((f) => f.especie === a.especie && f.sexo === 'femea' && ehAdulta(f, e) && !f.doenca && !emQuarentena(f, e) && !e.ninhadas.some((n) => n.maeId === f.id && abs(e) - n.inicio < 8))
export function preparar(a: Ave, p: Preparo): Ave {
  const x = PREPAROS[p]
  const limitar = (n: number) => Math.min(100, Math.max(0, n))
  return { ...a, estados: { forma: limitar(a.estados.forma + x.forma), energia: limitar(a.estados.energia + x.energia), fogo: limitar(a.estados.fogo + x.fogo) } }
}
export const conselhoDoFogo = (fogo: number) =>
  fogo < 50 ? 'O fogo está baixo: assim ele esfria fácil. O ideal é entre 50 e 85.' : fogo > 85 ? 'O fogo está alto demais: ele vai querer briga. O ideal é entre 50 e 85.' : 'O fogo está no ponto, entre 50 e 85.'
