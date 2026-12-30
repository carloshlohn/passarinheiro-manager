import type { Especie } from '@passarinheiro/motor'
import { useState, type ReactNode } from 'react'
import { CAMPOS, ESPECIES, arteDe, faixa, noQuintal, ofertas, textoDaIdade, type Ave, type Oferta } from './aves.ts'
import { reais, vagas, type Estado } from './estado.ts'
import {
  EQUIPE, LICENCA, PEDIDAS, anunciar, arrematar, chanceDeVenda, contratar, dispensarDaEquipe, licenciado, lotes, maximoDeAnuncios, naoVende,
  pedirLicenca, perderLote, proximoLance, referencia, respostaDoRival, retirarAnuncio, type Lote, type Papel,
} from './negocio.ts'
import { Barra, Icone, Linguetas, Sprite } from './pecas.tsx'
import { Rolo } from './Rolo.tsx'
import { ATRIBUTOS, Retrato, descreve } from './Telas.tsx'

type Mudar = (r: Estado | string, ok: string) => void
export type Aba = 'comprar' | 'rolo' | 'vender' | 'leilao' | 'equipe'
const ABAS: Record<Aba, string> = { comprar: 'Comprar', rolo: 'Rolo', vender: 'Vender', leilao: 'Leilão', equipe: 'Equipe' }

export function Negocio({ estado, inicio, aoMudar, aoComprar }: {
  estado: Estado; inicio: Aba; aoMudar: Mudar; aoComprar: (o: Oferta) => void
}) {
  const [aba, setAba] = useState(inicio)
  const [pregao, setPregao] = useState(false)
  return (
    <>
      {!pregao && <Linguetas abas={(Object.keys(ABAS) as Aba[]).map((a) => [a, ABAS[a]] as const)} atual={aba} aoMudar={setAba} />}
      {aba === 'comprar' && <Comprar estado={estado} aoComprar={aoComprar} />}
      {aba === 'rolo' && <Rolo estado={estado} aoMudar={aoMudar} />}
      {aba === 'vender' && (licenciado(estado) ? <Vender estado={estado} aoMudar={aoMudar} /> : <Licenca estado={estado} aoMudar={aoMudar} />)}
      {aba === 'leilao' && <Leilao estado={estado} aoMudar={aoMudar} aoDisputar={setPregao} />}
      {aba === 'equipe' && <Equipe estado={estado} aoMudar={aoMudar} />}
    </>
  )
}

const Espaco = ({ estado }: { estado: Estado }) => (
  <p>Você tem {reais(estado.dinheiro)} e {Math.max(0, vagas(estado) - noQuintal(estado).length)} de {vagas(estado)} gaiolas livres.</p>
)

function Comprar({ estado, aoComprar }: { estado: Estado; aoComprar: (o: Oferta) => void }) {
  const todas = ofertas(estado)
  const especies = [...new Set(todas.map((o) => o.ave.especie))]
  const [filtro, setFiltro] = useState<Especie | null>(null)
  const livres = todas.filter((o) => !filtro || o.ave.especie === filtro)
  const [escolhida, setEscolhida] = useState<string>()
  const o = livres.find((x) => x.ave.id === escolhida) ?? livres[0]
  return (
    <>
      <Espaco estado={estado} />
      {especies.length > 2 && (
        <div className="tira">
          <button type="button" aria-pressed={!filtro} onClick={() => setFiltro(null)}>Todas</button>
          {especies.map((x) => <button key={x} type="button" aria-pressed={filtro === x} onClick={() => setFiltro(x)}>{ESPECIES[x]}</button>)}
        </div>
      )}
      {o ? (
        <div className="balcao">
          <div className="tira" role="group" aria-label="Aves à venda">
            {livres.map((x) => (
              <button key={x.ave.id} type="button" className="vaga" aria-current={x === o || undefined} onClick={() => setEscolhida(x.ave.id)}>
                <b>{x.ave.nome}</b>
                <small className="especie">{ESPECIES[x.ave.especie]}</small>
                <Sprite nome={`mini-${arteDe(x.ave, estado)}`} largura={16} altura={12} escala={3} />
                <span className="medidas"><span className="nivel">{x.ave.sexo === 'macho' ? 'Macho' : 'Fêmea'}</span><span className="nivel">{reais(x.preco)}</span></span>
              </button>
            ))}
          </div>
          <Vitrine ave={o.ave} estado={estado}>
            <button type="button" className="principal" onClick={() => aoComprar(o)}>Comprar por {reais(o.preco)}</button>
          </Vitrine>
        </div>
      ) : <p>O mural está vazio. As ofertas se renovam {estado.ano === 1 ? 'em fevereiro' : 'a cada três meses'}.</p>}
    </>
  )
}

/** Uma ave do mercado de perto: retrato, o que se sabe dela e o que dá para fazer. */
function Vitrine({ ave, estado, children }: { ave: Ave; estado: Estado; children: ReactNode }) {
  return (
    <div className="ficha">
      <div className="lado">
        <div className="cartao">
          <Retrato ave={ave} estado={estado} escala={2} />
          <div><h2>{ave.nome}</h2><span>{descreve(ave, estado)}</span><small>{ave.nota}</small></div>
        </div>
        {children}
      </div>
      <div className="lado">
        <div className="barras">
          {CAMPOS.map((c) => <Barra key={c} nome={ATRIBUTOS[c]} valor={ave.sexoConhecido && ave.sexo === 'macho' ? ave.atributos?.[c] : undefined} cor="azul" faixa={faixa(ave, c)} semValor={ave.sexo !== 'macho'} />)}
        </div>
        <small>A faixa listrada é até onde a ave, ou os filhos dela, devem chegar.</small>
      </div>
    </div>
  )
}

function Licenca({ estado, aoMudar }: { estado: Estado; aoMudar: Mudar }) {
  const falta = estado.licenca?.semanas
  return (
    <div className="obra">
      <Icone nome="anilha" tam={48} />
      <div>
        <h3>Licença comercial</h3>
        <p>
          {falta
            ? `O pedido está em análise. Sai em ${falta === 1 ? '1 semana' : `${falta} semanas`}.`
            : `Criador amador não vende passarinho. Com a licença, você vende as aves nascidas aqui, recebe encomendas de filhotes e registra 35 por temporada em vez de 10. Custa ${reais(LICENCA.preco)}, demora ${LICENCA.semanas} semanas e depois sai por ${reais(LICENCA.semanal)} por semana.`}
        </p>
        {!estado.licenca && (
          <>
            <button type="button" className="principal" disabled={estado.reputacao < LICENCA.reputacao || estado.dinheiro < LICENCA.preco} onClick={() => aoMudar(pedirLicenca(estado), 'Pedido de licença enviado')}>
              Pedir por {reais(LICENCA.preco)}
            </button>
            {estado.reputacao < LICENCA.reputacao && <small>Precisa de reputação {LICENCA.reputacao}. Você tem {Math.floor(estado.reputacao)}. Pódios e patrocínios ajudam.</small>}
          </>
        )}
      </div>
    </div>
  )
}

const chanceEmPalavras = (n: number) => (n >= 0.55 ? 'sai logo' : n >= 0.3 ? 'pode levar um mês' : n > 0 ? 'pode demorar bastante' : 'ninguém paga isso')

function Vender({ estado, aoMudar }: { estado: Estado; aoMudar: Mudar }) {
  const aVenda = new Map(estado.anuncios.map((x) => [x.aveId, x]))
  const crias = noQuintal(estado).filter((a) => a.paiId)
  const [escolhida, setEscolhida] = useState<string>()
  const a = crias.find((x) => x.id === escolhida) ?? crias[0]
  const anuncio = a && aVenda.get(a.id)
  const motivo = a && naoVende(a, estado)
  const valor = a ? referencia(a, estado) : 0
  return (
    <>
      <p>
        {estado.anuncios.length} de {maximoDeAnuncios(estado)} anúncios em uso. Cada venda na temporada baixa um pouco o preço das próximas. Vendidas neste ano: {estado.vendasDoAno}.
      </p>
      {!crias.length && <p>Você ainda não tem ave nascida aqui. Junte um casal no viveiro, entre setembro e janeiro.</p>}
      {a && (
        <div className="balcao">
          <div className="tira" role="group" aria-label="Aves nascidas aqui">
            {crias.map((x) => (
              <button key={x.id} type="button" className="vaga" aria-current={x === a || undefined} onClick={() => setEscolhida(x.id)}>
                <b>{x.nome}</b>
                <small className="especie">{ESPECIES[x.especie]}</small>
                <Sprite nome={`mini-${arteDe(x, estado)}`} largura={16} altura={12} escala={3} />
                <span className="medidas"><span className="nivel">{aVenda.has(x.id) ? 'À venda' : naoVende(x, estado) ? 'Não vende' : 'Livre'}</span><span className="nivel">{reais(referencia(x, estado))}</span></span>
              </button>
            ))}
          </div>
          <Vitrine ave={a} estado={estado}>
            <p>Vale cerca de {reais(valor)}.</p>
                {anuncio ? (
                  <div className="fichas">
                    <span>À venda por {reais(anuncio.preco)}: {chanceEmPalavras(chanceDeVenda(anuncio, estado))}.</span>
                    <button type="button" onClick={() => aoMudar(retirarAnuncio(estado, a.id), `${a.nome} não está mais à venda`)}>Tirar da venda</button>
                  </div>
                ) : motivo ? (
                  <small>{motivo}</small>
                ) : (
                  <div className="fichas">
                    {PEDIDAS.map((p) => {
                      const preco = Math.round((valor * p.fator) / 10) * 10
                      return <button key={p.nome} type="button" title={p.nome} onClick={() => aoMudar(anunciar(estado, a.id, preco), `${a.nome} à venda por ${reais(preco)}`)}>{reais(preco)}<small>{p.nome}</small></button>
                    })}
                  </div>
                )}
          </Vitrine>
        </div>
      )}
    </>
  )
}

const mediaDaFaixa = (a: Ave) => CAMPOS.reduce((s, c) => s + faixa(a, c)[0] + faixa(a, c)[1], 0) / (CAMPOS.length * 2)

function Leilao({ estado, aoMudar, aoDisputar }: { estado: Estado; aoMudar: Mudar; aoDisputar: (sim: boolean) => void }) {
  const [lote, setLote] = useState<Lote | null>(null)
  if (lote) {
    return (
      <Pregao
        lote={lote}
        estado={estado}
        aoFim={(preco) => {
          aoMudar(preco === null ? perderLote(estado, lote) : arrematar(estado, lote, preco), preco === null ? `${lote.ave.nome} foi para ${lote.rival}` : `${lote.ave.nome} é seu!`)
          setLote(null)
          aoDisputar(false)
        }}
      />
    )
  }
  const abertos = lotes(estado)
  if (!abertos.length) return <p>Nenhum lote nesta semana. Os leilões são em maio, agosto e dezembro, com aves melhores que as do mural.</p>
  const cheio = noQuintal(estado).length >= vagas(estado)
  return (
    <>
      <Espaco estado={estado} />
      {cheio && <p className="alerta-texto">Sem gaiola livre, você não pode dar lances.</p>}
      <div className="vitrine">
        {abertos.map((l) => (
          <article key={l.ave.id}>
            <Retrato ave={l.ave} estado={estado} />
            <h3>{l.ave.nome}</h3>
            <p>{descreve(l.ave, estado)}<br />Potencial perto de {Math.round(mediaDaFaixa(l.ave))}. Lance inicial de {reais(l.inicial)}.</p>
            <button
              type="button" className="principal" disabled={cheio || estado.dinheiro < l.inicial}
              onClick={() => {
                setLote(l)
                aoDisputar(true)
              }}
            >
              Disputar {l.ave.nome}
            </button>
          </article>
        ))}
      </div>
    </>
  )
}

function Pregao({ lote, estado, aoFim }: { lote: Lote; estado: Estado; aoFim: (preco: number | null) => void }) {
  const [valor, setValor] = useState(lote.inicial)
  const [dono, setDono] = useState<'ninguem' | 'eu' | 'rival'>('ninguem')
  const [boca, setBoca] = useState<0 | 1>(0)
  const meuLance = dono === 'ninguem' ? lote.inicial : proximoLance(valor)
  const pode = estado.dinheiro >= meuLance
  const lancar = () => {
    const resposta = respostaDoRival(lote, meuLance)
    setBoca((b) => (b ? 0 : 1))
    setValor(resposta ?? meuLance)
    setDono(resposta === null ? 'eu' : 'rival')
  }
  const { ave } = lote
  return (
    <div className="ficha">
      <div className="lado">
        <Retrato ave={ave} estado={estado} escala={4} />
        <h3>{ave.nome}</h3>
        <p>{ESPECIES[ave.especie]}, {ave.sexo === 'macho' ? 'macho' : 'fêmea'}, {textoDaIdade(ave, estado)}</p>
        <div className="barras">
          {CAMPOS.map((c) => <Barra key={c} nome={ATRIBUTOS[c]} valor={ave.atributos?.[c]} cor="azul" faixa={faixa(ave, c)} semValor={!ave.atributos} />)}
        </div>
      </div>
      <div className="lado">
        <div className="obra">
          <Sprite nome="rosto-locutor" largura={72} altura={72} quadro={boca} escala={2} />
          <div>
            <h3>{reais(valor)}</h3>
            <p aria-live="polite">
              {dono === 'ninguem'
                ? `Quem abre com ${reais(lote.inicial)} pelo ${ave.nome}? Olha a linhagem, minha gente!`.replace('pelo', ave.sexo === 'macho' ? 'pelo' : 'pela')
                : dono === 'eu'
                  ? `Dou-lhe uma, dou-lhe duas... Ninguém cobre? Vendido por ${reais(valor)}!`
                  : `${lote.rival} cobriu: ${reais(valor)}! Vai deixar?`}
            </p>
          </div>
        </div>
        <p>Seu saldo: {reais(estado.dinheiro)}.</p>
        {dono === 'eu' ? (
          <button type="button" className="principal" onClick={() => aoFim(valor)}>Pagar e levar {ave.nome}</button>
        ) : (
          <div className="fichas">
            <button type="button" className="principal" disabled={!pode} onClick={lancar}>Dar {reais(meuLance)}</button>
            <button type="button" onClick={() => aoFim(null)}>Desistir</button>
          </div>
        )}
        {!pode && dono !== 'eu' && <small>O próximo lance passa do seu saldo.</small>}
      </div>
    </div>
  )
}

function Equipe({ estado, aoMudar }: { estado: Estado; aoMudar: Mudar }) {
  return (
    <>
      <p>Quem você contrata aparece no quintal. O salário sai toda semana, e a equipe vai embora se o saldo ficar negativo.</p>
      <ul className="lista-de-venda">
        {(Object.keys(EQUIPE) as Papel[]).map((p) => {
          const x = EQUIPE[p]
          const aqui = estado.equipe.includes(p)
          return (
            <li key={p}>
              <Sprite nome={`gente-${p}`} largura={20} altura={34} escala={3} />
              <div>
                <h3>{x.nome}</h3>
                <p>{x.oficio}. {x.faz}</p>
                {aqui ? (
                  <button type="button" onClick={() => aoMudar(dispensarDaEquipe(estado, p), `${x.nome} saiu da equipe`)}>Dispensar</button>
                ) : (
                  <button type="button" className="principal" disabled={!x.pode(estado)} onClick={() => aoMudar(contratar(estado, p), `${x.nome} começa hoje`)}>
                    {x.pode(estado) ? `Contratar por ${reais(x.salario)} por semana` : `Pede ${x.pede}`}
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
