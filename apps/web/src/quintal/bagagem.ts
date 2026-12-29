import { lerCarreira, novaCarreira, type Estado } from './estado.ts'

const MARCA = 'PASSARINHEIRO1:'

async function passar(dados: Uint8Array<ArrayBuffer>, por: CompressionStream | DecompressionStream) {
  const escrita = por.writable.getWriter()
  // Um código estragado falha nos dois lados; quem responde por isso é a leitura.
  void escrita.write(dados).catch(() => {})
  void escrita.close().catch(() => {})
  return new Uint8Array(await new Response(por.readable).arrayBuffer())
}

/** Carreira inteira num texto que se copia e cola. */
export async function empacotar(e: Estado): Promise<string> {
  const bytes = await passar(new TextEncoder().encode(JSON.stringify(e)), new CompressionStream('gzip'))
  let binario = ''
  for (let i = 0; i < bytes.length; i += 8192) binario += String.fromCharCode(...bytes.subarray(i, i + 8192))
  return MARCA + btoa(binario)
}

/** Abre o texto e converte versões antigas. O gzip já acusa texto cortado ou trocado. */
export async function desempacotar(texto: string): Promise<Estado | string> {
  const limpo = texto.replace(/\s+/g, '')
  if (!limpo.startsWith(MARCA)) return 'Isso não é um código de carreira. Copie o texto inteiro, desde PASSARINHEIRO1.'
  try {
    const bytes = Uint8Array.from(atob(limpo.slice(MARCA.length)), (c) => c.charCodeAt(0))
    const e = lerCarreira(new TextDecoder().decode(await passar(bytes, new DecompressionStream('gzip'))))
    if (!e) return 'Esta carreira é de uma versão mais nova do jogo. Atualize a página e tente de novo.'
    const modelo = novaCarreira('modelo')
    if (Object.keys(modelo).some((k) => e[k as keyof Estado] === undefined)) throw new Error('faltam dados')
    return e
  } catch {
    return 'O código está incompleto. Copie de novo, do começo ao fim, ou use o arquivo.'
  }
}
