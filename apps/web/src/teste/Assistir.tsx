import { placarNoMinuto } from '@passarinheiro/motor'
import { useEffect, useState, type ReactNode } from 'react'
import { MINHA, type Prova } from './preparar.ts'
import { Roda } from './Roda.tsx'

const SEGUNDOS_POR_MINUTO = 6
const VELOCIDADES = [1, 2, 4]

interface Props {
  prova: Prova
  nomes: ReadonlyMap<string, string>
  /** O que aparece quando a prova termina. */
  aoFim: ReactNode
}

export function Assistir({ prova, nomes, aoFim }: Props) {
  const [minuto, setMinuto] = useState(0)
  const [velocidade, setVelocidade] = useState(1)
  const [pausada, setPausada] = useState(false)
  const acabou = minuto >= prova.minutos

  useEffect(() => {
    if (acabou || pausada) return
    const id = setTimeout(() => setMinuto(minuto + 1), (SEGUNDOS_POR_MINUTO * 1000) / velocidade)
    return () => clearTimeout(id)
  }, [minuto, velocidade, pausada, acabou])

  const placar = minuto ? placarNoMinuto(prova.resultado, minuto) : []
  const visiveis = placar.filter((l, i) => i < 5 || l.aveId === MINHA)
  const falas = prova.falas.filter((f) => f.minuto <= minuto)

  return (
    <section className="prova">
      <div className="palco">
        <h2>{prova.titulo}</h2>
        <Roda prova={prova} minuto={minuto} />
        <p className="legenda">
          Cada barra é uma ave: quanto maior, mais cantou no minuto. A laranja é a Faísca. Bolinha cheia é ave
          fria; vazada, desclassificada.
        </p>
        {acabou ? (
          <div className="fim">{aoFim}</div>
        ) : (
          <div className="controles" role="group" aria-label="Velocidade">
            <button type="button" onClick={() => setPausada(!pausada)}>
              {pausada ? 'Continuar' : 'Pausar'}
            </button>
            {VELOCIDADES.map((v) => (
              <button key={v} type="button" aria-pressed={v === velocidade} onClick={() => setVelocidade(v)}>
                {v}x
              </button>
            ))}
            <button type="button" onClick={() => setMinuto(prova.minutos)}>
              Pular
            </button>
          </div>
        )}
      </div>
      <div className="lado">
        <ol className="placar" aria-label="Placar">
          {visiveis.map((l) => (
            <li key={l.aveId} className={l.aveId === MINHA ? 'minha' : ''}>
              <span>{l.posicao}º</span>
              <span>{nomes.get(l.aveId)}</span>
              <b>{l.cantos}</b>
            </li>
          ))}
        </ol>
        {!minuto && <p className="espera">Aves nas estacas. A marcação vai começar.</p>}
        <ul className="falas" role="log" aria-label="Narração">
          {[...falas].reverse().map((f, i) => (
            <li key={falas.length - i}>
              <span>{f.minuto}'</span>
              {f.texto}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
