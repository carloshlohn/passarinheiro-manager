import { useState } from 'react'
import { ESPECIES, textoDaIdade, type Ave } from './aves.ts'
import {
  CORES, DESAFIOS_POR_FAMA, FAIXAS, FORMAS, PREMIO_DO_DESAFIO, SIMBOLOS, TAMANHO_DO_NOME, batizarClube, desafioDaSemana, pontosDoEscudo, type Escudo as Desenho,
} from './clube.ts'
import { TAMANHO_DO_NOME_DA_AVE, reais, renomear, type Estado } from './estado.ts'
import { jornal } from './jornal.ts'
import { Icone } from './pecas.tsx'
import { Retrato } from './Telas.tsx'

export function Escudo({ escudo, altura = 36 }: { escudo: Desenho; altura?: number }) {
  return (
    <svg className="escudo" viewBox="0 0 16 18" height={altura} width={(altura * 16) / 18} shapeRendering="crispEdges" aria-hidden="true">
      {pontosDoEscudo(escudo).flatMap((linha, y) => linha.map((cor, x) => cor && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={cor} />))}
    </svg>
  )
}

const LISTAS = [
  ['forma', 'Forma', FORMAS],
  ['faixa', 'Fundo', FAIXAS],
  ['simbolo', 'Símbolo', SIMBOLOS],
] as const

export function Clube({ estado, aoSalvar }: { estado: Estado; aoSalvar: (r: Estado | string) => void }) {
  const [nome, setNome] = useState(estado.clube.nome)
  const [escudo, setEscudo] = useState(estado.clube.escudo)
  const iguais = escudo.cor === escudo.cor2
  return (
    <form
      className="ficha"
      onSubmit={(ev) => {
        ev.preventDefault()
        aoSalvar(batizarClube(estado, nome, escudo))
      }}
    >
      <div className="lado previa">
        <div className="vitrine-do-escudo"><Escudo escudo={escudo} altura={180} /></div>
        <label htmlFor="nome-do-clube">Nome do criadouro</label>
        <input id="nome-do-clube" value={nome} maxLength={TAMANHO_DO_NOME} autoComplete="off" onChange={(ev) => setNome(ev.target.value)} />
        <small>Aparece no ranking, na apuração, no jornal e na Kombi.</small>
        <button className="principal" disabled={!nome.trim() || iguais}>Salvar nome e escudo</button>
        {iguais && <small>Escolha duas cores diferentes para o símbolo aparecer.</small>}
      </div>
      <div className="lado">
        {LISTAS.map(([campo, titulo, lista]) => (
          <fieldset key={campo}>
            <legend>{titulo}</legend>
            <div className="fichas">
              {lista.map((x, i) => (
                <button key={x} type="button" className="par" aria-pressed={escudo[campo] === i} onClick={() => setEscudo({ ...escudo, [campo]: i })}>
                  <Escudo escudo={{ ...escudo, [campo]: i }} altura={54} />{x}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
        {(['cor', 'cor2'] as const).map((campo) => (
          <fieldset key={campo}>
            <legend>{campo === 'cor' ? 'Cor do fundo' : 'Cor do símbolo'}</legend>
            <div className="fichas cores">
              {CORES.map(([n, c], i) => (
                <button key={n} type="button" title={n} aria-label={`${campo === 'cor' ? 'Fundo' : 'Símbolo'} ${n.toLowerCase()}`} aria-pressed={escudo[campo] === i} onClick={() => setEscudo({ ...escudo, [campo]: i })}>
                  <i style={{ background: c }} />
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </form>
  )
}

/** Toda ave que chega ao quintal pode ganhar um nome novo. */
export function Batizar({ ave, estado, aoSalvar, aoManter }: {
  ave: Ave; estado: Estado; aoSalvar: (r: Estado | string, nome: string) => void; aoManter: () => void
}) {
  const [nome, setNome] = useState(ave.nome)
  const mudou = nome.trim() !== ave.nome
  return (
    <form
      className="nascimento"
      onSubmit={(ev) => {
        ev.preventDefault()
        if (mudou) aoSalvar(renomear(estado, ave.id, nome), nome.trim())
        else aoManter()
      }}
    >
      <Retrato ave={ave} estado={estado} escala={3} />
      <p>{ESPECIES[ave.especie]}, {ave.sexo === 'macho' ? 'macho' : 'fêmea'}, {textoDaIdade(ave, estado)}. Chegou com o nome de {ave.nome}. Quer dar outro?</p>
      <div className="batismo">
        <label htmlFor="nome-novo"><Icone nome="anilha" /> Nome</label>
        <input id="nome-novo" value={nome} maxLength={TAMANHO_DO_NOME_DA_AVE} autoComplete="off" onChange={(ev) => setNome(ev.target.value)} />
      </div>
      <button className="principal" disabled={!nome.trim()}>{mudou ? 'Dar este nome' : `Manter ${ave.nome}`}</button>
      <small>Dá para trocar depois, na ficha da ave.</small>
    </form>
  )
}

export function Desafio({ estado }: { estado: Estado }) {
  const d = desafioDaSemana(estado)
  const falta = DESAFIOS_POR_FAMA - (estado.desafios % DESAFIOS_POR_FAMA)
  return (
    <div className="contrato">
      <h3>Desafio da semana</h3>
      <p>{d.texto}. {d.feito(estado) ? <b>Cumprido! O prêmio cai quando a semana virar.</b> : `Vale ${reais(PREMIO_DO_DESAFIO)}.`}</p>
      <small>{estado.desafios === 1 ? '1 cumprido' : `${estado.desafios} cumpridos`}. {falta === 1 ? 'Falta 1' : `Faltam ${falta}`} para ganhar 1 de reputação.</small>
    </div>
  )
}

export function Jornal({ estado }: { estado: Estado }) {
  const { numero, manchete, notas, agenda, classificado } = jornal(estado)
  return (
    <div className="jornal">
      <div className="cabeca">
        <h3>A Voz do Poleiro</h3>
        <small>Edição {numero}. O jornal de quem acorda cedo.</small>
      </div>
      <section className="manchete">
        <Escudo escudo={estado.clube.escudo} altura={108} />
        <div>
          <h3>{manchete.titulo}</h3>
          <p>{manchete.texto}</p>
        </div>
      </section>
      <div className="colunas">
        <div>
          {notas.map((n) => <section key={n.titulo}><h4>{n.titulo}</h4><p>{n.texto}</p></section>)}
        </div>
        <div>
          <section><h4>Agenda</h4><ul>{agenda.map((x) => <li key={x}>{x}</li>)}</ul></section>
          <section><h4>Classificados</h4><p>{classificado}</p></section>
          <Desafio estado={estado} />
        </div>
      </div>
    </div>
  )
}
