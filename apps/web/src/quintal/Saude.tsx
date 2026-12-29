import { abs, emQuarentena, noQuintal } from './aves.ts'
import { reais, type Estado } from './estado.ts'
import { Sprite } from './pecas.tsx'
import {
  DOENCAS, PREVENCAO, RACOES, custoDaPrevencao, liberar, prevenido, prevenir, riscoEmPalavras, semanasDeTratamento, tratar, trocarRacao, type Racao,
} from './saude.ts'
import { Obra, Retrato } from './Telas.tsx'

const semanas = (n: number) => (n === 1 ? '1 semana' : `${n} semanas`)

export function Saude({ estado, aoMudar, aoReformar }: {
  estado: Estado; aoMudar: (r: Estado | string, ok: string) => void; aoReformar: () => void
}) {
  const aves = noQuintal(estado)
  const doentes = aves.filter((a) => a.doenca)
  const novas = aves.filter((a) => !a.doenca && emQuarentena(a, estado))
  const emRisco = aves.filter((a) => !a.doenca && riscoEmPalavras(a, estado) === 'alto')
  return (
    <div className="ficha">
      <div className="lado">
        <div className="obra">
          <Sprite nome="rosto-lucia" largura={72} altura={72} escala={1.5} />
          <p>
            {doentes.length
              ? doentes.some((a) => !a.doenca!.alta) ? 'Tem ave precisando de tratamento. Sem cuidar, ela perde força, pode passar para as outras e ficar com sequela.' : 'As doentes já estão isoladas e em tratamento. É dar tempo.'
              : 'Todo mundo com saúde. Ave descansada, bem alimentada e com espaço quase não adoece.'}
          </p>
        </div>
        <h3>Doentes</h3>
        {doentes.length ? (
          <ul className="lista-de-venda">
            {doentes.map((a) => {
              const d = DOENCAS[a.doenca!.tipo]
              const { alta } = a.doenca!
              return (
                <li key={a.id}>
                  <Retrato ave={a} estado={estado} escala={1} />
                  <div>
                    <h3>{a.nome}</h3>
                    <p>{d.nome}: {d.sinal}.{d.pega && !alta && ' Pega nas outras.'}</p>
                    {alta ? (
                      <small>Em tratamento. Alta em {semanas(Math.max(1, alta - abs(estado)))}.</small>
                    ) : (
                      <button type="button" className="principal" disabled={estado.dinheiro < d.custo} onClick={() => aoMudar(tratar(estado, a.id), `${a.nome} começou o tratamento`)}>
                        Tratar por {reais(d.custo)}, {semanas(semanasDeTratamento(estado, a.doenca!.tipo))}
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        ) : <p>Nenhuma.</p>}
        {novas.length > 0 && <h3>Em quarentena</h3>}
        {novas.map((a) => (
          <div key={a.id} className="contrato">
            <p>{a.nome} acabou de chegar. Fica separada até termos certeza de que não trouxe doença.</p>
            <button type="button" onClick={() => aoMudar(liberar(estado, a.id), `${a.nome} foi para junto das outras`)}>Liberar antes da hora</button>
          </div>
        ))}
        {emRisco.length > 0 && <small className="alerta-texto">Risco alto de adoecer: {emRisco.map((a) => a.nome).join(', ')}. Descanso ajuda.</small>}
      </div>
      <div className="lado">
        <h3>Prevenção</h3>
        <p>Exame e remédio para todo o plantel. Por {semanas(PREVENCAO.semanas)}, quase ninguém adoece.</p>
        {prevenido(estado) ? (
          <small>Em dia por mais {semanas(estado.prevenidoAte - abs(estado))}.</small>
        ) : (
          <button type="button" disabled={estado.dinheiro < custoDaPrevencao(estado)} onClick={() => aoMudar(prevenir(estado), 'Plantel examinado e prevenido')}>Prevenir por {reais(custoDaPrevencao(estado))}</button>
        )}
        <fieldset>
          <legend>Alimentação</legend>
          <div className="preparos">
            {(Object.keys(RACOES) as Racao[]).map((r) => (
              <button key={r} type="button" aria-pressed={estado.racao === r} onClick={() => aoMudar(trocarRacao(estado, r), `Alimentação: ${RACOES[r].nome.toLowerCase()}`)}>
                {RACOES[r].nome}{RACOES[r].custo > 0 && `, mais ${reais(RACOES[r].custo * aves.length)} por semana`}
                <small>{RACOES[r].faz}</small>
              </button>
            ))}
          </div>
        </fieldset>
        <Obra qual="enfermaria" estado={estado} aoComecar={aoReformar} />
      </div>
    </div>
  )
}
