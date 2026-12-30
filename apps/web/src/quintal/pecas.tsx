import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { comVirgula } from './evolucao.ts'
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

/** Abas de uma janela: cada assunto cabe na tela, sem rolar. */
export function Linguetas<T extends string>({ abas, atual, aoMudar }: { abas: readonly (readonly [T, string, string?])[]; atual: T; aoMudar: (t: T) => void }) {
  return (
    <div className="linguetas">
      {abas.map(([id, nome, nota]) => (
        <button key={id} type="button" aria-pressed={id === atual} onClick={() => aoMudar(id)}>{nome}{nota && <small>{nota}</small>}</button>
      ))}
    </div>
  )
}

/** Barra curta com o nome em cima do valor, para o status que fica sempre à vista. */
export const Medidor = ({ nome, valor, cor, faixa }: { nome: string; valor: number; cor: string; faixa?: [number, number] }) => (
  <span className="medidor">
    <span>{nome}<b>{Math.round(valor)}</b></span>
    <i>{faixa && <s style={{ left: `${faixa[0]}%`, width: `${faixa[1] - faixa[0]}%` }} />}<u className={cor} style={{ width: `${valor}%` }} /></i>
  </span>
)

/** `inicio` e `ganho` só entram no treino: mostram quanto a barra já andou. */
export function Barra({ nome, valor, cor, faixa, semValor, inicio, ganho }: {
  nome: string; valor?: number; cor: string; faixa?: [number, number]; semValor?: boolean; inicio?: number; ganho?: number
}) {
  const treino = ganho !== undefined && valor !== undefined
  return (
    <div className={treino ? 'barra treino' : 'barra'}>
      <span>{nome}</span>
      <i>
        {faixa && <s style={{ left: `${faixa[0]}%`, width: `${faixa[1] - faixa[0]}%` }} />}
        {valor !== undefined && <u className={cor} style={{ width: `${valor}%` }} />}
        {treino && inicio !== undefined && valor > inicio && <u className="subiu" style={{ left: `${inicio}%`, width: `${valor - inicio}%` }} />}
      </i>
      <b>{semValor && faixa ? `${faixa[0]}-${faixa[1]}` : valor === undefined ? '?' : treino ? comVirgula(valor) : Math.round(valor)}</b>
      {treino && <em>{ganho >= 0.05 ? `+${comVirgula(ganho)}` : ''}</em>}
    </div>
  )
}

export function Janela({ titulo, aoFechar, children, larga, classe = '' }: {
  titulo: string; aoFechar?: () => void; children: ReactNode; larga?: boolean; classe?: string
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
      className={larga ? 'larga' : classe}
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
