import type { Especie } from '@passarinheiro/motor'
import { useState } from 'react'
import { ESPECIES } from './aves.ts'
import { reais, type Estado } from './estado.ts'
import { DIVISOES, ESPECIES_DA_LIGA, EU, TROCAM, minhaPosicao, ranking, rankingDasAves } from './liga.ts'
import { METAS, proximasMetas } from './metas.ts'
import { textoDaMeta } from './patrocinio.ts'
import { Icone } from './pecas.tsx'

const temPontos = (e: Estado, s: Especie) => Object.keys(e.tabela[s].criadores).length > 0
/** Lugar no ranking, ou a divisão quando a temporada ainda não começou. */
export const lugarNoRanking = (e: Estado, s: Especie) => (temPontos(e, s) ? `${minhaPosicao(e, s)}°` : '-')

export function Resumo({ estado, aoVerRanking, aoVerMetas }: { estado: Estado; aoVerRanking: () => void; aoVerMetas: () => void }) {
  const meta = proximasMetas(estado)[0]
  return (
    <div className="resumo">
      <button type="button" onClick={aoVerRanking}>
        <Icone nome="trofeu" />
        <span>Ranking<small>{ESPECIES_DA_LIGA.map((s) => `${ESPECIES[s]} ${lugarNoRanking(estado, s)}`).join(', ')}</small></span>
      </button>
      {meta && (
        <button type="button" onClick={aoVerMetas}>
          <Icone nome="chapeu" />
          <span>Meta do avô<small>{meta.texto}</small></span>
        </button>
      )}
    </div>
  )
}

export function Ranking({ estado }: { estado: Estado }) {
  const [especie, setEspecie] = useState<Especie>(estado.divisao.trinca === 'estadual' && estado.divisao.coleiro === 'bairro' ? 'trinca' : 'coleiro')
  const divisao = estado.divisao[especie]
  const linhas = ranking(estado, especie)
  const aves = rankingDasAves(estado, especie).slice(0, 10)
  const donos = new Map(linhas.map((l) => [l.id, l.nome]))
  const bairro = divisao === 'bairro'
  const comecou = temPontos(estado, especie)
  const zona = (p: number) => (!comecou ? '' : bairro ? (p <= TROCAM ? 'sobe' : '') : p > linhas.length - TROCAM ? 'desce' : '')
  return (
    <>
      <div className="fichas">
        {ESPECIES_DA_LIGA.map((s) => (
          <button key={s} type="button" aria-pressed={s === especie} onClick={() => setEspecie(s)}>{ESPECIES[s]}</button>
        ))}
      </div>
      <p>
        {DIVISOES[divisao].nome}. {bairro ? `Os ${TROCAM} primeiros criadouros sobem para o Estadual.` : `Os ${TROCAM} últimos criadouros caem para o Bairro.`}{' '}
        {!comecou && 'A temporada começa em agosto, com todos em zero.'}
      </p>
      <div className="ficha">
        <div className="lado">
          <h3>Criadouros</h3>
          <table className="tabela">
            <tbody>
              {linhas.map((l) => (
                <tr key={l.id} className={`${zona(l.posicao)} ${l.id === EU ? 'minha' : ''}`}>
                  <td>{comecou && `${l.posicao}° `}{l.nome}<small>{l.cidade}</small></td>
                  <td>{l.pontos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lado">
          <h3>Aves da temporada</h3>
          {aves.length ? (
            <table>
              <tbody>
                {aves.map((a, i) => (
                  <tr key={a.id} className={a.dono === EU ? 'minha' : ''}>
                    <td>{i + 1}° {a.nome}<small>{donos.get(a.dono)}</small></td>
                    <td>{a.pontos}<small>{a.etapas === 1 ? '1 etapa' : `${a.etapas} etapas`}</small></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Nenhuma ave pontuou ainda.</p>
          )}
          <small>Para ser a ave do ano, é preciso disputar 7 das 12 etapas.</small>
          <h3>Suas taças</h3>
          {estado.titulos.length ? (
            <ul className="tacas">
              {estado.titulos.map((t) => (
                <li key={`${t.ano}${t.especie}${t.tipo}`}>
                  <Icone nome="trofeu" />
                  <span>{t.tipo === 'ave' ? `${t.nome}, ave do ano` : 'Criadouro campeão'}<small>{DIVISOES[t.divisao].nome} de {ESPECIES[t.especie]}, ano {t.ano}</small></span>
                </li>
              ))}
            </ul>
          ) : (
            <p>A primeira taça vai ficar ao pé da lousa, no quintal.</p>
          )}
        </div>
      </div>
    </>
  )
}

export function Metas({ estado }: { estado: Estado }) {
  const c = estado.patrocinio
  const abertas = proximasMetas(estado)
  return (
    <>
      {c && (
        <div className="contrato">
          <h3>{c.marca}</h3>
          <p>
            {textoDaMeta(c)}: {c.feito} de {c.alvo}. {c.feito >= c.alvo ? `Bônus de ${reais(c.bonus)} recebido.` : `Bônus de ${reais(c.bonus)} se sair até janeiro.`}
          </p>
        </div>
      )}
      <p>O avô guardou um dinheirinho para cada passo seu. Cumpridas: {estado.metas.length} de {METAS.length}.</p>
      <table>
        <tbody>
          {abertas.map((m) => <tr key={m.id}><td>{m.texto}</td><td>{reais(m.premio)}</td></tr>)}
          {METAS.filter((m) => estado.metas.includes(m.id)).map((m) => <tr key={m.id} className="feita"><td>{m.texto}</td><td>Feita</td></tr>)}
        </tbody>
      </table>
    </>
  )
}
