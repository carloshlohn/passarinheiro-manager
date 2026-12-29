import { useMemo, useState } from 'react'
import { Assistir } from './teste/Assistir.tsx'
import { Escolher } from './teste/Escolher.tsx'
import { prepararTorneio, type Escolha } from './teste/preparar.ts'
import { Resultado } from './teste/Resultado.tsx'

const INICIAL: Escolha = { especie: 'coleiro', divisao: 'bairro', nivel: 45, semente: 'roda' }

/** Página provisória para testar a roda. As telas do jogo chegam na fase 3. */
export function App() {
  const [escolha, setEscolha] = useState(INICIAL)
  const [tela, setTela] = useState<'escolher' | 'classificatoria' | 'final' | 'resultado'>('escolher')
  const torneio = useMemo(() => prepararTorneio(escolha), [escolha])

  return (
    <main>
      <header>
        <h1>Passarinheiro Manager</h1>
        <p>Teste da roda</p>
      </header>
      {tela === 'escolher' && (
        <Escolher
          inicial={escolha}
          aoComecar={(e) => {
            setEscolha(e)
            setTela('classificatoria')
          }}
        />
      )}
      {tela === 'classificatoria' && (
        <Assistir
          key="classificatoria"
          prova={torneio.classificatoria}
          nomes={torneio.nomes}
          aoFim={
            <>
              <p>{torneio.aviso}</p>
              <button type="button" className="principal" onClick={() => setTela('final')}>
                {torneio.passou ? 'Ir para a final' : 'Ver a final assim mesmo'}
              </button>
            </>
          }
        />
      )}
      {tela === 'final' && (
        <Assistir
          key="final"
          prova={torneio.final}
          nomes={torneio.nomes}
          aoFim={
            <button type="button" className="principal" onClick={() => setTela('resultado')}>
              Ver resultado
            </button>
          }
        />
      )}
      {tela === 'resultado' && <Resultado torneio={torneio} aoRecomecar={() => setTela('escolher')} />}
    </main>
  )
}
