import { useState } from 'react'
import { CAMPOS, ESPECIES, faixa, noQuintal, type Ave } from './aves.ts'
import { falar } from './criador.ts'
import { reais, vagas, type Estado } from './estado.ts'
import {
  ESPERA_PARA_CHAMAR, LENDAS, avesDoRolo, buscarHeranca, chamar, naoTroca, podeChamar, proporRolo, vivas, voltaMinima, type Lenda, type Visita,
} from './lendas.ts'
import { referencia } from './negocio.ts'
import { Barra, Linguetas, Sprite } from './pecas.tsx'
import { ATRIBUTOS, Retrato, descreve } from './Telas.tsx'

type Mudar = (r: Estado | string, ok: string) => void
const PASSO = 50

export function Rolo({ estado, aoMudar }: { estado: Estado; aoMudar: Mudar }) {
  const { visita, heranca, conheceu, rolos } = estado.lendas
  /** Despedida depois de um não: a visita já acabou, mas a última fala fica na tela. */
  const [tchau, setTchau] = useState<Lenda | null>(null)
  const conhecidas = vivas(estado).filter((k) => conheceu[k])
  const [vista, setVista] = useState<'mesa' | 'lendas'>('mesa')
  const f = (t: string) => falar(t, estado.criador)
  return (
    <>
      {visita && <Linguetas abas={[['mesa', `Rolo com ${LENDAS[visita.quem].nome}`], ['lendas', 'As lendas']]} atual={vista} aoMudar={setVista} />}
      {heranca && (
        <div className="contrato campeoes">
          <h3>{heranca.nome}, a ave do Keko</h3>
          <p>A família guardou para você. {noQuintal(estado).length >= vagas(estado) ? 'Libere uma gaiola para ir buscar.' : 'Ela espera na casa dele.'}</p>
          <button type="button" className="principal" onClick={() => aoMudar(buscarHeranca(estado), `${heranca.nome} veio para casa`)}>Buscar {heranca.nome}</button>
        </div>
      )}
      {visita ? vista === 'mesa' && <Mesa key={`${visita.quem}${visita.desde}`} estado={estado} visita={visita} aoMudar={aoMudar} aoIrEmbora={setTchau} /> : (
        <>
          {tchau && <Dizer quem={tchau} texto={f(LENDAS[tchau].falas.cansa)} />}
          <p>Fazer rolo é trocar passarinho por passarinho, com ou sem volta em dinheiro. As lendas aparecem de vez em quando, e você também pode ligar para quem já conhece.</p>
          {!podeChamar(estado) && <small>Depois de uma ligação, espere {ESPERA_PARA_CHAMAR} semanas para fazer outra.</small>}
        </>
      )}
      {(!visita || vista === 'lendas') && <ul className="lendas">
        {(Object.keys(LENDAS) as Lenda[]).map((k) => {
          const l = LENDAS[k]
          const foi = k === 'keko' && estado.lendas.adeusKeko > 0
          return (
            <li key={k}>
              <div className={conheceu[k] ? 'cara-da-lenda' : 'cara-da-lenda sombra'}><Sprite nome={`rosto-${k}`} largura={72} altura={72} escala={1} /></div>
              <div>
                <h3>{conheceu[k] || foi ? l.nome : 'Ainda não apareceu'}</h3>
                {foi ? <p>Em memória. A roda ficou mais quieta sem ele.</p> : conheceu[k] ? (
                  <>
                    <p>{l.jeito} {rolos[k] ? `Rolos fechados: ${rolos[k]}.` : ''}</p>
                    {!visita && <button type="button" disabled={!podeChamar(estado)} onClick={() => { setTchau(null); aoMudar(chamar(estado, k), `${l.nome} está a caminho`) }}>Ligar para {l.nome}</button>}
                  </>
                ) : <p>Quem é do meio fala desse nome com respeito.</p>}
              </div>
            </li>
          )
        })}
      </ul>}
      {!conhecidas.length && <small>A primeira visita costuma vir em julho.</small>}
    </>
  )
}

const Dizer = ({ quem, texto }: { quem: Lenda; texto: string }) => (
  <div className="obra">
    <Sprite nome={`rosto-${quem}`} largura={72} altura={72} escala={1} />
    <div><h3>{LENDAS[quem].nome}</h3><p aria-live="polite">{texto}</p></div>
  </div>
)

function Mesa({ estado, visita, aoMudar, aoIrEmbora }: { estado: Estado; visita: Visita; aoMudar: Mudar; aoIrEmbora: (k: Lenda) => void }) {
  const { quem } = visita
  const { falas, nome } = LENDAS[quem]
  const f = (t: string) => falar(t, estado.criador)
  const delas = avesDoRolo(estado, visita)
  const minhas = noQuintal(estado)
  const [delaId, setDela] = useState(delas[0]!.id)
  const [minhaId, setMinha] = useState<string>()
  const [volta, setVolta] = useState(0)
  const [fala, setFala] = useState(f(falas.chega))
  const dela = delas.find((a) => a.id === delaId)!
  const minha = minhas.find((a) => a.id === minhaId)
  const minimo = minha ? voltaMinima(minha, estado) : 0
  const mudarVolta = (n: number) => setVolta(Math.min(estado.dinheiro, Math.max(minimo, n)))
  const oferecer = () => {
    if (!minha) return
    const r = proporRolo(estado, minha.id, delaId, volta)
    if (typeof r === 'string') return setFala(r)
    if (r.reacao.tipo === 'fecha') return aoMudar(r.estado, f(falas.fecha))
    setFala(r.reacao.tipo === 'quase' ? `${f(falas.quase)} Com mais ${reais(r.reacao.falta)}, eu fecho.` : f(falas.ofende))
    if (r.foiEmbora) aoIrEmbora(quem)
    aoMudar(r.estado, r.foiEmbora ? `${nome} foi embora` : 'Oferta recusada')
  }
  return (
    <>
      <Dizer quem={quem} texto={fala} />
      <div className="ficha">
        <div className="lado">
          <h3>O que {nome} trouxe</h3>
          <div className="tira abas">
            {delas.map((a) => <button key={a.id} type="button" aria-pressed={a.id === delaId} onClick={() => setDela(a.id)}>{a.nome}<small>{ESPECIES[a.especie]}</small></button>)}
          </div>
          <Detalhe ave={dela} estado={estado} />
        </div>
        <div className="lado">
          <h3>O que você põe no rolo</h3>
          <div className="tira abas">
            {minhas.map((a) => {
              const motivo = naoTroca(a, estado)
              return (
                <button key={a.id} type="button" aria-pressed={a.id === minhaId} disabled={!!motivo} onClick={() => { setMinha(a.id); setVolta(0) }}>
                  {a.nome}<small>{motivo ?? ESPECIES[a.especie]}</small>
                </button>
              )
            })}
          </div>
          {minha && (
            <>
              <Detalhe ave={minha} estado={estado} />
              <fieldset>
                <legend>Volta em dinheiro</legend>
                <div className="volta">
                  <button type="button" aria-label="Menos 500" onClick={() => mudarVolta(volta - 500)}>- 500</button>
                  <button type="button" aria-label={`Menos ${PASSO}`} onClick={() => mudarVolta(volta - PASSO)}>- {PASSO}</button>
                  <b aria-live="polite">{volta > 0 ? `Você dá ${reais(volta)}` : volta < 0 ? `Você recebe ${reais(-volta)}` : 'Elas por elas'}</b>
                  <button type="button" aria-label={`Mais ${PASSO}`} onClick={() => mudarVolta(volta + PASSO)}>+ {PASSO}</button>
                  <button type="button" aria-label="Mais 500" onClick={() => mudarVolta(volta + 500)}>+ 500</button>
                </div>
                <small>Seu saldo: {reais(estado.dinheiro)}. Oferta ofensiva gasta a paciência: {visita.paciencia === 1 ? 'resta 1' : `restam ${visita.paciencia}`}.</small>
              </fieldset>
              <button type="button" className="principal" onClick={oferecer}>Propor: {minha.nome} por {dela.nome}</button>
            </>
          )}
        </div>
      </div>
    </>
  )
}

const Detalhe = ({ ave, estado }: { ave: Ave; estado: Estado }) => (
  <>
    <div className="cartao">
      <Retrato ave={ave} estado={estado} escala={1} />
      <div><span>{descreve(ave, estado)}</span><span>Vale cerca de {reais(referencia(ave, estado))}.</span></div>
    </div>
    <div className="barras">
      {CAMPOS.map((c) => <Barra key={c} nome={ATRIBUTOS[c]} valor={ave.sexo === 'macho' && ave.sexoConhecido ? ave.atributos?.[c] : undefined} cor="azul" faixa={faixa(ave, c)} semValor={!ave.atributos || !ave.sexoConhecido} />)}
    </div>
  </>
)
