import { useState } from 'react'
import { abs } from './aves.ts'
import { falar } from './criador.ts'
import { reais, type Estado } from './estado.ts'
import { url } from './imagens.ts'
import {
  MODELOS, QUALIDADES, aceitar, bicoDaSemana, candidatas, comecarGaiola, dispensar, entregar, faltaParaSubirAMao, mudarFolga, nivelDaMao, quemAtende,
  textoDoPedido, valorDaGaiola, venderGaiola, type Encomenda, type Folga, type Modelo,
} from './oficina.ts'
import { Barra, Linguetas } from './pecas.tsx'
import { Obra } from './Telas.tsx'

const FOLGAS: Record<Folga, string> = { aves: 'Cuidar das aves', bico: 'Fazer um bico', oficina: 'Trabalhar na oficina', familia: 'Ficar com [a Renata/o Rafael]' }
const MODELOS_EM_ORDEM = Object.keys(MODELOS) as Modelo[]

function Cartao({ x, estado, aoMudar }: { x: Encomenda; estado: Estado; aoMudar: (r: Estado | string, ok: string) => void }) {
  const { pedido } = x
  const falta = x.prazo - abs(estado)
  const servem = pedido.tipo === 'ave' ? candidatas(estado, pedido) : []
  const quem = pedido.tipo === 'gaiola' || pedido.tipo === 'ave' ? null : quemAtende(estado, pedido)
  const prontas = pedido.tipo === 'gaiola' ? estado.bancada.prontas.filter((g) => g.modelo === pedido.modelo).length : 0
  const pode = pedido.tipo === 'gaiola' ? prontas >= pedido.quantas : typeof quem === 'object'
  const mostrar = textoDoPedido(pedido)
  return (
    <li className="contrato">
      <h3>{x.cliente}</h3>
      <p>
        {mostrar[0]!.toUpperCase() + mostrar.slice(1)}. Paga {reais(x.paga)}, {falta ? `até daqui a ${falta} ${falta === 1 ? 'semana' : 'semanas'}` : 'só até esta semana'}.
        <br />
        <small>
          {pedido.tipo === 'gaiola'
            ? `Prontas: ${Math.min(prontas, pedido.quantas)} de ${pedido.quantas}.`
            : pedido.tipo === 'ave' ? (servem.length ? 'Escolha com cuidado: a ave vai embora de vez.' : 'Nenhuma cria sua serve ainda. Dá tempo de criar uma.')
            : typeof quem === 'string' ? quem : `${quem!.nome} dá conta. Gasta 12 de energia.`}
        </small>
      </p>
      <div className="fichas">
        {x.aceita && pedido.tipo === 'ave' ? (
          servem.slice(0, 4).map((a) => (
            <button key={a.id} type="button" className="principal" onClick={() => confirm(`Entregar ${a.nome} para ${x.cliente}? Não tem volta.`) && aoMudar(entregar(estado, x.id, a.id), `${x.cliente} pagou ${reais(x.paga)}`)}>
              Entregar {a.nome}
            </button>
          ))
        ) : x.aceita ? (
          <button type="button" className="principal" disabled={!pode} onClick={() => aoMudar(entregar(estado, x.id), `${x.cliente} pagou ${reais(x.paga)}`)}>
            {pedido.tipo === 'gaiola' ? 'Entregar' : pedido.tipo === 'gravacao' ? 'Gravar' : pedido.tipo === 'cobertura' ? 'Juntar o casal' : 'Levar para cantar'}
          </button>
        ) : (
          <>
            <button type="button" className="principal" onClick={() => aoMudar(aceitar(estado, x.id), 'Encomenda aceita')}>Aceitar</button>
            <button type="button" onClick={() => aoMudar(dispensar(estado, x.id), 'Encomenda dispensada')}>Dispensar</button>
          </>
        )}
      </div>
    </li>
  )
}

export function Oficina({ estado, aoMudar, aoReformar }: {
  estado: Estado; aoMudar: (r: Estado | string, ok: string) => void; aoReformar: () => void
}) {
  const { bancada, folga } = estado
  const mao = nivelDaMao(bancada.feito)
  const falta = faltaParaSubirAMao(bancada.feito)
  const bico = bicoDaSemana(estado)
  const obra = bancada.emObra && { ...MODELOS[bancada.emObra.modelo], ...bancada.emObra }
  const [aba, setAba] = useState<'bancada' | 'pedidos' | 'obra'>(estado.encomendas.some((x) => !x.aceita) ? 'pedidos' : 'bancada')
  return (
    <>
      <Linguetas abas={[['bancada', 'Bancada'], ['pedidos', `Encomendas (${estado.encomendas.length})`], ['obra', 'Reforma']]} atual={aba} aoMudar={setAba} />
      {aba === 'bancada' && (
        <div className="ficha">
          <div className="lado">
        <fieldset>
          <legend>Seu fim de semana</legend>
          <div className="fichas">
            {(Object.keys(FOLGAS) as Folga[]).filter((f) => f !== 'familia' || !estado.casa.separado || estado.avisos.includes('renata-liga')).map((f) => (
              <button key={f} type="button" aria-pressed={folga === f} onClick={() => aoMudar(mudarFolga(estado, f), `Fim de semana: ${FOLGAS[f][0]!.toLowerCase()}${FOLGAS[f].slice(1)}`)}>{falar(FOLGAS[f], estado.criador)}</button>
            ))}
          </div>
          <small>
            {folga === 'aves'
              ? 'Cada ave adulta recupera 4 de energia a mais.'
              : folga === 'familia'
                ? falar(estado.casa.separado ? 'Você procura [a Renata/o Rafael] para conversar.' : 'A confiança [da Renata/do Rafael] sobe 3 por semana.', estado.criador)
              : folga === 'bico'
                ? `Nesta semana: ${bico.texto.toLowerCase()}, por ${reais(bico.paga)}. O bico muda toda semana.`
                : obra ? 'A gaiola da bancada anda.' : 'A bancada está vazia. Escolha um modelo para começar.'}
          </small>
        </fieldset>
        <h3>Gaiolas prontas</h3>
        {bancada.prontas.length ? (
          <table>
            <tbody>
              {bancada.prontas.map((g) => (
                <tr key={g.id}>
                  <td>{MODELOS[g.modelo].nome}<small>{QUALIDADES[g.qualidade]}</small></td>
                  <td><button type="button" onClick={() => aoMudar(venderGaiola(estado, g.id), 'Gaiola vendida')}>Vender por {reais(valorDaGaiola(g))}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>As gaiolas terminadas ficam aqui até você vender ou entregar.</p>
        )}
          </div>
          <div className="lado">
        <h3>Bancada</h3>
        {obra ? (
          <div className="obra">
            <img className="px" src={url('gaiolinha')} alt="" height={90} />
            <div>
              <p>{obra.nome}</p>
              <Barra nome="Pronta" valor={(obra.progresso / obra.trabalho) * 100} cor="manga" />
            </div>
          </div>
        ) : (
          <table className="modelos">
            <tbody>
              {MODELOS_EM_ORDEM.map((m) => {
                const { nome, material, trabalho, preco, mao: pede } = MODELOS[m]
                return (
                  <tr key={m}>
                    <td>{nome}<small>Material {reais(material)}, vende por {reais(preco)} ou mais. {trabalho === 1 ? '1 fim de semana' : `${trabalho} fins de semana`}.</small></td>
                    <td>
                      <button type="button" disabled={mao < pede || estado.dinheiro < material} onClick={() => aoMudar(comecarGaiola(estado, m), `${nome} na bancada`)}>
                        {mao < pede ? `Mão ${pede}` : 'Fazer'}
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
        <small>
          Sua mão de marceneiro: nível {mao} de 5. {falta ? `Sobe com mais ${falta === 1 ? '1 fim de semana' : `${falta} fins de semana`} de oficina.` : 'Mestre!'} Mão boa faz mais obras-primas.
        </small>
          </div>
        </div>
      )}
      {aba === 'pedidos' && (
        <>
        {estado.encomendas.length ? (
          <ul className="encomendas">{estado.encomendas.map((x) => <Cartao key={x.id} x={x} estado={estado} aoMudar={aoMudar} />)}</ul>
        ) : (
          <p>Nenhum pedido agora. Quanto maior a sua reputação, mais gente aparece.</p>
        )}
        </>
      )}
      {aba === 'obra' && <Obra qual="oficina" estado={estado} aoComecar={aoReformar} />}
    </>
  )
}
