import { useState } from 'react'
import { DIVISOES, type Divisao, type Escolha } from './preparar.ts'

const sortear = () => Math.random().toString(36).slice(2, 8)

export function Escolher({ inicial, aoComecar }: { inicial: Escolha; aoComecar: (e: Escolha) => void }) {
  const [escolha, setEscolha] = useState(inicial)
  const mudar = (parte: Partial<Escolha>) => setEscolha({ ...escolha, ...parte })
  const { media, aves } = DIVISOES[escolha.divisao]

  return (
    <form
      className="escolher"
      onSubmit={(e) => {
        e.preventDefault()
        aoComecar(escolha)
      }}
    >
      <p>Leve a Faísca para a roda e veja até onde ela canta.</p>
      <fieldset>
        <legend>Espécie</legend>
        {(['coleiro', 'trinca'] as const).map((e) => (
          <label key={e}>
            <input
              type="radio"
              name="especie"
              checked={escolha.especie === e}
              onChange={() => mudar({ especie: e })}
            />
            {e === 'coleiro' ? 'Coleiro' : 'Trinca-ferro'}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Divisão</legend>
        {(Object.keys(DIVISOES) as Divisao[]).map((d) => (
          <label key={d}>
            <input
              type="radio"
              name="divisao"
              checked={escolha.divisao === d}
              onChange={() => mudar({ divisao: d })}
            />
            {DIVISOES[d].nome}
          </label>
        ))}
      </fieldset>
      <div className="campo">
        <label htmlFor="nivel">
          Nível da Faísca <output htmlFor="nivel">{escolha.nivel}</output>
        </label>
        <input
          id="nivel"
          type="range"
          min={5}
          max={99}
          value={escolha.nivel}
          onChange={(e) => mudar({ nivel: Number(e.target.value) })}
        />
        <small>
          Serão {aves} aves, com nível médio {media}.
        </small>
      </div>
      <div className="campo">
        <label htmlFor="semente">Semente</label>
        <div className="linha">
          <input
            id="semente"
            autoComplete="off"
            maxLength={40}
            aria-describedby="ajuda-semente"
            value={escolha.semente}
            onChange={(e) => mudar({ semente: e.target.value })}
          />
          <button type="button" onClick={() => mudar({ semente: sortear() })}>
            Sortear
          </button>
        </div>
        <small id="ajuda-semente">A mesma semente repete o mesmo torneio.</small>
      </div>
      <button className="principal">Começar torneio</button>
    </form>
  )
}
