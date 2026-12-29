import type { Atividade } from '@passarinheiro/motor'
import { useEffect, useState } from 'react'
import { Cena, type Lugar } from './quintal/Cena.tsx'
import {
  avancarSemana, carregar, comecarObra, comprar, data, ehEtapa, fecharTorneio, gravar, jaCompetiu, mudarAve, novaCarreira,
  proximaEtapa, reais, type Estado,
} from './quintal/estado.ts'
import { carregarImagens, type Imagens } from './quintal/imagens.ts'
import { Papo } from './quintal/Papo.tsx'
import { Icone, Janela } from './quintal/pecas.tsx'
import { ABERTURA, CACHORRO, CENAS, VIVEIRO, avo, conselho, type Fala } from './quintal/roteiro.ts'
import { Caderno, Contas, Ficha, Mercado, Obra } from './quintal/Telas.tsx'
import { Inscricao, Torneio } from './quintal/Torneio.tsx'

type Tela = null | 'aves' | 'casa' | 'mercado' | 'voadeira' | 'escuta' | 'inscricao' | { ficha: string } | { roda: string }
const outra = () => novaCarreira(Math.random().toString(36).slice(2, 10))

export function App() {
  const [salvo] = useState(carregar)
  const [estado, setEstado] = useState<Estado>(salvo ?? outra)
  const [img, setImg] = useState<Imagens | null>(null)
  const [tela, setTela] = useState<Tela>(null)
  const [fala, setFala] = useState<Fala | null>(salvo ? null : ABERTURA)
  const [aviso, setAviso] = useState('')

  useEffect(() => void carregarImagens().then(setImg), [])
  useEffect(() => {
    if (!gravar(estado)) setAviso('Este navegador não está guardando o jogo.')
  }, [estado])
  useEffect(() => {
    if (!aviso) return
    const id = setTimeout(() => setAviso(''), 3500)
    return () => clearTimeout(id)
  }, [aviso])

  const temTorneio = ehEtapa(estado.semana) && !jaCompetiu(estado)
  const tentar = (r: Estado | string, ok: string) => {
    if (typeof r === 'string') return setAviso(r)
    setEstado(r)
    setAviso(ok)
  }
  const ir = (l: Lugar) => {
    if (l === 'avo') setFala(conselho(estado))
    else if (l === 'cachorro') setFala(CACHORRO)
    else if (l === 'viveiro') setFala(VIVEIRO)
    else if (l !== 'torneio') setTela(l)
    else if (temTorneio) setTela('inscricao')
    else setFala(avo(`Próxima etapa: ${proximaEtapa(estado).toLowerCase()}. Até lá, treino e descanso.`))
  }
  const avancar = () => {
    if (estado.semana >= 48) return setFala(avo('A temporada acabou. A muda e o próximo ano chegam numa versão nova do jogo.'))
    const novo = avancarSemana(estado)
    setEstado(novo)
    setFala(CENAS[novo.semana] ?? (ehEtapa(novo.semana) ? avo('Semana de torneio! Quem vai para a estaca?', { texto: 'Escolher a ave', torneio: true }, 'Depois eu vejo') : null))
  }

  const seguir = () => (temTorneio ? setTela('inscricao') : avancar())

  const ficha = tela && typeof tela === 'object' && 'ficha' in tela ? estado.aves.find((a) => a.id === tela.ficha) : undefined
  const naRoda = tela && typeof tela === 'object' && 'roda' in tela ? estado.aves.find((a) => a.id === tela.roda) : undefined
  const fechar = () => setTela(null)

  return (
    <div className="jogo">
      <header>
        <h1>Passarinheiro Manager</h1>
        <p><Icone nome="agenda" /><span><b>{data(estado.semana)}</b><small>Torneio: {proximaEtapa(estado)}</small></span></p>
        <p><Icone nome="moeda" /><span><b>{reais(estado.dinheiro)}</b><small>Saldo</small></span></p>
        <p><Icone nome="estrela" /><span><b>{Math.floor(estado.reputacao)}</b><small>Reputação</small></span></p>
      </header>
      <main>
        {img ? <Cena img={img} estado={estado} aoIr={ir} alerta={temTorneio ? 'torneio' : undefined} /> : <div className="cena" />}
        <aside>
          <h2>Caderno da semana</h2>
          <Caderno estado={estado} aoAbrir={(id) => setTela({ ficha: id })} />
          <button type="button" className="principal" onClick={seguir}>{temTorneio ? 'Ir ao torneio' : 'Avançar semana'}</button>
        </aside>
        {fala && (
          <Papo
            fala={fala}
            aoEscolher={(o) => {
              if (o.efeito) {
                setEstado(o.efeito.aplicar)
                setAviso(o.efeito.aviso)
              }
              if (o.torneio) setTela('inscricao')
              setFala(o.vai ?? null)
            }}
          />
        )}
      </main>
      <nav>
        <button type="button" onClick={() => setTela('aves')}><Icone nome="ave" />Aves</button>
        <button type="button" onClick={() => ir('mercado')}><Icone nome="mural" />Mercado</button>
        <button type="button" onClick={() => ir('torneio')}><Icone nome="trofeu" />Torneio</button>
        <button type="button" className="principal" onClick={seguir}>{temTorneio ? 'Competir' : 'Avançar'}</button>
      </nav>

      {tela === 'aves' && <Janela titulo="Suas aves" aoFechar={fechar}><Caderno estado={estado} aoAbrir={(id) => setTela({ ficha: id })} /></Janela>}
      {tela === 'casa' && <Janela titulo="Casa e contas" aoFechar={fechar}><Contas estado={estado} aoRecomecar={() => { setEstado(outra()); setTela(null); setFala(ABERTURA) }} /></Janela>}
      {tela === 'mercado' && <Janela titulo="Mercado de criadores" aoFechar={fechar}><Mercado estado={estado} aoComprar={(o) => tentar(comprar(estado, o), `${o.ave.nome} chegou ao quintal`)} /></Janela>}
      {(tela === 'voadeira' || tela === 'escuta') && (
        <Janela titulo={tela === 'voadeira' ? 'Voadeira' : 'Sala de escuta'} aoFechar={fechar}>
          <Obra qual={tela} estado={estado} aoComecar={() => tentar(comecarObra(estado, tela), 'Obra começada')} />
        </Janela>
      )}
      {tela === 'inscricao' && <Janela titulo="Torneio de Bairro" aoFechar={fechar}><Inscricao estado={estado} aoLevar={(a) => setTela({ roda: a.id })} aoPular={() => { setTela(null); avancar() }} /></Janela>}
      {ficha && (
        <Janela key={ficha.id} titulo={ficha.nome} aoFechar={fechar}>
          <Ficha
            ave={ficha}
            estado={estado}
            aoPlanejar={(t: 0 | 1, a: Atividade) => setEstado(mudarAve(estado, ficha.id, (x) => ({ ...x, plano: t ? [x.plano[0], a] : [a, x.plano[1]] })))}
          />
        </Janela>
      )}
      {naRoda && img && (
        <Torneio
          img={img}
          estado={estado}
          ave={naRoda}
          aoFim={(f) => {
            setEstado(fecharTorneio(estado, naRoda.id, f))
            setTela(null)
            setFala(
              f.posicao === 1
                ? { quem: 'nestor', texto: 'Sorte de principiante. Na próxima etapa a gente conversa.', opcoes: [{ texto: 'Até lá, Nestor' }] }
                : f.posicao && f.posicao <= 10
                  ? avo(`${f.posicao}° lugar! Seu bisavô nem passou da classificatória na estreia dele. Tô orgulhoso.`, 'Valeu, vô')
                  : avo('Hoje não foi o dia. Descansa ele, mexe no treino e volta. Roda é assim.', 'Semana que vem tem mais'),
            )
          }}
        />
      )}
      <div className="aviso" role="status">{aviso}</div>
    </div>
  )
}
