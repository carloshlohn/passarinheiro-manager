import { medePorTempo, placarNoMinuto, type Especie } from '@passarinheiro/motor'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ESPECIES, arteDe, marca, nomeDaEspecie, type Ave } from './aves.ts'
import { ehEtapa, numeroDaEtapa, podemIr, reais, type Estado, type FimDeTorneio } from './estado.ts'
import type { Imagens } from './imagens.ts'
import { PREPAROS, acompanhante, conselhoDoFogo, preparar, type Preparo } from './saude.ts'
import { Barra, Janela, Linguetas, Medidor, Sprite } from './pecas.tsx'
import { DIVISOES, EU, ORDEM, PREMIOS_DA_ANILHA, PREMIOS_DOS_CAMPEOES, campeonato, custoDaEtapa, especiesAbertas, minhaPosicao, minhasNaAnilha, minhasNosCampeoes, type Divisao } from './liga.ts'
import { montarTorneio, type Evento, type Prova } from './torneio.ts'

const SEGUNDOS_POR_MINUTO = 6
/** A fonte do jogo não distingue "º" de "o"; por isso as telas usam "°". */
const PALCO = [320, 160] as const
const GAIOLAS = [[12, 62], [114, 54], [216, 62]] as const

/** Bairro, Estadual e Nacional: só a divisão conquistada pela espécie está aberta. */
export function Escada({ divisao }: { divisao: Divisao }) {
  const aqui = ORDEM.indexOf(divisao)
  return (
    <ol className="escada">
      {ORDEM.map((d, i) => (
        <li key={d} className={i === aqui ? 'aqui' : ''} aria-current={i === aqui || undefined}>
          {DIVISOES[d].nome}
          {i > aqui && <small> (fechado)</small>}
        </li>
      ))}
    </ol>
  )
}

export function Inscricao({ estado, aoLevar, aoIrAosCampeoes, aoIrAnilha, classico, aoPular }: {
  estado: Estado; aoLevar: (a: Ave) => void; aoIrAosCampeoes: (a: Ave) => void; aoIrAnilha: (a: Ave) => void; classico?: ReactNode; aoPular: () => void
}) {
  const livres = podemIr(estado)
  const eleitas = minhasNosCampeoes(estado)
  const crias = minhasNaAnilha(estado)
  const temMacho = (x: Especie) => estado.aves.some((a) => a.especie === x && a.sexo === 'macho')
  const comMacho = especiesAbertas(estado).filter(temMacho)
  const semMacho = especiesAbertas(estado).filter((x) => !temMacho(x))
  const candidata = (a: Ave, texto: string, levar: () => void, trava = false) => (
    <li key={a.id}>
      <Sprite nome={`ave-${arteDe(a, estado)}`} largura={72} altura={60} escala={1} />
      <div>
        <h3>{a.nome}</h3>
        <span className="medidores">
          <Medidor nome="Forma" valor={a.estados.forma} cor="azul" />
          <Medidor nome="Energia" valor={a.estados.energia} cor={a.estados.energia < 45 ? 'telha' : 'mata'} />
          <Medidor nome="Fogo" valor={a.estados.fogo} cor="telha" faixa={[50, 85]} />
        </span>
        {texto && <small>{texto}</small>}
      </div>
      <button type="button" className="principal" disabled={trava} onClick={levar}>Levar {a.nome}</button>
    </li>
  )
  const abas: { id: string; nome: string; nota?: string; pronta: boolean; corpo: ReactNode }[] = [
    ...eleitas.map((a) => ({
      id: `campeoes-${a.id}`, nome: 'Campeões', nota: ESPECIES[a.especie], pronta: true,
      corpo: (
        <div className="contrato campeoes">
          <h3>Torneio dos Campeões de {ESPECIES[a.especie]}</h3>
          <p>{a.nome} terminou entre as 30 melhores aves do Nacional de {nomeDaEspecie(a.especie)}. Classificatória e final num dia só, sem inscrição. O campeão leva {reais(PREMIOS_DOS_CAMPEOES[0]!)}.</p>
          <button type="button" className="principal" onClick={() => aoIrAosCampeoes(a)}>Levar {a.nome} aos Campeões</button>
        </div>
      ),
    })),
    ...(crias.length ? [{
      id: 'anilha', nome: 'Anilha de Ouro', pronta: true,
      corpo: (
        <>
          <div className="contrato campeoes">
            <h3>Copa Anilha de Ouro</h3>
            <p>Uma vez por ano, a roda é só de cria da casa: ave nascida no próprio criadouro, com menos de 4 anos. Não vale ponto no campeonato nem cobra inscrição. Uma ave por espécie.</p>
          </div>
          <ul className="candidatas">{crias.map((a) => candidata(a, `${ESPECIES[a.especie]}. O campeão leva ${reais(PREMIOS_DA_ANILHA[estado.divisao[a.especie]][0]!)}.`, () => aoIrAnilha(a)))}</ul>
        </>
      ),
    }] : []),
    ...(classico ? [{ id: 'classico', nome: 'Canto clássico', pronta: true, corpo: classico }] : []),
    ...(ehEtapa(estado.semana) ? comMacho : []).map((especie) => {
      const divisao = estado.divisao[especie]
      const { nome, inscricao, viagem } = DIVISOES[divisao]
      const minhas = livres.filter((a) => a.especie === especie)
      const feita = estado.resultados.find((r) => r.ano === estado.ano && r.semana === estado.semana && r.especie === especie)
      const pontuei = (estado.tabela[especie].criadores[EU] ?? 0) > 0
      return {
        id: especie, nome: ESPECIES[especie], nota: feita ? 'Já cantou' : minhas.length ? nome : 'Sem ave', pronta: !feita && minhas.length > 0,
        corpo: (
          <section className="campeonato">
            <header>
              <h3>{campeonato(especie)}</h3>
              <Escada divisao={divisao} />
              <p>
                Seu {nomeDaEspecie(especie)} é nível {nome}. Etapa {numeroDaEtapa(estado.semana)}. {pontuei && `Você está em ${minhaPosicao(estado, especie)}°. `}
                Inscrição {reais(inscricao)}{viagem > 0 && ` e viagem ${reais(viagem)}`}.
              </p>
            </header>
            {feita ? (
              <p>{feita.ave} já cantou: {feita.posicao ? `${feita.posicao}° lugar, ${feita.pontos} pontos` : 'ficou fora da final'}.</p>
            ) : !minhas.length ? (
              <p>Nenhum {nomeDaEspecie(especie)} seu pode cantar nesta semana.</p>
            ) : (
              <ul className="candidatas">{minhas.map((a) => candidata(a, '', () => aoLevar(a), estado.dinheiro < custoDaEtapa(divisao)))}</ul>
            )}
            <small>Cada espécie sobe de divisão por conta própria.{semMacho.length > 0 && ` Também tem roda de ${semMacho.map(nomeDaEspecie).join(', ')}, mas falta um macho seu.`}</small>
          </section>
        ),
      }
    }),
  ]
  const [aberta, setAberta] = useState(() => (abas.find((x) => x.pronta) ?? abas[0])?.id)
  const atual = abas.find((x) => x.id === aberta) ?? abas[0]
  return (
    <>
      {abas.length > 1 && <Linguetas abas={abas.map((x) => [x.id, x.nome, x.nota] as [string, string, string?])} atual={atual!.id} aoMudar={setAberta} />}
      {atual?.corpo}
      <button type="button" onClick={aoPular}>Seguir sem competir e avançar a semana</button>
    </>
  )
}

function estadoDasAves(prova: Prova, minuto: number) {
  const frias = new Set<string>()
  const fora = new Set<string>()
  for (const e of prova.resultado.eventos) {
    if (e.minuto > minuto) continue
    if (e.tipo === 'esfriou') frias.add(e.aveId)
    if (e.tipo === 'voltou') frias.delete(e.aveId)
    if (e.tipo === 'desclassificada') fora.add(e.aveId)
  }
  return { frias, fora }
}

function Palco({ img, prova, minuto, ave, nomes, arena }: {
  arena: string; img: Imagens; prova: Prova; minuto: number; ave: Pick<Ave, 'id' | 'especie'>; nomes: ReadonlyMap<string, string>
}) {
  const tela = useRef<HTMLCanvasElement>(null)
  const { desempenhos } = prova.resultado
  const { frias, fora } = estadoDasAves(prova, minuto)
  const eu = desempenhos.findIndex((d) => d.aveId === ave.id)
  const total = desempenhos.length
  const meio = eu < 0 ? 0 : eu
  const tres = [meio - 1, meio, meio + 1].map((i) => desempenhos[(i + total) % total]!)
  const cantos = tres.map((d) => (minuto ? (d.porMinuto[minuto - 1] ?? 0) : 0))
  const porTempo = medePorTempo(ave.especie)
  const chave = cantos.join()

  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return
    let t = 0
    const s = (nome: string, x: number, y: number, q = 0, n = 1) => {
      const im = img.get(nome)
      if (im) g.drawImage(im, (q * im.width) / n, 0, im.width / n, im.height, x, y, im.width / n, im.height)
    }
    const c = chave.split(',').map(Number)
    const quadro = () => {
      t++
      g.setTransform(4, 0, 0, 4, 0, 0)
      g.imageSmoothingEnabled = false
      s(arena, 0, 0, t % 6 < 3 ? 0 : 1, 2)
      GAIOLAS.forEach(([x, y], i) => {
        const minha = i === 1 && eu >= 0 ? 1 : 0
        const n = c[i]!
        // quanto mais cantos no minuto, mais vezes o bico abre
        const aberto = n > 0 && t % 10 < Math.min(8, 2 + n / 2) && t % 2 ? 1 : 0
        g.fillStyle = '#653a2b'
        g.fillRect(x + 44, y + 86, 4, 160)
        s(`gaiola-fundo-${minha}`, x, y)
        s(`ave-${ave.especie}`, x + 11, y + 11 - aberto, aberto, 2)
        s(`gaiola-frente-${minha}`, x, y)
        if (aberto) s('icone-nota', x + 78, y + 4 - (t % 5) * 3)
      })
    }
    quadro()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(quadro, 130)
    return () => clearInterval(id)
  }, [img, ave, chave, eu, arena])

  const soma = (i: number) => tres[i]!.porMinuto.slice(0, minuto).reduce((a, b) => a + b, 0)
  return (
    <div className="palco">
      <canvas ref={tela} width={PALCO[0] * 4} height={PALCO[1] * 4} aria-hidden="true" />
      <b className="faixa-da-roda">Roda de {nomeDaEspecie(ave.especie)}</b>
      <b className="relogio">{minuto} de {(prova.previsto ?? prova.minutos)} min</b>
      {tres.map((d, i) => (
        <span key={i} className={i === 1 && eu >= 0 ? 'nome minha' : 'nome'} style={{ left: `${((GAIOLAS[i]![0] + 46) / 320) * 100}%` }}>
          {nomes.get(d.aveId)} <b>{marca(ave.especie, soma(i))}</b>
          <small>{fora.has(d.aveId) ? 'Desclassificada' : frias.has(d.aveId) ? 'Fria' : minuto ? `${cantos[i]}${porTempo ? ' s' : ''} no minuto` : 'Pronta'}</small>
        </span>
      ))}
    </div>
  )
}

/** A roda vista de cima, desenhada pixel a pixel. */
function Roda({ prova, minuto, minha, especie }: { prova: Prova; minuto: number; minha: string; especie: Especie }) {
  const tela = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return
    const { frias, fora } = estadoDasAves(prova, minuto)
    const ds = prova.resultado.desempenhos
    g.clearRect(0, 0, 120, 120)
    g.fillStyle = '#c08747'
    for (let y = -29; y <= 29; y++) {
      const x = Math.floor(Math.sqrt(29.5 ** 2 - y * y))
      g.fillRect(60 - x, 60 + y, x * 2, 1)
    }
    ds.forEach((d, i) => {
      const a = (i / ds.length) * 2 * Math.PI - Math.PI / 2
      const n = (minuto ? (d.porMinuto[minuto - 1] ?? 0) : 0) / (medePorTempo(especie) ? 4 : 1)
      const cor = fora.has(d.aveId) ? '#39435a' : frias.has(d.aveId) ? '#a7b6c4' : d.aveId === minha ? '#ffc93c' : '#74b743'
      g.fillStyle = cor
      for (let r = 33; r <= 34 + n * 1.5 && r < 58; r++) {
        const e = d.aveId === minha ? 4 : 3
        g.fillRect(Math.round(60 + Math.cos(a) * r - e / 2), Math.round(60 + Math.sin(a) * r - e / 2), e, e)
      }
    })
  }, [prova, minuto, minha, especie])
  return <canvas className="px roda" ref={tela} width={120} height={120} role="img" aria-label="Roda vista de cima" />
}

export function Assistir({ img, prova, ave, nomes, arena, aoAcabar, fim = 'Ver a apuração', voz = 'locutor' }: {
  fim?: string; voz?: 'locutor' | 'portao'; arena: string; img: Imagens; prova: Prova; ave: Pick<Ave, 'id' | 'especie'>; nomes: ReadonlyMap<string, string>; aoAcabar: () => void
}) {
  const [minuto, setMinuto] = useState(0)
  const [vel, setVel] = useState(2)
  const acabou = minuto >= prova.minutos
  useEffect(() => {
    if (acabou || !vel) return
    const id = setTimeout(() => setMinuto(minuto + 1), (SEGUNDOS_POR_MINUTO * 1000) / vel)
    return () => clearTimeout(id)
  }, [minuto, vel, acabou])
  const placar = placarNoMinuto(prova.resultado, minuto)
  const falas = prova.falas.filter((f) => f.minuto <= minuto).slice(-2)
  return (
    <>
      <Palco arena={arena} img={img} prova={prova} minuto={minuto} ave={ave} nomes={nomes} />
      <div className="transmissao">
        <div className="locucao">
          <div className="cara"><Sprite nome={`rosto-${voz}`} largura={72} altura={72} quadro={minuto % 2 ? 1 : 0} escala={1.5} /></div>
          <div aria-live="polite">
            {falas.length ? falas.map((f, i) => <p key={i}>{f.texto}</p>) : <p>Aves nas estacas! Silêncio na assistência, que vai começar a {prova.titulo.toLowerCase()}.</p>}
          </div>
          <div className="controles">
            {acabou ? (
              <button type="button" className="principal" onClick={aoAcabar}>{fim}</button>
            ) : (
              <>
                {([[0, 'Pausa'], [1, '1x'], [2, '2x'], [4, '4x']] as const).map(([v, n]) => (
                  <button key={v} type="button" aria-pressed={vel === v} onClick={() => setVel(v)}>{n}</button>
                ))}
                <button type="button" onClick={() => setMinuto(prova.minutos)}>Pular</button>
              </>
            )}
          </div>
        </div>
        <Roda prova={prova} minuto={minuto} minha={ave.id} especie={ave.especie} />
        <ol className="placar">
          {placar.filter((l, i) => i < 5 || l.aveId === ave.id).map((l) => (
            <li key={l.aveId} className={l.aveId === ave.id ? 'minha' : ''}>
              <span>{l.posicao}° {nomes.get(l.aveId)}</span><b>{marca(ave.especie, l.cantos)}</b>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}

function PreparoDaAve({ ave, estado, escolha, aoEscolher, aoIr }: {
  ave: Ave; estado: Estado; escolha: Preparo; aoEscolher: (p: Preparo) => void; aoIr: () => void
}) {
  const femea = acompanhante(ave, estado)
  const pronta = preparar(ave, escolha)
  return (
    <div className="ficha">
      <div className="lado">
        <div className="retrato-ave"><Sprite nome={`ave-${arteDe(ave, estado)}`} largura={72} altura={60} escala={3} /></div>
        <h3>{ave.nome}</h3>
        <div className="barras">
          <Barra nome="Forma" valor={pronta.estados.forma} cor="azul" />
          <Barra nome="Energia" valor={pronta.estados.energia} cor={pronta.estados.energia < 45 ? 'telha' : 'mata'} />
          <Barra nome="Fogo" valor={pronta.estados.fogo} cor="telha" faixa={[50, 85]} />
        </div>
        <small>{conselhoDoFogo(pronta.estados.fogo)}</small>
      </div>
      <div className="lado">
        <h3>Chegamos cedo. Como preparar?</h3>
        <div className="preparos">
          {(Object.keys(PREPAROS) as Preparo[]).map((p) => {
            const falta = p === 'femea' && !femea
            return (
              <button key={p} type="button" aria-pressed={escolha === p} disabled={falta} onClick={() => aoEscolher(p)}>
                {p === 'femea' && femea ? `Levar ${femea.nome}` : PREPAROS[p].nome}
                <small>{falta ? 'Pede uma fêmea da mesma espécie, livre e saudável.' : PREPAROS[p].faz}</small>
              </button>
            )
          })}
        </div>
        <button type="button" className="principal" onClick={aoIr}>Colocar na estaca</button>
      </div>
    </div>
  )
}

export function Torneio({ img, estado, ave, evento = 'etapa', aoVoltar, aoFim }: {
  aoVoltar: () => void;  evento?: Evento; img: Imagens; estado: Estado; ave: Ave; aoFim: (f: FimDeTorneio) => void
}) {
  const [inicio] = useState({ estado, ave })
  const [preparo, setPreparo] = useState<Preparo>('nada')
  const t = useMemo(
    () => montarTorneio(preparar(inicio.ave, preparo), inicio.estado, evento),
    [inicio, evento, preparo],
  )
  const [fase, setFase] = useState<'preparo' | 'classificatoria' | 'intervalo' | 'final' | 'poupar' | 'resultado'>('preparo')
  const poupou = useRef(false)
  const final = useMemo(() => t.correrFinal(fase === 'poupar'), [t, fase])
  const { nome: torneio, premios: daEtapa } = DIVISOES[inicio.estado.divisao[ave.especie]]
  const campeoes = evento === 'campeoes'
  const premios = campeoes ? PREMIOS_DOS_CAMPEOES : evento === 'anilha' ? PREMIOS_DA_ANILHA[inicio.estado.divisao[ave.especie]] : daEtapa
  const titulo = campeoes ? `Campeões de ${ESPECIES[ave.especie]}` : evento === 'anilha' ? `Copa Anilha de Ouro de ${ESPECIES[ave.especie]}` : `${campeonato(ave.especie)}, ${torneio}, etapa ${numeroDaEtapa(inicio.estado.semana)}`
  const lugar = t.lugarNaClassificatoria

  if (fase === 'preparo') {
    return (
      <Janela titulo={titulo} aoFechar={aoVoltar}>
        <PreparoDaAve ave={ave} estado={inicio.estado} escolha={preparo} aoEscolher={setPreparo} aoIr={() => setFase('classificatoria')} />
      </Janela>
    )
  }
  if (fase === 'classificatoria' || fase === 'final') {
    const prova = fase === 'final' ? final.prova : t.classificatoria
    return (
      <Janela titulo={`${titulo}: ${prova.titulo.toLowerCase()}`} larga>
        <Assistir key={fase} arena={campeoes ? 'ginasio-campeoes' : `ginasio-${inicio.estado.divisao[ave.especie]}`} img={img} prova={prova} ave={ave} nomes={t.nomes} aoAcabar={() => setFase(fase === 'final' ? 'resultado' : 'intervalo')} />
      </Janela>
    )
  }
  if (fase === 'intervalo') {
    return (
      <Janela titulo="Intervalo">
        <div className="obra">
          <Sprite nome="rosto-avo" largura={72} altura={72} escala={2} />
          <div>
            <p>
              {lugar
                ? `${ave.nome} passou em ${lugar}°! ${t.vagas} vão para a final. São mais quinze minutos na estaca, com outro sorteio. Segue ou poupa?`
                : `${ave.nome} não passou. Acontece com todo mundo. Quer ver a final mesmo assim?`}
            </p>
            <div className="fichas">
              <button type="button" className="principal" onClick={() => setFase('final')}>{lugar ? 'Vai para a final' : 'Assistir à final'}</button>
              <button type="button" onClick={() => { poupou.current = !!lugar; setFase(lugar ? 'poupar' : 'resultado') }}>
                {lugar ? 'Poupar e voltar para casa' : 'Voltar para casa'}
              </button>
            </div>
          </div>
        </div>
      </Janela>
    )
  }
  const minha = final.linhas.find((l) => l.aveId === ave.id)!
  const d = (p: Prova) => p.resultado.desempenhos.find((x) => x.aveId === ave.id)
  const premio = minha.posicao ? (premios[minha.posicao - 1] ?? 0) : 0
  return (
    <Janela titulo="Apuração">
      <p>
        {minha.posicao === 1 ? campeoes ? `${ave.nome} é CAMPEÃO DOS CAMPEÕES!` : evento === 'anilha' ? `${ave.nome} é a Anilha de Ouro do ano!` : `${ave.nome} é campeão da etapa!` : minha.posicao ? `${ave.nome} terminou em ${minha.posicao}°.` : poupou.current ? `${ave.nome} foi poupado e volta descansado.` : `${ave.nome} não pontuou nesta etapa.`}{' '}
        {premio ? `Prêmio de ${reais(premio)}.` : 'Sem prêmio desta vez.'}
      </p>
      <table>
        <thead><tr><th>Ave e criadouro</th><th>{medePorTempo(ave.especie) ? 'Tempo' : 'Cantos'}</th><th>Pontos</th></tr></thead>
        <tbody>
          {final.linhas.filter((l, i) => (l.posicao && i < 8) || l.aveId === ave.id).map((l) => (
            <tr key={l.aveId} className={l.aveId === ave.id ? 'minha' : ''}>
              <td>{l.posicao ? `${l.posicao}° ` : ''}<b>{t.nomes.get(l.aveId)}</b><small>{t.criadouros.get(l.aveId)}</small></td>
              <td>{l.cantosFinal === null ? '-' : marca(ave.especie, l.cantosFinal)}</td><td>{l.pontos}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button
        type="button"
        className="principal"
        onClick={() => {
          const naFinal = d(final.prova)
          aoFim({
            posicao: minha.posicao, pontos: minha.pontos, cantos: minha.cantosFinal ?? minha.cantosClassificatoria,
            minutosFrios: Math.max(naFinal?.minutosFrios ?? 0, d(t.classificatoria)?.minutosFrios ?? 0), foiFinal: !!naFinal,
            linhas: final.linhas, inscritas: t.inscritas, preparo,
          })
        }}
      >
        Voltar para o quintal
      </button>
    </Janela>
  )
}
