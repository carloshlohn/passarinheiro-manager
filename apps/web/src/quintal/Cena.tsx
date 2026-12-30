import { useEffect, useRef, useState } from 'react'
import { abs, arteDe, noQuintal } from './aves.ts'
import { falar } from './criador.ts'
import { NASCE, ninhadasAtivas } from './cruza.ts'
import type { Estado, Reforma } from './estado.ts'
import lugares from './arte/lugares.json'
import { pontosDoEscudo } from './clube.ts'
import type { Papel } from './negocio.ts'
import type { Imagens } from './imagens.ts'
import { figura } from './Pessoa.tsx'

const L = 480
const A = 270
export type Lugar = 'casa' | 'aves' | 'avo' | 'viveiro' | 'voadeira' | 'escuta' | 'mercado' | 'torneio' | 'cachorro' | 'ranking' | 'oficina' | 'portao' | 'saude' | 'jornal' | 'reserva' | 'renata' | 'rolo' | 'criador'

/** Áreas de toque, em pixels da arte. `placa` é a altura do letreiro. */
const LUGARES: { id: Lugar; nome: string; x: number; y: number; l: number; a: number; placa?: number }[] = [
  { id: 'casa', nome: 'Casa', x: 14, y: 100, l: 42, a: 84, placa: 88 },
  { id: 'aves', nome: 'Aves', x: 56, y: 108, l: 62, a: 56, placa: 100 },
  { id: 'viveiro', nome: 'Cruza', x: 168, y: 104, l: 50, a: 80, placa: 90 },
  { id: 'voadeira', nome: 'Voadeira', x: 222, y: 90, l: 82, a: 92, placa: 78 },
  { id: 'escuta', nome: 'Sala de escuta', x: 310, y: 102, l: 50, a: 82, placa: 90 },
  { id: 'avo', nome: 'Vô Tonico', x: 98, y: 182, l: 48, a: 60, placa: 172 },
  { id: 'ranking', nome: 'Ranking', x: 20, y: 190, l: 50, a: 50, placa: 178 },
  { id: 'oficina', nome: 'Oficina', x: 288, y: 190, l: 70, a: 50, placa: 185 },
  { id: 'saude', nome: 'Saúde', x: 436, y: 126, l: 42, a: 36, placa: 122 },
  { id: 'portao', nome: 'Portão', x: 436, y: 212, l: 40, a: 44, placa: 206 },
  { id: 'jornal', nome: 'Jornal', x: 142, y: 236, l: 42, a: 26, placa: 233 },
  { id: 'reserva', nome: 'Reserva', x: 294, y: 240, l: 40, a: 29, placa: 256 },
  { id: 'renata', nome: '[Renata/Rafael]', x: 70, y: 184, l: 26, a: 40, placa: 173 },
  { id: 'rolo', nome: 'Rolo', x: 366, y: 222, l: 30, a: 40, placa: 256 },
  { id: 'criador', nome: 'Você', x: 189, y: 232, l: 24, a: 36, placa: 224 },
  { id: 'cachorro', nome: 'Orelha', x: 161, y: 198, l: 52, a: 34 },
  { id: 'mercado', nome: 'Mercado', x: 218, y: 186, l: 64, a: 54, placa: 224 },
  { id: 'torneio', nome: 'Torneio', x: 352, y: 164, l: 102, a: 56, placa: 152 },
]
const POLEIROS = [[236, 126], [272, 147], [254, 148], [246, 125], [280, 146], [268, 169], [238, 169], [254, 169], [282, 169], [228, 169]] as const
const ALTOS = [[230, 104], [246, 101]] as const

/** Construção de cada reforma. A casa cresce com as gaiolas, e a cabine só existe depois da obra. */
const CONSTRUCOES: [Reforma, string][] = [
  ['gaiolas', 'casa'], ['viveiro', 'viveiro'], ['voadeira', 'voadeira'], ['escuta', 'escuta'], ['cabine', 'cabine'], ['oficina', 'oficina'], ['enfermaria', 'enfermaria'],
]
const ondeFica = (nome: string) => (lugares as unknown as Record<string, [number, number]>)[nome]
/** O letreiro sobe junto com a construção. */
function alturaDaPlaca(l: (typeof LUGARES)[number], e: Estado): number {
  const nivel = { viveiro: e.obras.viveiro.nivel, voadeira: e.obras.voadeira.nivel, escuta: e.obras.escuta.nivel, oficina: e.obras.oficina.nivel }[l.id as string]
  const topo = nivel ? ondeFica(`${l.id}-${nivel}`)?.[1] : undefined
  if (topo === undefined) return l.placa!
  // o galo dourado e a antena ficam à mostra
  if (l.id === 'voadeira' && nivel === 3) return 62
  return Math.min(l.placa!, topo - (l.id === 'escuta' && nivel! > 1 ? 14 : 7))
}
const POSTOS: Record<Papel, [number, number]> = { tratador: [150, 184], treinador: [200, 188], vendedor: [206, 216], ajudante: [350, 222] }
const NINHOS = [123, 153, 93, 63]

const temReserva = (e: Estado) => !!e.reserva || e.avisos.includes('reserva')
function pintar(g: CanvasRenderingContext2D, img: Imagens, e: Estado, t: number) {
  const s = (nome: string, x: number, y: number, quadro = 0, quadros = 1) => {
    const im = img.get(nome)
    if (!im) return
    const l = im.width / quadros
    g.drawImage(im, quadro * l, 0, l, im.height, x, y, l, im.height)
  }
  const canta = (i: number) => ((t + i * 5) % 11 < 2 ? 1 : 0)
  s(e.sitio ? 'fundo-sitio' : 'fundo', 0, 0)
  for (const [obra, nome] of CONSTRUCOES) {
    const chave = `${nome}-${e.obras[obra].nivel}`
    const onde = ondeFica(chave)
    if (onde) s(chave, ...onde)
  }
  // na parede, as duas primeiras; o resto fica solto na voadeira
  const soltas = noQuintal(e)
  soltas.slice(0, 2).forEach((a, i) => {
    const [x, y] = i ? [86, 124] : [56, 110]
    s('gaiolinha', x, y)
    const q = a.sexo === 'macho' ? canta(i) : 0
    s(`mini-${arteDe(a, e)}`, x + 7, y + 11, q, 2)
    g.globalAlpha = 0.55
    g.fillStyle = '#e2edf0'
    for (let k = 4; k < 27; k += 4) g.fillRect(x + k, y + 5, 1, 21)
    g.globalAlpha = 1
    if (q) s('icone-nota', x + 26, y - 6 - (t % 3))
  })
  const nivelDaVoadeira = e.obras.voadeira.nivel
  const poleiros = nivelDaVoadeira > 1 ? [...ALTOS.map(([x, y]) => [x, nivelDaVoadeira === 3 ? y - 18 : y] as const), ...POLEIROS] : POLEIROS
  soltas.slice(2, 2 + poleiros.length).forEach((a, i) => {
    const [x, y] = poleiros[i]!
    s(`mini-${arteDe(a, e)}`, x, y, a.sexo === 'macho' ? canta(i + 3) : 0, 2)
  })
  if (e.licenca?.semanas === 0) s('placa-licenca', 88, 154)
  if (e.convite) s('gente-portao', 446, 218, t % 16 < 8 ? 0 : 1, 2)
  for (const p of e.equipe) s(`gente-${p}`, ...POSTOS[p], (t + POSTOS[p][0]) % 12 < 6 ? 0 : 1, 2)
  ninhadasAtivas(e).forEach((n, i) => {
    const y = NINHOS[i]!
    const semanas = abs(e) - n.inicio
    const mae = e.aves.find((a) => a.id === n.maeId)
    if (semanas === 0) s('icone-coracao', 187, y + 5 - (t % 4 < 2 ? 0 : 1))
    else if (semanas < NASCE) s('mini-ovos', 181, y + 13)
    else if (n.filhotes.length) s('mini-ninhego', 180, y + 11, t % 4 < 2 ? 0 : 1, 2)
    if (mae && semanas) s(`mini-${arteDe(mae, e)}`, 192, y + 7, 0, 2)
  })
  s('lousa', 20, 190)
  // cada título ganha uma taça ao pé da lousa
  e.titulos.slice(-6).forEach((_, i) => s('icone-trofeu', 10 + i * 13, 240))
  if (!e.casa.separado) s(e.criador.genero === 'mulher' ? 'gente-rafael' : 'gente-renata', 73, 186, t % 18 < 9 ? 0 : 1, 2)
  s('avo-quintal', 98, 182, t % 14 < 7 ? 0 : 1, 2)
  s('cachorro', 162, 198, t % 4 < 2 ? 0 : 1, 2)
  s('galinha', 402 + (Math.floor(t / 9) % 4) * 3, 226, t % 9 < 4 ? 1 : 0, 2)
  s('galinha', 236, 248, t % 7 < 3 ? 1 : 0, 2)
  s('jornal-no-chao', 152, 246)
  if (temReserva(e)) s('placa-reserva', 297, 238)
  const eu = figura(img, e.criador, t % 16 < 8 ? 0 : 1)
  if (eu) g.drawImage(eu, 191, 232)
  s('kombi', 364, 162)
  pontosDoEscudo(e.clube.escudo).forEach((linha, y) => linha.forEach((cor, x) => {
    if (!cor) return
    g.fillStyle = cor
    g.fillRect(402 + x, 187 + y, 1, 1)
  }))
  if (e.lendas.visita) s(`gente-${e.lendas.visita.quem}`, 371, 222, t % 14 < 7 ? 0 : 1, 2)
  if (e.obras.enfermaria.semanas) s('icone-obra', 452, 146 - (t % 2))
  if (e.obras.oficina.semanas) s('icone-obra', 318, 224 - (t % 2))
  if (e.obras.viveiro.semanas) s('icone-obra', 187, 166 - (t % 2))
  if (e.obras.gaiolas.semanas) s('icone-obra', 126, 156 - (t % 2))
  if (e.obras.voadeira.semanas) s('icone-obra', 256, 166 - (t % 2))
  if (e.obras.escuta.semanas || e.obras.cabine.semanas) s('icone-obra', 330, 166 - (t % 2))
}

export function Cena({ img, estado, aoIr, alertas }: {
  img: Imagens; estado: Estado; aoIr: (l: Lugar) => void; alertas: Lugar[]
}) {
  const caixa = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const [escala, setEscala] = useState(2)

  useEffect(() => {
    const c = caixa.current
    if (!c || typeof ResizeObserver === 'undefined') return
    const medir = () => setEscala(c.clientWidth >= 700 ? c.clientWidth / L : Math.max(c.clientHeight / A, c.clientWidth / L))
    const o = new ResizeObserver(medir)
    o.observe(c)
    medir()
    return () => o.disconnect()
  }, [])

  // Pinta em escala inteira e deixa o navegador só reduzir: o pixel fica nítido em qualquer tela.
  const k = Math.min(6, Math.ceil(escala * (globalThis.devicePixelRatio || 1)))
  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return
    let t = 0
    const quadro = () => {
      g.setTransform(k, 0, 0, k, 0, 0)
      g.imageSmoothingEnabled = false
      pintar(g, img, estado, t++)
    }
    quadro()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(quadro, 240)
    return () => clearInterval(id)
  }, [img, estado, k])

  return (
    <div className="cena" ref={caixa}>
      <div className="mundo" style={{ width: L * escala, height: A * escala }}>
        <canvas ref={tela} width={L * k} height={A * k} aria-hidden="true" />
        {LUGARES.filter((l) => (l.id !== 'portao' || estado.convite) && (l.id !== 'reserva' || temReserva(estado)) && (l.id !== 'renata' || !estado.casa.separado) && (l.id !== 'rolo' || estado.lendas.visita)).map((l) => (
          <button
            key={l.id}
            type="button"
            className="lugar"
            aria-label={falar(l.nome, estado.criador)}
            style={{ left: l.x * escala, top: l.y * escala, width: l.l * escala, height: l.a * escala }}
            onClick={() => aoIr(l.id)}
          >
            {l.placa !== undefined && (
              <span className={alertas.includes(l.id) ? 'placa alerta' : 'placa'} style={{ top: (alturaDaPlaca(l, estado) - l.y) * escala }}>
                {l.id === 'criador' && estado.avisos.includes('criador') ? estado.criador.nome : falar(l.nome, estado.criador)}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
