import { useMemo, useState } from 'react'
import { ESPECIES, marca, type Ave } from './aves.ts'
import {
  INSCRICAO, PREMIOS, comprarSemOrigem, fecharClandestina, montarClandestina, nivelDeSuspeita, podemIrAoSitio, riscoEmPalavras, textoDoBalanco,
} from './clandestina.ts'
import { reais, type Estado } from './estado.ts'
import type { Imagens } from './imagens.ts'
import { Janela, Sprite } from './pecas.tsx'
import { Retrato, descreve } from './Telas.tsx'
import { Assistir } from './Torneio.tsx'

export function ConviteDoSitio({ estado, aoMudar, aoIr, aoRecusar }: {
  estado: Estado; aoMudar: (r: Estado | string, ok: string) => void; aoIr: (a: Ave) => void; aoRecusar: () => void
}) {
  const aves = podemIrAoSitio(estado)
  const [id, setId] = useState(aves.length === 1 ? aves[0]!.id : '')
  const ave = aves.find((a) => a.id === id)
  const oferta = estado.convite?.oferta
  if (!estado.convite) return <p>O homem já foi embora.</p>
  return (
    <div className="ficha">
      <div className="lado">
        <h3>Roda de {ESPECIES[estado.convite.especie].toLowerCase()} no sítio</h3>
        <p>Vinte aves, uma prova só de 15 minutos. Paga {PREMIOS.map(reais).join(', ')} aos três primeiros. A entrada custa {reais(INSCRICAO)}. Não vale ponto, título nem fama.</p>
        <fieldset>
          <legend>Quem vai</legend>
          <div className="fichas">
            {aves.map((a) => (
              <button key={a.id} type="button" className="par" aria-pressed={a.id === id} onClick={() => setId(a.id)}>
                <Retrato ave={a} estado={estado} escala={1} />
                {a.nome}
              </button>
            ))}
            {!aves.length && <p>Nenhuma ave sua pode ir nesta semana.</p>}
          </div>
        </fieldset>
        {oferta && (
          <div className="contrato">
            <h3>Ele também trouxe uma ave</h3>
            <p>{oferta.ave.nome}: {descreve(oferta.ave, estado)}. Sem origem comprovada: nunca terá registro, não entra em torneio oficial, não pode ser vendida, e os filhotes nascem na mesma situação.</p>
            <button type="button" onClick={() => aoMudar(comprarSemOrigem(estado), `${oferta.ave.nome} entrou no quintal sem papel`)}>Ficar com a ave por {reais(oferta.preco)}</button>
          </div>
        )}
      </div>
      <div className="lado">
        <h3>O que você pode perder</h3>
        <ul className="riscos">
          {ave ? (
            <>
              <li>{ave.semRegistro ? `${ave.nome}, com certeza: ave sem registro é sempre levada.` : `${ave.nome}: 4 chances em 10 de ser levado se a fiscalização chegar. E não volta.`}</li>
              <li>Multa de {reais(ave.semRegistro ? 4000 : 1500)}.</li>
            </>
          ) : (
            <li>A ave que você levar, e uma multa de {reais(1500)} a {reais(4000)}.</li>
          )}
          <li>15 de reputação.</li>
          <li>4 semanas fora dos torneios oficiais.</li>
          <li>Na segunda vez em um ano: processo, suspensão até o fim da temporada{estado.licenca ? ' e a sua licença comercial cassada' : ''}.</li>
        </ul>
        <p>Risco de fiscalização hoje: <b>{riscoEmPalavras(estado)}</b>. Seu nome por aí: <b>{nivelDeSuspeita(estado.suspeita)}</b>.</p>
        <div className="fichas">
          <button type="button" className="principal" onClick={aoRecusar}>Recusar o convite</button>
          <button type="button" disabled={!ave || estado.dinheiro < INSCRICAO} onClick={() => ave && aoIr(ave)}>{ave ? `Ir com ${ave.nome}` : 'Ir à roda'}</button>
        </div>
      </div>
    </div>
  )
}

export function RodaNoSitio({ img, estado, ave, aoFim }: {
  img: Imagens; estado: Estado; ave: Ave; aoFim: (e: Estado, batida: boolean, posicao: number | null) => void
}) {
  const [inicio] = useState({ estado, ave })
  const r = useMemo(() => montarClandestina(inicio.ave, inicio.estado), [inicio])
  const fim = useMemo(() => fecharClandestina(inicio.estado, inicio.ave.id, r), [inicio, r])
  const [acabou, setAcabou] = useState(false)
  if (!acabou) {
    return (
      <Janela titulo="Roda no sítio, sábado à noite" larga>
        <Assistir voz="portao" arena="ginasio-sitio" img={img} prova={r.prova} ave={ave} nomes={r.nomes} fim={r.minutoDaBatida === null ? 'Ver quem levou' : 'Encarar a fiscalização'} aoAcabar={() => setAcabou(true)} />
      </Janela>
    )
  }
  const voltar = (
    <button type="button" className="principal" onClick={() => aoFim(fim.estado, !!fim.balanco, r.posicao)}>Voltar para o quintal</button>
  )
  if (fim.balanco) {
    return (
      <Janela titulo="Fiscalização">
        <div className="batida obra">
          <Sprite nome="rosto-fiscal" largura={72} altura={72} escala={2.5} animado />
          <div>
            <p>Boa noite. Documento das aves e do dono, por favor. Essa roda não tem autorização.</p>
            <p>{textoDoBalanco(fim.balanco)}</p>
            <p>Ninguém recebeu prêmio.</p>
            {voltar}
          </div>
        </div>
      </Janela>
    )
  }
  return (
    <Janela titulo="Fim da roda">
      <p>{r.premio ? `${ave.nome} ficou em ${r.posicao}°. ${reais(r.premio)} na mão, em dinheiro vivo.` : r.posicao ? `${ave.nome} ficou em ${r.posicao}°. Só os três primeiros recebem.` : `${ave.nome} foi desclassificado.`}</p>
      <table>
        <tbody>
          {r.classificacao.map((x, i) => ({ ...x, i })).filter((x) => x.i < 5 || x.id === ave.id).map((x) => (
            <tr key={x.id} className={x.id === ave.id ? 'minha' : ''}><td>{x.i + 1}° {r.nomes.get(x.id)}</td><td>{marca(ave.especie, x.cantos)} cantos</td></tr>
          ))}
        </tbody>
      </table>
      {voltar}
    </Janela>
  )
}
