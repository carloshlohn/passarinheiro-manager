/** Aleatoriedade repetível: a mesma chave sempre gera a mesma sequência. */
export interface Sorteio {
  /** De 0 (inclusive) a 1 (exclusive). */
  uniforme(): number
  normal(media: number, desvio: number): number
  poisson(media: number): number
  /** Inteiro de 0 a limite - 1. */
  inteiro(limite: number): number
  embaralhar<T>(itens: readonly T[]): T[]
}

/** Hash cyrb128: transforma o texto em quatro inteiros de 32 bits. */
function espalhar(texto: string): [number, number, number, number] {
  let a = 1779033703
  let b = 3144134277
  let c = 1013904242
  let d = 2773480762
  for (let i = 0; i < texto.length; i++) {
    const k = texto.charCodeAt(i)
    a = b ^ Math.imul(a ^ k, 597399067)
    b = c ^ Math.imul(b ^ k, 2869860233)
    c = d ^ Math.imul(c ^ k, 951274213)
    d = a ^ Math.imul(d ^ k, 2716044179)
  }
  a = Math.imul(c ^ (a >>> 18), 597399067)
  b = Math.imul(d ^ (b >>> 22), 2869860233)
  c = Math.imul(a ^ (c >>> 17), 951274213)
  d = Math.imul(b ^ (d >>> 19), 2716044179)
  a ^= b ^ c ^ d
  return [a, b ^ a, c ^ a, d ^ a]
}

/** Gerador sfc32. */
function gerador([a, b, c, d]: [number, number, number, number]): () => number {
  return () => {
    const t = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
}

export function criarSorteio(...partes: (string | number)[]): Sorteio {
  const uniforme = gerador(espalhar(JSON.stringify(partes)))
  for (let i = 0; i < 12; i++) uniforme()

  const inteiro = (limite: number) => Math.floor(uniforme() * limite)

  return {
    uniforme,
    inteiro,
    normal(media, desvio) {
      const raio = Math.sqrt(-2 * Math.log(1 - uniforme()))
      return media + desvio * raio * Math.cos(2 * Math.PI * uniforme())
    },
    poisson(media) {
      if (media <= 0) return 0
      const limite = Math.exp(-media)
      let total = 0
      let produto = uniforme()
      while (produto > limite) {
        total++
        produto *= uniforme()
      }
      return total
    },
    embaralhar(itens) {
      const copia = [...itens]
      for (let i = copia.length - 1; i > 0; i--) {
        const j = inteiro(i + 1)
        ;[copia[i], copia[j]] = [copia[j]!, copia[i]!]
      }
      return copia
    },
  }
}
