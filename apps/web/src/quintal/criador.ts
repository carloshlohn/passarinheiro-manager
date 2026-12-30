import type { Estado } from './estado.ts'

/* Quem joga: nome, aparência e gênero. O gênero muda as falas e com quem a pessoa é casada. */

export const TONS = {
  pele: ['Clara', 'Morena clara', 'Morena', 'Negra'],
  cabelo: ['Curto', 'Raspado', 'Cacheado', 'Comprido', 'Rabo de cavalo', 'Coque', 'Chanel', 'Black power'],
  corDoCabelo: ['Preto', 'Castanho', 'Loiro', 'Ruivo', 'Grisalho'],
  barba: ['Sem barba', 'Bigode', 'Barba'],
  roupa: ['Verde', 'Azul', 'Laranja', 'Amarela', 'Roxa', 'Preta', 'Branca', 'Turquesa'],
  chapeu: ['Sem chapéu', 'Palha', 'Boné', 'Boiadeiro'],
} as const
export type Traco = keyof typeof TONS
export const TRACOS = Object.keys(TONS) as Traco[]
export type Criador = { nome: string; genero: 'homem' | 'mulher' } & Record<Traco, number>

export const TAMANHO_DO_NOME_DO_CRIADOR = 20
export const criadorPadrao = (): Criador => ({ nome: 'Criador', genero: 'homem', pele: 1, cabelo: 0, corDoCabelo: 1, barba: 0, roupa: 0, chapeu: 0 })
export const mulherPadrao = (): Criador => ({ ...criadorPadrao(), nome: 'Criadora', genero: 'mulher', cabelo: 3 })

/** Aceita só o que existe nas listas: a aparência pode vir de uma carreira trazida de fora. */
export function lerCriador(x: unknown): Criador {
  const c = (x && typeof x === 'object' ? x : {}) as Partial<Criador>
  const base = criadorPadrao()
  const tracos = Object.fromEntries(TRACOS.map((t) => {
    const v = c[t]
    return [t, typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < TONS[t].length ? v : base[t]]
  })) as Record<Traco, number>
  return {
    ...tracos, genero: c.genero === 'mulher' ? 'mulher' : 'homem',
    nome: (typeof c.nome === 'string' && c.nome.trim().slice(0, TAMANHO_DO_NOME_DO_CRIADOR)) || base.nome,
  }
}
export function salvarCriador(e: Estado, c: Criador): Estado | string {
  const nome = c.nome.trim().replace(/\s+/g, ' ')
  if (!nome) return 'Escolha um nome.'
  return { ...e, criador: lerCriador({ ...c, nome, barba: c.genero === 'mulher' ? 0 : c.barba }), avisos: [...new Set([...e.avisos, 'criador'])] }
}

/** Troca as marcas do texto: {neto/neta} fala de quem joga, [ela/ele], de quem é casado com essa pessoa, e @nome é o nome dela. */
export const falar = (texto: string, { genero, nome }: Pick<Criador, 'genero' | 'nome'>) =>
  texto.replace(/\{([^{}/]*)\/([^{}/]*)\}|\[([^[\]/]*)\/([^[\]/]*)\]/g, (_, homem, mulher, dela, dele) =>
    (genero === 'homem' ? homem ?? dela : mulher ?? dele) ?? '').replaceAll('@nome', () => nome)
