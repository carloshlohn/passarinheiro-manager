import type { Atividade } from '@passarinheiro/motor'
import { useEffect, useMemo, useState } from 'react'
import { Cena, type Lugar } from './quintal/Cena.tsx'
import { escolherMestre, juntarCasal, temCasal, type Evento } from './quintal/cruza.ts'
import {
  FIM_DA_MUDA, avancarSemana, carregar, comecarObra, comprar, comprarCd, data, doar, fecharTorneio, gravar,
  impedimento, mudarAve, novaCarreira, pedirExame, podemIr, proximaEtapa, reais, renomear, type Estado, type Reforma,
} from './quintal/estado.ts'
import { carregarImagens, type Imagens } from './quintal/imagens.ts'
import { Batizar, Clube, Escudo, Jornal } from './quintal/Clube.tsx'
import { CantoClassico, InscricaoClassica } from './quintal/Classico.tsx'
import { ehClassico, podemApresentar } from './quintal/classico.ts'
import { Reserva } from './quintal/Reserva.tsx'
import { prontosParaSoltar } from './quintal/reserva.ts'
import { Amigos } from './quintal/Amigos.tsx'
import { Familia } from './quintal/Casa.tsx'
import { Metas, Ranking, Resumo } from './quintal/Liga.tsx'
import { fecharAnilha, fecharCampeoes, minhasNaAnilha, minhasNosCampeoes } from './quintal/liga.ts'
import { Bagagem } from './quintal/Bagagem.tsx'
import { Copa, Sitio } from './quintal/Sitio.tsx'
import { cumprirMetas } from './quintal/metas.ts'
import { Oficina } from './quintal/Oficina.tsx'
import { Negocio, type Aba } from './quintal/Negocio.tsx'
import { lotes, temLeilao } from './quintal/negocio.ts'
import { ConviteDoSitio, RodaNoSitio } from './quintal/Clandestina.tsx'
import { recusarConvite } from './quintal/clandestina.ts'
import { Saude } from './quintal/Saude.tsx'
import { preparar } from './quintal/saude.ts'
import { Papo } from './quintal/Papo.tsx'
import { Icone, Janela } from './quintal/pecas.tsx'
import { ABERTURA, CACHORRO, SE_APRESENTA, avo, cenaDaSemana, conselho, falaDoEvento, perguntaDaRenata, valdir, voltaDaAnilha, voltaDaRoda, voltaDoClassico, voltaDoSitio, voltaDosCampeoes, MUDANCA, type Destino, type Fala } from './quintal/roteiro.ts'
import { falar } from './quintal/criador.ts'
import { CriarPersonagem } from './quintal/Pessoa.tsx'
import { marcos } from './quintal/evolucao.ts'
import { Caderno, LugarDeTreino, Plantel, emOrdem } from './quintal/Plantel.tsx'
import { ATRIBUTOS, Contas } from './quintal/Telas.tsx'
import { Inscricao, Torneio } from './quintal/Torneio.tsx'
import { Nascimento, Viveiro } from './quintal/Viveiro.tsx'

type Tela = null | 'aves' | 'mercado' | 'voadeira' | 'escuta' | Destino | { roda: string } | { sitio: string } | { campeoes: string } | { anilha: string } | { classico: string } | { batizar: string; volta: Tela }
const ABA_DE: Record<'mercado' | 'rolo' | 'vender' | 'leilao', Aba> = { mercado: 'comprar', rolo: 'rolo', vender: 'vender', leilao: 'leilao' }
const outra = () => novaCarreira(Math.random().toString(36).slice(2, 10))
const temTorneioEm = (e: Estado) => podemIr(e).length > 0

export function App() {
  const [salvo] = useState(carregar)
  const [estado, setEstado] = useState<Estado>(salvo ?? outra)
  const [img, setImg] = useState<Imagens | null>(null)
  /** Cartão ou roda que veio no endereço, mandado por um amigo. */
  const [mensagem, setMensagem] = useState(() => (/^#(PASSARO1|RODA1)\./.test(location.hash) ? location.hash : ''))
  /** Carreira que ainda não andou: não há nada a perder nem a levar. */
  const recemCriada = estado.ano === 1 && estado.semana === 21 && !estado.resultados.length
  const semPersonagem = !estado.avisos.includes('criador')
  const [tela, setTela] = useState<Tela>(mensagem ? 'amigos' : recemCriada && semPersonagem ? 'criador' : null)
  const [falas, setFalas] = useState<Fala[]>(!semPersonagem ? [] : recemCriada ? [ABERTURA] : [SE_APRESENTA])
  const [aviso, setAviso] = useState('')
  const pergunta = useMemo(() => perguntaDaRenata(estado), [estado])
  const fala = falas[0] ?? pergunta

  useEffect(() => void carregarImagens().then(setImg), [])
  // Depois de lido, o endereço volta ao normal: recarregar a página não reabre a roda.
  useEffect(() => {
    if (mensagem) history.replaceState(null, '', location.pathname + location.search)
  }, [mensagem])
  useEffect(() => {
    const { estado: novo, novas } = cumprirMetas(estado)
    if (!novas.length) return
    setEstado(novo)
    const recados = novas.map((m) =>
      avo(`Meta cumprida: ${m.texto[0]!.toLowerCase()}${m.texto.slice(1)}. Prometi ${reais(m.premio)}, e promessa é dívida. Já está na sua conta.`, { texto: 'Ver as próximas metas', abre: 'metas' }, '{Obrigado/Obrigada}, vô'),
    )
    setFalas((f) => [...f, ...recados.filter((r) => !f.some((x) => x.texto === r.texto))])
  }, [estado])
  useEffect(() => {
    if (!gravar(estado)) setAviso('Este navegador não está guardando o jogo.')
  }, [estado])
  useEffect(() => {
    if (!aviso) return
    const id = setTimeout(() => setAviso(''), 3500)
    return () => clearTimeout(id)
  }, [aviso])

  const temTorneio = temTorneioEm(estado) || minhasNosCampeoes(estado).length > 0 || minhasNaAnilha(estado).length > 0 || podemApresentar(estado).length > 0
  const tentar = (r: Estado | string, ok: string) => {
    if (typeof r === 'string') {
      setAviso(r)
      return false
    }
    setEstado(r)
    setAviso(ok)
    const nova = r.aves.find((a) => !estado.aves.some((x) => x.id === a.id))
    if (nova) setTela({ batizar: nova.id, volta: tela })
    return true
  }
  const reformar = (qual: Reforma) => tentar(comecarObra(estado, qual), 'Obra começada')
  const ir = (l: Lugar) => {
    if (l === 'avo') {
      const c = conselho(estado)
      setFalas([{ ...c, opcoes: [...c.opcoes, { texto: 'O que falta fazer?', abre: 'metas' }] }])
    }
    else if (l === 'cachorro') setFalas([CACHORRO])
    else if (l === 'mercado') setTela(temLeilao(estado) && lotes(estado).length ? 'leilao' : 'mercado')
    else if (l === 'portao') setTela('convite')
    else if (l !== 'torneio') setTela(l)
    else if (temTorneio) setTela('inscricao')
    else setFalas([avo(`Próxima etapa: ${proximaEtapa(estado).toLowerCase()}. Até lá, treino e descanso.`, { texto: 'Roda entre amigos', abre: 'amigos' }, 'Certo')])
  }
  /** Passa uma semana, ou várias até a semana dada, parando quando algo acontece. */
  const avancar = (ate = 0) => {
    let e = estado
    let novas: Fala[] = []
    // Pedido de cliente não interrompe o avanço longo: os que ainda valem aparecem no fim.
    let pedidos: Extract<Evento, { tipo: 'encomenda' }>[] = []
    do {
      const motivo = impedimento(e)
      if (motivo) {
        novas = [avo(motivo, { texto: 'Ver as gaiolas', abre: 'casa' }, 'Vou resolver')]
        break
      }
      const r = avancarSemana(e)
      e = r.estado
      const cena = cenaDaSemana(e, temTorneioEm(e))
      for (const ev of r.eventos) if (ev.tipo === 'encomenda') pedidos.push(ev)
      novas = [...r.eventos.filter((ev) => ev.tipo !== 'encomenda').map((ev) => falaDoEvento(ev, r.estado)), ...(cena ? [cena] : [])]
    } while (!novas.length && e.semana < ate)
    pedidos = pedidos.filter((p) => e.encomendas.some((x) => x.id === p.encomenda.id))
    if (e.desafios > estado.desafios) setAviso(e.desafios - estado.desafios === 1 ? 'Desafio da semana cumprido!' : `${e.desafios - estado.desafios} desafios cumpridos!`)
    else {
      const m = marcos(estado, e)[0]
      if (m) setAviso(`${m.nome} chegou a ${m.valor} de ${ATRIBUTOS[m.campo].toLowerCase()}!`)
    }
    setEstado(e)
    setFalas([...pedidos.map((p) => falaDoEvento(p, e)), ...novas])
  }
  const seguir = () => (temTorneio ? setTela('inscricao') : avancar())

  const achar = (chave: 'ficha' | 'roda' | 'sitio' | 'campeoes' | 'anilha' | 'batizar' | 'classico') => {
    const id = tela && typeof tela === 'object' && chave in tela ? (tela as Record<string, string>)[chave] : undefined
    return id ? estado.aves.find((a) => a.id === id) : undefined
  }
  const vendoAves = tela === 'aves' || (!!tela && typeof tela === 'object' && 'ficha' in tela)
  const ficha = vendoAves ? achar('ficha') ?? emOrdem(estado)[0] : undefined
  const planejar = (id: string, t: 0 | 1, a: Atividade) =>
    setEstado(mudarAve(estado, id, (x) => ({ ...x, plano: t ? [x.plano[0], a] : [a, x.plano[1]] })))
  const naRoda = achar('roda')
  const noSitio = achar('sitio')
  const nosCampeoes = achar('campeoes')
  const naAnilha = achar('anilha')
  const noClassico = achar('classico')
  const recemChegada = achar('batizar')
  const voltar = () => setTela(tela && typeof tela === 'object' && 'batizar' in tela ? tela.volta : null)
  const berco = tela && typeof tela === 'object' && 'nascimento' in tela ? estado.ninhadas.find((n) => n.id === tela.nascimento) : undefined
  const fechar = () => setTela(null)

  return (
    <div className="jogo">
      <header>
        <button type="button" className="marca" title="Mudar nome e escudo" onClick={() => setTela('clube')}>
          <Escudo escudo={estado.clube.escudo} altura={45} />
          <span><h1>Passarinheiro Manager</h1><small>{estado.clube.nome}</small></span>
        </button>
        <p><Icone nome="agenda" /><span><b>{data(estado.semana)}{estado.ano > 1 && `, ano ${estado.ano}`}</b><small>Torneio: {proximaEtapa(estado)}</small></span></p>
        <p><Icone nome="moeda" /><span><b>{reais(estado.dinheiro)}</b><small>Saldo</small></span></p>
        <p><Icone nome="estrela" /><span><b>{Math.floor(estado.reputacao)}</b><small>Reputação</small></span></p>
      </header>
      <main>
        {img ? <Cena img={img} estado={estado} aoIr={ir} alertas={[...(temTorneio ? ['torneio' as const] : []), ...(temCasal(estado) ? ['viveiro' as const] : []), ...(estado.encomendas.some((x) => !x.aceita) ? ['oficina' as const] : []), ...(temLeilao(estado) && lotes(estado).length ? ['mercado' as const] : []), ...(prontosParaSoltar(estado).length ? ['reserva' as const] : []), ...(estado.aves.some((a) => a.doenca && !a.doenca.alta) ? ['saude' as const] : []), ...(!estado.casa.separado && (estado.casa.ultimato || estado.casa.perguntas.length) ? ['renata' as const] : []), 'portao', 'rolo']} /> : <div className="cena" />}
        <aside>
          <h2>Caderno da semana</h2>
          <Caderno estado={estado} aoAbrir={(id) => setTela({ ficha: id })} />
          <Resumo estado={estado} aoVerRanking={() => setTela('ranking')} aoVerMetas={() => setTela('metas')} aoVerJornal={() => setTela('jornal')} />
          <button type="button" className="principal" onClick={seguir}>{temTorneio ? 'Ir ao torneio' : 'Avançar semana'}</button>
          {estado.semana <= FIM_DA_MUDA && <button type="button" onClick={() => avancar(FIM_DA_MUDA + 1)}>Avançar até maio</button>}
        </aside>
        {fala && (
          <Papo
            fala={fala}
            criador={estado.criador}
            aoEscolher={(o) => {
              if (o.efeito) {
                setEstado(o.efeito.aplicar)
                setAviso(o.efeito.aviso)
              }
              if (o.abre) setTela(o.abre)
              setFalas(o.vai ? [o.vai, ...falas.slice(1)] : falas.slice(1))
            }}
          />
        )}
      </main>
      <nav>
        <button type="button" onClick={() => setTela('aves')}><Icone nome="ave" />Aves</button>
        <button type="button" onClick={() => ir('mercado')}><Icone nome="mural" />Mercado</button>
        <button type="button" onClick={() => ir('torneio')}><Icone nome="estrela" />Torneio</button>
        <button type="button" onClick={() => setTela('ranking')}><Icone nome="trofeu" />Ranking</button>
        <button type="button" className="principal" onClick={estado.semana <= FIM_DA_MUDA ? () => avancar(FIM_DA_MUDA + 1) : seguir}>
          {temTorneio ? 'Competir' : estado.semana <= FIM_DA_MUDA ? 'Ir até maio' : 'Avançar'}
        </button>
      </nav>

      {tela === 'casa' && <Janela titulo="Casa e contas" aoFechar={fechar}><Contas estado={estado} aoRecomecar={() => { setEstado(outra()); setTela('criador'); setFalas([ABERTURA]) }} aoReformar={reformar} aoVerSitio={() => setTela('sitio')} aoVerCopa={() => setTela('copa')} aoVerClube={() => setTela('clube')} aoVerAmigos={() => setTela('amigos')} aoLevar={() => setTela('bagagem')} /></Janela>}
      {tela === 'sitio' && <Janela titulo="Sítio do bisavô" aoFechar={fechar}><Sitio estado={estado} aoComprar={(r) => { if (tentar(r, 'O sítio é seu!')) { fechar(); setFalas([MUDANCA]) } }} /></Janela>}
      {tela === 'bagagem' && (
        <Janela titulo="Levar minha carreira" aoFechar={() => { setTela(recemCriada && semPersonagem ? 'criador' : null); if (recemCriada) setFalas([ABERTURA]) }}>
          <Bagagem
            estado={estado}
            soAbrir={recemCriada}
            aoAbrir={(e) => {
              setEstado(e)
              fechar()
              setFalas([avo('Você voltou! Está tudo como a gente deixou: as aves, o dinheiro, as taças.', 'Que saudade, vô')])
            }}
          />
        </Janela>
      )}
      {tela === 'copa' && <Janela titulo="Copa do Sítio" aoFechar={fechar}><Copa estado={estado} aoFazer={setEstado} /></Janela>}
      {(tela === 'mercado' || tela === 'rolo' || tela === 'vender' || tela === 'leilao') && <Janela titulo="Mercado" classe="toda" aoFechar={fechar}><Negocio estado={estado} inicio={ABA_DE[tela]} aoMudar={tentar} aoComprar={(o) => tentar(comprar(estado, o), `${o.ave.nome} chegou ao quintal`)} /></Janela>}
      {(tela === 'voadeira' || tela === 'escuta') && (
        <Janela titulo={tela === 'voadeira' ? 'Voadeira' : 'Sala de escuta'} classe="toda" aoFechar={fechar}>
          <LugarDeTreino qual={tela} estado={estado} aoPlanejar={planejar} aoReformar={reformar} />
        </Janela>
      )}
      {tela === 'inscricao' && <Janela titulo="Dia de torneio" classe="toda" aoFechar={fechar}><Inscricao estado={estado} aoLevar={(a) => setTela({ roda: a.id })} aoIrAosCampeoes={(a) => setTela({ campeoes: a.id })} aoIrAnilha={(a) => setTela({ anilha: a.id })} classico={ehClassico(estado.semana) && estado.sitio && <InscricaoClassica estado={estado} aoIr={(a) => setTela({ classico: a.id })} />} aoPular={() => { setTela(null); avancar() }} /></Janela>}
      {tela === 'ranking' && <Janela titulo="Ranking da temporada" classe="toda" aoFechar={fechar}><Ranking estado={estado} /></Janela>}
      {tela === 'oficina' && <Janela titulo="Oficina" classe="toda" aoFechar={fechar}><Oficina estado={estado} aoMudar={tentar} aoReformar={() => reformar('oficina')} /></Janela>}
      {tela === 'convite' && <Janela titulo="Proposta no portão" aoFechar={fechar}><ConviteDoSitio estado={estado} aoMudar={tentar} aoIr={(a) => setTela({ sitio: a.id })} aoRecusar={() => { setEstado(recusarConvite(estado)); fechar(); setAviso('Convite recusado') }} /></Janela>}
      {tela === 'saude' && <Janela titulo="Enfermaria" aoFechar={fechar}><Saude estado={estado} aoMudar={tentar} aoReformar={() => reformar('enfermaria')} /></Janela>}
      {tela === 'reserva' && img && <Janela titulo="Reserva do bicudo" aoFechar={fechar}><Reserva img={img} estado={estado} aoMudar={tentar} /></Janela>}
      {tela === 'amigos' && img && <Amigos estado={estado} img={img} mensagem={mensagem} aoBatizar={() => setTela('clube')} aoFechar={() => { setMensagem(''); fechar() }} />}
      {tela === 'renata' && <Janela titulo={falar('Você e [a Renata/o Rafael]', estado.criador)} aoFechar={fechar}><Familia estado={estado} aoMudar={tentar} /></Janela>}
      {tela === 'criador' && (
        <Janela titulo={semPersonagem ? 'Quem é você?' : 'Seu personagem'} {...(!(recemCriada && semPersonagem) && { aoFechar: fechar })}>
          <CriarPersonagem estado={estado} nova={recemCriada && semPersonagem} aoLevar={recemCriada && semPersonagem ? () => setTela('bagagem') : undefined}
            aoSalvar={(r) => { if (tentar(r, 'Personagem salvo')) fechar() }} />
        </Janela>
      )}
      {tela === 'clube' && <Janela titulo="Nome e escudo" aoFechar={fechar}><Clube estado={estado} aoSalvar={(r) => { if (tentar(r, 'Criadouro batizado')) setTela(mensagem ? 'amigos' : null) }} /></Janela>}
      {tela === 'jornal' && <Janela titulo="Jornal da semana" aoFechar={fechar}><Jornal estado={estado} /></Janela>}
      {recemChegada && (
        <Janela titulo="Ave nova no quintal" aoFechar={voltar}>
          <Batizar ave={recemChegada} estado={estado} aoManter={voltar} aoSalvar={(r, nome) => tentar(r, `Agora se chama ${nome}`) && voltar()} />
        </Janela>
      )}
      {tela === 'metas' && <Janela titulo="Metas" aoFechar={fechar}><Metas estado={estado} /></Janela>}
      {vendoAves && (
        <Janela titulo="Suas aves" classe="toda" aoFechar={fechar}>
          <Plantel ave={ficha} estado={estado} aoAbrir={(id) => setTela({ ficha: id })} acoes={(ave) => ({
            aoPlanejar: (t, a) => planejar(ave.id, t, a),
            aoRenomear: (nome) => tentar(renomear(estado, ave.id, nome), `Agora se chama ${nome}`),
            aoDoar: () => tentar(doar(estado, ave.id), `${ave.nome} foi para um novo quintal`) && setTela('aves'),
            aoExaminar: () => tentar(pedirExame(estado, ave.id), 'Exame enviado'),
            aoEscolherCd: (cd) =>
              cd === 'nenhum'
                ? setEstado(mudarAve(estado, ave.id, (x) => ({ ...x, professor: cd })))
                : tentar(comprarCd(estado, ave, cd), `${ave.nome} vai ouvir o CD`),
            aoEscolherDialeto: (d) => setEstado(mudarAve(estado, ave.id, (x) => ({ ...x, escola: d }))),
            aoEscolherMestre: (id) => tentar(escolherMestre(estado, ave.id, id), `Aulas para ${ave.nome} todas as tardes`),
          })} />
        </Janela>
      )}
      {tela === 'viveiro' && (
        <Janela titulo="Viveiro de cruza" classe="toda" aoFechar={fechar}>
          <Viveiro
            estado={estado}
            aoJuntar={(p, m, sem) => tentar(juntarCasal(estado, p, m, sem), 'Casal formado')}
            aoReformar={() => reformar('viveiro')}
          />
        </Janela>
      )}
      {berco && (
        <Janela titulo="Nasceram!" aoFechar={fechar}>
          <Nascimento
            ninhada={berco}
            estado={estado}
            aoBatizar={(nomes) => {
              let e = estado
              for (const [id, nome] of Object.entries(nomes)) {
                if (nome.trim() === e.aves.find((a) => a.id === id)?.nome) continue
                const r = renomear(e, id, nome)
                if (typeof r === 'string') return setAviso(r)
                e = r
              }
              setEstado(e)
              fechar()
            }}
          />
        </Janela>
      )}
      {naRoda && img && (
        <Torneio
          img={img}
          estado={estado}
          ave={naRoda}
          aoVoltar={() => setTela('inscricao')}
          aoFim={(f) => {
            const e = fecharTorneio(mudarAve(estado, naRoda.id, (a) => preparar(a, f.preparo ?? 'nada')), naRoda.id, f)
            const ganhou = e.patrociniosCumpridos > estado.patrociniosCumpridos && e.patrocinio
            setEstado(e)
            setTela(null)
            setFalas([
              voltaDaRoda(e, e.resultados.at(-1)!, f.inscritas.some((x) => x.dono.startsWith('nestor'))),
              ...(ganhou ? [valdir(`Meta batida! ${ganhou.marca} acaba de depositar ${reais(ganhou.bonus)} de bônus.`)] : []),
            ])
          }}
        />
      )}
      {nosCampeoes && img && (
        <Torneio
          evento="campeoes"
          img={img}
          estado={estado}
          ave={nosCampeoes}
          aoVoltar={() => setTela('inscricao')}
          aoFim={(f) => {
            setEstado(fecharCampeoes(estado, nosCampeoes, f.posicao))
            setTela(null)
            setFalas([voltaDosCampeoes(nosCampeoes.nome, f.posicao)])
          }}
        />
      )}
      {naAnilha && img && (
        <Torneio
          evento="anilha"
          img={img}
          estado={estado}
          ave={naAnilha}
          aoVoltar={() => setTela('inscricao')}
          aoFim={(f) => {
            setEstado(fecharAnilha(mudarAve(estado, naAnilha.id, (a) => preparar(a, f.preparo ?? 'nada')), naAnilha, f.posicao))
            setTela(null)
            setFalas([voltaDaAnilha(naAnilha.nome, f.posicao)])
          }}
        />
      )}
      {noClassico && img && (
        <CantoClassico
          img={img}
          estado={estado}
          ave={noClassico}
          aoVoltar={() => setTela('inscricao')}
          aoFim={(e, posicao, nota) => {
            setEstado(e)
            setTela(null)
            setFalas([voltaDoClassico(noClassico.nome, posicao, nota)])
          }}
        />
      )}
      {noSitio && img && (
        <RodaNoSitio
          img={img}
          estado={estado}
          ave={noSitio}
          aoFim={(e, batida, posicao) => {
            setEstado(e)
            setTela(null)
            setFalas([voltaDoSitio(e, batida, posicao)])
          }}
        />
      )}
      <div className="aviso" role="status">{falar(aviso, estado.criador)}</div>
    </div>
  )
}
