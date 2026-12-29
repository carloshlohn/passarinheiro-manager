import { BALANCEAMENTO } from './balanceamento.ts'
import type { Concorrente } from './tipos.ts'

const T = BALANCEAMENTO.treino

export type Atividade = keyof typeof T.atividades

export interface AveEmTreino {
  /** Fêmeas não têm atributos nem potencial de roda: só cuidam da forma. */
  atributos?: Concorrente['atributos']
  potencial?: Concorrente['atributos']
  estados: Concorrente['estados']
}

const limitar = (n: number) => Math.min(100, Math.max(0, n))

/** Aplica os dois turnos e o fim de semana. `instalacoes` multiplica o ganho de cada atividade. */
export function treinarSemana<A extends AveEmTreino>(
  ave: A,
  turnos: readonly [Atividade, Atividade],
  instalacoes: Partial<Record<Atividade, number>> = {},
): A {
  const estados = { ...ave.estados }
  const atributos = ave.atributos && { ...ave.atributos }
  const { potencial } = ave

  for (const turno of turnos) {
    const a = T.atividades[turno]
    if (!atributos && turno !== 'voadeira' && turno !== 'descanso') {
      throw new Error(`Fêmea não faz ${turno}`)
    }
    if (atributos && potencial) {
      const ganhar = (campo: keyof typeof atributos, taxa: number) => {
        atributos[campo] += taxa * (instalacoes[turno] ?? 1) * Math.max(0, potencial[campo] - atributos[campo])
      }
      if (a.principal) ganhar(a.principal, T.taxaPrincipal)
      if (a.secundario) ganhar(a.secundario, T.taxaSecundaria)
    }
    estados.forma = limitar(estados.forma + a.forma)
    estados.energia = limitar(estados.energia + a.energia)
    if (atributos) estados.fogo = limitar(estados.fogo + a.fogo)
  }

  const f = T.fimDeSemana
  estados.forma = limitar(estados.forma + f.forma)
  estados.energia = limitar(estados.energia + f.energia)
  if (atributos) estados.fogo += (f.fogoMeta - estados.fogo) * f.fogoVolta
  return atributos ? { ...ave, estados, atributos } : { ...ave, estados }
}

/** Troca de penas: só descanso, e a forma cai até um piso. */
export function semanaDeMuda<A extends AveEmTreino>(ave: A): A {
  const treinada = treinarSemana(ave, ['descanso', 'descanso'])
  const { forma } = ave.estados
  const { muda } = T
  return {
    ...treinada,
    estados: { ...treinada.estados, forma: Math.min(forma, Math.max(muda.formaMinima, forma + muda.forma)) },
  }
}
