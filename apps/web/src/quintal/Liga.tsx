import type { Especie } from '@passarinheiro/motor'
import { useState } from 'react'
import { ESPECIES } from './aves.ts'
import { reais, type Estado } from './estado.ts'
import { DIVISOES, EU, ORDEM, TROCAM, campeonato, especiesAbertas, minhaPosicao, ranking, rankingDasAves, type Divisao } from './liga.ts'
import { METAS, proximasMetas } from './metas.ts'
import { textoDaMeta } from './patrocinio.ts'
import { Desafio, Escudo } from './Clube.tsx'
import { falar } from './criador.ts'
import { desafioDaSemana } from './clube.ts'
import { jornal } from './jornal.ts'
import { RankingClassico } from './Classico.tsx'
import { Icone } from './pecas.tsx'

const NOME: Record<Divisao, string> = { bairro: 'Bairro', estadual: 'Estadual', nacional: 'Nacional' }
const temPontos = (e: Estado, s: Especie) => Object.keys(e.tabela[s].criadores).length > 0
/** Lugar no ranking, ou a divisão quando a temporada ainda não começou. */
export const lugarNoRanking = (e: Estado, s: Especie) => (temPontos(e, s) ? `${minhaPosicao(e, s)}°` : '-')

/** Espécies em que o jogador compete, das divisões mais altas para as mais baixas. */
const minhasEspecies = (e: Estado) =>
  especiesAbertas(e)
    .filter((x) => e.aves.some((a) => a.especie === x && a.sexo === 'macho') || (e.tabela[x].criadores[EU] ?? 0) > 0)
    .sort((a, b) => ORDEM.indexOf(e.divisao[b]) - ORDEM.indexOf(e.divisao[a]))

export function Resumo({ estado, aoVerRanking, aoVerMetas, aoVerJornal }: { estado: Estado; aoVerJornal: () => void; aoVerRanking: () => void; aoVerMetas: () => void }) {
  const meta = proximasMetas(estado)[0]
  return (
    <div className="resumo">
      <button type="button" onClick={aoVerJornal}>
        <Icone nome="jornal" />
        <span>Jornal da semana<small>{jornal(estado).manchete.titulo}</small></span>
      </button>
      <button type="button" onClick={aoVerRanking}>
        <Icone nome="trofeu" />
        <span>Campeonatos{minhasEspecies(estado).slice(0, 4).map((x) => <small key={x}>{ESPECIES[x]}, {NOME[estado.divisao[x]]}: {lugarNoRanking(estado, x)}</small>)}</span>
      </button>
      {meta && (
        <button type="button" onClick={aoVerMetas}>
          <Icone nome="chapeu" />
          <span>Meta do avô<small>{falar(meta.texto, estado.criador)}</small><small>Desafio{desafioDaSemana(estado).feito(estado) ? ' cumprido' : `: ${desafioDaSemana(estado).texto.toLowerCase()}`}</small></span>
        </button>
      )}
    </div>
  )
}

export function Ranking({ estado }: { estado: Estado }) {
  const [especie, setEspecie] = useState<Especie>(() => [...especiesAbertas(estado)].sort((a, b) => ORDEM.indexOf(estado.divisao[b]) - ORDEM.indexOf(estado.divisao[a]))[0]!)
  const [aba, setAba] = useState<'fibra' | 'classico' | 'mural'>('fibra')
  const divisao = estado.divisao[especie]
  const linhas = ranking(estado, especie)
  const aves = rankingDasAves(estado, especie).slice(0, 6)
  const donos = new Map(linhas.map((l) => [l.id, l.nome]))
  const acima = ORDEM[ORDEM.indexOf(divisao) + 1]
  const abaixo = ORDEM[ORDEM.indexOf(divisao) - 1]
  const comecou = temPontos(estado, especie)
  const [inteira, setInteira] = useState(false)
  const meu = linhas.find((l) => l.id === EU)?.posicao ?? 1
  /** O começo da tabela e a vizinhança do jogador: o resto só quando pedir. */
  const perto = linhas.filter((l) => inteira || l.posicao <= 5 || Math.abs(l.posicao - meu) <= 2)
  const zona = (p: number) => (!comecou ? '' : acima && p <= TROCAM ? 'sobe' : abaixo && p > linhas.length - TROCAM ? 'desce' : '')
  return (
    <>
      <div className="tira abas">
        {especiesAbertas(estado).map((s) => (
          <button key={s} type="button" aria-pressed={aba === 'fibra' && s === especie} onClick={() => { setEspecie(s); setAba('fibra') }}>{ESPECIES[s]}<small>{NOME[estado.divisao[s]]}</small></button>
        ))}
        {estado.sitio && <button type="button" aria-pressed={aba === 'classico'} onClick={() => setAba('classico')}>Canto clássico</button>}
        <button type="button" aria-pressed={aba === 'mural'} onClick={() => setAba('mural')}>Mural da Fama</button>
      </div>
      {aba === 'mural' ? <Mural estado={estado} /> : aba === 'classico' ? <RankingClassico estado={estado} /> : <>
      <p>
        <b>{campeonato(especie)}, divisão {DIVISOES[divisao].nome}.</b> {acima && `Os ${TROCAM} primeiros sobem para o ${NOME[acima]}. `}{abaixo && `Os ${TROCAM} últimos caem para o ${NOME[abaixo]}. `}{!acima && 'As 30 melhores aves do ano vão ao Torneio dos Campeões.'}{' '}
        {!comecou && 'A temporada começa em agosto, com todos em zero.'}
      </p>
      <div className="ficha">
        <div className="lado">
          <h3 className="com-acao">Criadouros <button type="button" onClick={() => setInteira(!inteira)}>{inteira ? 'Resumir' : `Ver os ${linhas.length}`}</button></h3>
          <table className="tabela">
            <tbody>
              {perto.map((l, i) => (
                <tr key={l.id} className={`${zona(l.posicao)} ${l.id === EU ? 'minha' : ''} ${i && l.posicao - perto[i - 1]!.posicao > 1 ? 'salto' : ''}`}>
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
        </div>
      </div>
      </>}
    </>
  )
}

const TITULO = { ave: 'ave do ano', criadouro: 'Criadouro campeão', campeoes: 'vencedor dos Campeões', anilha: 'Anilha de Ouro', classico: 'campeão clássico', legado: 'legado' }
function Mural({ estado }: { estado: Estado }) {
  const { resultados: r } = estado
  const vitorias = r.filter((x) => x.posicao === 1)
  const nomes = new Map([...estado.arquivo, ...estado.aves].map((a) => [a.id, a]))
  const fama = Object.values(
    r.reduce<Record<string, { id: string; nome: string; especie: Especie; pontos: number; vitorias: number; etapas: number }>>((t, x) => {
      const a = (t[x.aveId] ??= { id: x.aveId, nome: x.ave, especie: x.especie, pontos: 0, vitorias: 0, etapas: 0 })
      a.pontos += x.pontos * DIVISOES[x.divisao].fama
      a.etapas++
      if (x.posicao === 1) a.vitorias++
      return t
    }, {}),
  ).sort((a, b) => b.pontos - a.pontos).slice(0, 10)
  return (
    <div className="ficha">
      <div className="lado">
        <h3 className="obra"><Escudo escudo={estado.clube.escudo} altura={54} />{estado.clube.nome}</h3>
        <table>
          <tbody>
            <tr><td>Temporadas</td><td>{estado.ano}</td></tr>
            <tr><td>Etapas disputadas</td><td>{r.length}</td></tr>
            <tr><td>Vitórias</td><td>{vitorias.length}</td></tr>
            <tr><td>Pódios</td><td>{r.filter((x) => x.posicao && x.posicao <= 3).length}</td></tr>
            <tr><td>Aves nascidas aqui</td><td>{[...nomes.values()].filter((a) => a.paiId).length}</td></tr>
            {estado.reserva && <tr><td>Bicudos livres na natureza</td><td>{estado.reserva.povo}</td></tr>}
            <tr><td>Taças</td><td>{estado.titulos.length}</td></tr>
          </tbody>
        </table>
        <h3>Suas taças</h3>
        {estado.titulos.length ? (
          <ul className="tacas">
            {estado.titulos.map((t) => (
              <li key={`${t.ano}${t.especie}${t.tipo}${t.nome}`}>
                <Icone nome="trofeu" />
                <span>{t.tipo === 'criadouro' ? TITULO.criadouro : t.tipo === 'legado' ? t.nome : `${t.nome}, ${TITULO[t.tipo]}`}<small>{t.tipo === 'campeoes' ? `Campeões de ${ESPECIES[t.especie]}` : t.tipo === 'legado' ? 'Reserva do bicudo' : t.tipo === 'classico' ? `Canto clássico, ${DIVISOES[t.divisao].nome}` : `${campeonato(t.especie)}, ${DIVISOES[t.divisao].nome}`}, ano {t.ano}</small></span>
              </li>
            ))}
          </ul>
        ) : (
          <p>A primeira taça vai ficar ao pé da lousa, no quintal.</p>
        )}
      </div>
      <div className="lado">
        <h3>Aves da casa</h3>
        {fama.length ? (
          <table>
            <tbody>
              {fama.map((a, i) => {
                const destino = estado.arquivo.find((x) => x.id === a.id)?.destino
                return (
                  <tr key={a.id}>
                    <td>{i + 1}° {a.nome}<small>{ESPECIES[a.especie]}{destino ? `, ${destino === 'solta' ? 'livre na natureza' : destino === 'trocada' ? 'saiu num rolo' : destino}` : ', no quintal'}</small></td>
                    <td>{a.pontos}<small>{a.vitorias === 1 ? '1 vitória' : `${a.vitorias} vitórias`}</small></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <p>Quem brilhar na roda ganha lugar aqui para sempre, mesmo depois de se aposentar.</p>
        )}
        <small>Pontos no Estadual valem o dobro, e no Nacional, o triplo.</small>
      </div>
    </div>
  )
}

export function Metas({ estado }: { estado: Estado }) {
  const c = estado.patrocinio
  const abertas = proximasMetas(estado)
  return (
    <>
      <Desafio estado={estado} />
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
          {abertas.map((m) => <tr key={m.id}><td>{falar(m.texto, estado.criador)}</td><td>{m.premio ? reais(m.premio) : 'O maior de todos'}</td></tr>)}
          {METAS.filter((m) => estado.metas.includes(m.id)).map((m) => <tr key={m.id} className="feita"><td>{falar(m.texto, estado.criador)}</td><td>Feita</td></tr>)}
        </tbody>
      </table>
    </>
  )
}
