import { useEffect, useRef, type ReactNode } from 'react'
import type { Ave } from './estado.ts'
import { url } from './imagens.ts'

export const Icone = ({ nome, tam = 24 }: { nome: string; tam?: number }) => (
  <img className="px" src={url(`icone-${nome}`)} alt="" height={tam} />
)

/** Sprite de dois quadros lado a lado. */
export function Sprite({ nome, largura, altura, quadro = 0, escala }: {
  nome: string; largura: number; altura: number; quadro?: 0 | 1; escala: number
}) {
  return (
    <span
      className="px sprite"
      style={{
        width: largura * escala,
        height: altura * escala,
        backgroundImage: `url(${url(nome)})`,
        backgroundSize: `${largura * 2 * escala}px ${altura * escala}px`,
        backgroundPosition: `${-quadro * largura * escala}px 0`,
      }}
    />
  )
}
export const arteDe = (a: Ave) => (a.sexo === 'femea' ? 'femea' : a.especie)

export function Barra({ nome, valor, cor, faixa }: { nome: string; valor?: number; cor: string; faixa?: [number, number] }) {
  return (
    <div className="barra">
      <span>{nome}</span>
      <i>
        {faixa && <s style={{ left: `${faixa[0]}%`, width: `${faixa[1] - faixa[0]}%` }} />}
        {valor !== undefined && <u className={cor} style={{ width: `${valor}%` }} />}
      </i>
      <b>{valor === undefined ? '?' : Math.round(valor)}</b>
    </div>
  )
}

export function Janela({ titulo, aoFechar, children, larga }: {
  titulo: string; aoFechar?: () => void; children: ReactNode; larga?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (d && !d.open) d.showModal?.()
  }, [])
  return (
    <dialog
      ref={ref}
      open={typeof HTMLDialogElement.prototype.showModal !== 'function' || undefined}
      className={larga ? 'larga' : ''}
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault()
        aoFechar?.()
      }}
    >
      <div className="topo">
        <h2>{titulo}</h2>
        {aoFechar && (
          <button type="button" onClick={aoFechar}>
            Voltar
          </button>
        )}
      </div>
      <div className="miolo">{children}</div>
    </dialog>
  )
}
