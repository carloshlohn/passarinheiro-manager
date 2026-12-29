import { MINHA, type Prova } from './preparar.ts'

const CENTRO = 200
const RAIO = 112
/** Comprimento da barra por canto no minuto. */
const POR_CANTO = 4.2

/** A roda vista de cima: uma barra por estaca, do tamanho dos cantos no minuto. */
export function Roda({ prova, minuto }: { prova: Prova; minuto: number }) {
  const { desempenhos, eventos } = prova.resultado
  const frias = new Set<string>()
  const fora = new Set<string>()
  for (const e of eventos) {
    if (e.minuto > minuto) continue
    if (e.tipo === 'esfriou') frias.add(e.aveId)
    if (e.tipo === 'voltou') frias.delete(e.aveId)
    if (e.tipo === 'desclassificada') fora.add(e.aveId)
  }
  const largura = Math.min(11, (2 * Math.PI * RAIO * 0.62) / Math.max(1, desempenhos.length))

  return (
    <svg className="roda" viewBox="0 0 400 400" role="img" aria-label={`Roda com ${desempenhos.length} estacas`}>
      <circle className="quadra" cx={CENTRO} cy={CENTRO} r={RAIO - 9} />
      {desempenhos.map((d, i) => {
        const cantos = d.porMinuto[minuto - 1] ?? 0
        const estado = fora.has(d.aveId) ? 'fora' : frias.has(d.aveId) ? 'fria' : 'canta'
        return (
          <g
            key={d.aveId}
            className={`estaca ${estado}${d.aveId === MINHA ? ' minha' : ''}`}
            transform={`rotate(${(360 * i) / desempenhos.length} ${CENTRO} ${CENTRO})`}
          >
            <circle cx={CENTRO} cy={CENTRO - RAIO} r={largura / 2} />
            <rect
              x={CENTRO - largura / 2}
              y={CENTRO - RAIO}
              width={largura}
              height={82}
              rx={largura / 2}
              style={{ transform: `scaleY(${-Math.min(82, cantos * POR_CANTO) / 82})` }}
            />
          </g>
        )
      })}
      <text className="relogio" x={CENTRO} y={CENTRO + 14}>
        {minuto}'
      </text>
      <text className="de" x={CENTRO} y={CENTRO + 42}>
        {minuto} de {prova.minutos} min
      </text>
    </svg>
  )
}
