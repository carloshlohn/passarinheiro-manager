import { useState } from 'react'
import { reais, type Estado } from './estado.ts'
import { url } from './imagens.ts'
import { Icone } from './pecas.tsx'
import { COPA, EXTRAS, SITIO, comprarSitio, custoDaCopa, faltaParaOSitio, fazerCopa, podeCopa, type Balancete, type Extra } from './sitio.ts'

export function Sitio({ estado, aoComprar }: { estado: Estado; aoComprar: (r: Estado | string) => void }) {
  const falta = faltaParaOSitio(estado)
  return (
    <>
      <img className="px paisagem" src={url('fundo-sitio')} alt="Sítio com açude, ipê amarelo e gado no morro" />
      <p>
        O sítio do bisavô está à venda por {reais(SITIO.preco)}. Tudo o que você construiu vai junto. Cabem mais {SITIO.gaiolas} aves, o mercado passa a ter curió e bicudo, e em junho você pode organizar a sua própria copa. A manutenção sai por {reais(SITIO.semanal)} por semana.
      </p>
      <button type="button" className="principal" disabled={!!falta} onClick={() => aoComprar(comprarSitio(estado))}>Comprar o sítio</button>
      {falta && <small>{falta}</small>}
    </>
  )
}

export function Copa({ estado, aoFazer }: { estado: Estado; aoFazer: (e: Estado) => void }) {
  const [extras, setExtras] = useState<Extra[]>([])
  const [balancete, setBalancete] = useState<Balancete | null>(null)
  if (balancete) {
    const { publico, choveu, receita, custo, fama } = balancete
    return (
      <>
        <p>{choveu ? 'Choveu a manhã inteira, e muita gente ficou em casa.' : 'Sol, viola e passarinho cantando. O povo não queria ir embora.'}</p>
        <table>
          <tbody>
            <tr><td>Público</td><td>{publico} pessoas</td></tr>
            <tr><td>Bilheteria e barraca</td><td>+ {reais(receita)}</td></tr>
            <tr><td>Gastos</td><td>- {reais(custo)}</td></tr>
            <tr className="total"><td>{receita >= custo ? 'Lucro' : 'Prejuízo'}</td><td>{reais(Math.abs(receita - custo))}</td></tr>
          </tbody>
        </table>
        <p><Icone nome="estrela" /> Você ganhou {fama} de reputação.</p>
      </>
    )
  }
  if (!podeCopa(estado)) return <p>A copa acontece uma vez por ano, em junho ou julho.</p>
  const custo = custoDaCopa(extras)
  return (
    <>
      <p>Entrada a {reais(COPA.entrada)}. A organização básica custa {reais(COPA.custo)}. Quanto maior a sua reputação, mais gente vem. Se chover, vem bem menos.</p>
      <fieldset>
        <legend>O que mais vai ter</legend>
        <div className="fichas">
          {(Object.keys(EXTRAS) as Extra[]).map((x) => (
            <button key={x} type="button" aria-pressed={extras.includes(x)} onClick={() => setExtras(extras.includes(x) ? extras.filter((y) => y !== x) : [...extras, x])}>
              {EXTRAS[x].nome}, {reais(EXTRAS[x].custo)}
            </button>
          ))}
        </div>
        <small>{extras.length ? extras.map((x) => EXTRAS[x].faz).join(' ') : 'Nenhum extra escolhido.'}</small>
      </fieldset>
      <button
        type="button" className="principal" disabled={estado.dinheiro < custo}
        onClick={() => {
          const r = fazerCopa(estado, extras)
          if (typeof r === 'string') return
          setBalancete(r.balancete)
          aoFazer(r.estado)
        }}
      >
        Fazer a copa por {reais(custo)}
      </button>
    </>
  )
}
