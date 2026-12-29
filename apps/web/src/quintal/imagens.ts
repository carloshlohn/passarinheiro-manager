const urls = import.meta.glob<string>('./arte/*.png', { eager: true, query: '?inline', import: 'default' })

export const url = (nome: string) => urls[`./arte/${nome}.png`] ?? ''

export type Imagens = ReadonlyMap<string, HTMLImageElement>

/** Carrega toda a arte de uma vez: são cerca de 50 KB embutidos no código. */
export async function carregarImagens(): Promise<Imagens> {
  const pares = Object.entries(urls).map(async ([caminho, src]) => {
    const im = new Image()
    im.src = src
    await im.decode()
    return [caminho.slice('./arte/'.length, -'.png'.length), im] as const
  })
  return new Map(await Promise.all(pares))
}
