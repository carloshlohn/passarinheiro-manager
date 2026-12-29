import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { url } from './imagens.ts'

export const Icone = ({ nome, tam = 24 }: { nome: string; tam?: number }) => (
  <img className="px" src={url(`icone-${nome}`)} alt="" height={tam} />
)

/** Sprite de dois quadros lado a lado; `unico` para os de um quadro só. */
export function Sprite({ nome, largura, altura, quadro = 0, escala, unico, animado }: {
  nome: string; largura: number; altura: number; quadro?: 0 | 1; escala: number; unico?: boolean; animado?: boolean
}) {
  return (
    <span
      className={animado ? 'px sprite animado' : 'px sprite'}
      style={{
        '--largura': `${-largura * escala}px`,
        width: largura * escala,
        height: altura * escala,
        backgroundImage: `url(${url(nome)})`,
        backgroundSize: `${largura * (unico ? 1 : 2) * escala}px ${altura * escala}px`,
        backgroundPositionX: animado ? undefined : -quadro * largura * escala,
      } as CSSProperties}
    />
  )
}

export function Barra({ nome, valor, cor, faixa, semValor }: {
  nome: string; valor?: number; cor: string; faixa?: [number, number]; semValor?: boolean
}) {
  return (
    <div className="barra">
      <span>{nome}</span>
      <i>
        {faixa && <s style={{ left: `${faixa[0]}%`, width: `${faixa[1] - faixa[0]}%` }} />}
        {valor !== undefined && <u className={cor} style={{ width: `${valor}%` }} />}
      </i>
      <b>{semValor && faixa ? `${faixa[0]}-${faixa[1]}` : valor === undefined ? '?' : Math.round(valor)}</b>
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
    // O navegador foca o primeiro botão, que pode estar no fim; a janela abre sempre do começo.
    if (d) d.scrollTop = 0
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
