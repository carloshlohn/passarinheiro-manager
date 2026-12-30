import { useEffect, useMemo, useRef, useState } from 'react'
import { falar, type Criador } from './criador.ts'
import { Sprite } from './pecas.tsx'
import { NOMES, type Fala, type Opcao, type Quem } from './roteiro.ts'

export const rostoDe = (quem: Quem, { genero }: Pick<Criador, 'genero'>) => `rosto-${quem === 'renata' && genero === 'mulher' ? 'rafael' : quem}`

export function Papo({ fala: crua, criador, aoEscolher }: { fala: Fala; criador: Criador; aoEscolher: (o: Opcao) => void }) {
  const { genero, nome: chamado } = criador
  const fala = useMemo(() => ({ ...crua, texto: falar(crua.texto, { genero, nome: chamado }) }), [crua, genero, chamado])
  const nome = falar(NOMES[crua.quem], criador)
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
    <div className="papo" role="dialog" aria-label={nome} onClick={() => setN(fala.texto.length)}>
      <div className="retrato">
        <Sprite nome={rostoDe(fala.quem, criador)} largura={72} altura={72} quadro={boca} escala={2.5} />
      </div>
      <div className="balao">
        <h2>{nome}</h2>
        <p>
          {fala.texto.slice(0, n)}
          <span className="resto">{fala.texto.slice(n)}</span>
        </p>
        <div className={pronto ? 'opcoes' : 'opcoes espera'} ref={opcoes}>
          {fala.opcoes.map((o) => (
            <button key={o.texto} type="button" onClick={() => aoEscolher(o)}>
              {falar(o.texto, criador)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
