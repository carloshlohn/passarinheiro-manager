import { useEffect, useRef, useState } from 'react'
import { Sprite } from './pecas.tsx'
import { NOMES, type Fala, type Opcao } from './roteiro.ts'

export function Papo({ fala, aoEscolher }: { fala: Fala; aoEscolher: (o: Opcao) => void }) {
  const [n, setN] = useState(0)
  const [boca, setBoca] = useState<0 | 1>(0)
  const opcoes = useRef<HTMLDivElement>(null)
  const pronto = n >= fala.texto.length

  useEffect(() => {
    if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return setN(fala.texto.length)
    let i = 0
    const id = setInterval(() => {
      i += 2
      setN(i)
      if (i % 6 === 0) setBoca((b) => (b ? 0 : 1))
      if (i >= fala.texto.length) {
        clearInterval(id)
        setBoca(0)
      }
    }, 28)
    return () => clearInterval(id)
  }, [fala])
  useEffect(() => opcoes.current?.querySelector('button')?.focus({ preventScroll: true }), [fala])

  return (
    <div className="papo" role="dialog" aria-label={NOMES[fala.quem]} onClick={() => setN(fala.texto.length)}>
      <div className="retrato">
        <Sprite nome={`rosto-${fala.quem}`} largura={72} altura={72} quadro={boca} escala={2.5} />
      </div>
      <div className="balao">
        <h2>{NOMES[fala.quem]}</h2>
        <p>
          {fala.texto.slice(0, n)}
          <span className="resto">{fala.texto.slice(n)}</span>
        </p>
        <div className={pronto ? 'opcoes' : 'opcoes espera'} ref={opcoes}>
          {fala.opcoes.map((o) => (
            <button key={o.texto} type="button" onClick={() => aoEscolher(o)}>
              {o.texto}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
