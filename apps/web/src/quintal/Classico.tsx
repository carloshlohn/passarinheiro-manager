import { useEffect, useMemo, useRef, useState } from 'react'
import { arteDe, type Ave, type Dialeto } from './aves.ts'
import {
  CIRCUITO, DIALETOS, DURACAO, FALTAS, QUESITOS, SOBEM, TODOS_OS_DIALETOS, apresentar, dialetoDe, fecharApresentacao, jaApresentou, meusClassicos,
  podemApresentar, pureza, rankingClassico, sementeDaApresentacao, type Boletim, type Escolhas, type Falta, type Quesito,
} from './classico.ts'
import { reais, type Estado } from './estado.ts'
import type { Imagens } from './imagens.ts'
import { DIVISOES, EU } from './liga.ts'
import { Barra, Janela, Sprite } from './pecas.tsx'
import { PREPAROS, acompanhante, conselhoDoFogo, preparar, type Preparo } from './saude.ts'
import { Escada } from './Torneio.tsx'

const nota = (n: number) => n.toFixed(2).replace('.', ',')
/** Quanto dura cada canto na tela, em segundos da prova. */
const CANTO = 2.5
/** As notas do Praia Grande Clássico, como descritas no regulamento. */
const ENTRADA = 'Ti Tu Í, Té Té, Quim Quim Tói, Té Té, Tuá'
const REPETICAO = 'Quim Quim, Té Té, Uil Uil, Té Té, Quim Quim Tói, Té Té, Tuá'

/** Cartões da semana de canto clássico, dentro do dia de torneio. */
export function InscricaoClassica({ estado, aoIr }: { estado: Estado; aoIr: (a: Ave) => void }) {
  const livres = podemApresentar(estado)
  const dialetos = TODOS_OS_DIALETOS.filter((d) => livres.some((a) => dialetoDe(a) === d) || jaApresentou(estado, d))
  return (
    <>
      <p>No canto clássico, cada curió se apresenta sozinho por 5 minutos, e os juízes dão nota. Cada dialeto tem o seu circuito e a sua divisão.</p>
      {dialetos.map((d) => {
        const divisao = estado.classico[d]
        const feita = meusClassicos(estado, d).find((r) => r.semana === estado.semana)
        const { inscricao, premios } = CIRCUITO[divisao]
        return (
          <section key={d} className="campeonato">
            <header>
              <h3>Canto clássico, {DIALETOS[d].nome}</h3>
              <Escada divisao={divisao} />
              <p>Canto do {DIALETOS[d].terra}. Inscrição {reais(inscricao)}. O melhor canto leva {reais(premios[0]!)}.</p>
            </header>
            {feita ? (
              <p>{feita.ave} já se apresentou: nota {nota(feita.nota)}, {feita.posicao}° lugar.</p>
            ) : (
              <div className="vitrine">
                {livres.filter((a) => dialetoDe(a) === d).map((a) => (
                  <article key={a.id}>
                    <div className="retrato-ave"><Sprite nome={`ave-${arteDe(a, estado)}`} largura={72} altura={60} escala={2} /></div>
                    <h3>{a.nome}</h3>
                    <p>Canto {Math.round(a.canto)}, pureza {pureza(a)}, energia {Math.round(a.estados.energia)}</p>
                    <button type="button" className="principal" disabled={estado.dinheiro < inscricao} onClick={() => aoIr(a)}>Apresentar {a.nome}</button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )
      })}
    </>
  )
}

function Palco({ img, ave, cantando }: { img: Imagens; ave: Ave; cantando: boolean }) {
  const tela = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return
    let t = 0
    const s = (nome: string, x: number, y: number, q = 0, n = 1) => {
      const im = img.get(nome)
      if (im) g.drawImage(im, (q * im.width) / n, 0, im.width / n, im.height, x, y, im.width / n, im.height)
    }
    const quadro = () => {
      t++
      const aberto = cantando && t % 4 < 2 ? 1 : 0
      g.setTransform(4, 0, 0, 4, 0, 0)
      g.imageSmoothingEnabled = false
      s('ginasio-classico', 0, 0, t % 14 < 7 ? 0 : 1, 2)
      g.fillStyle = '#653a2b'
      g.fillRect(94, 118, 4, 42)
      s('gaiola-fundo-1', 50, 34)
      s(`ave-${ave.especie}`, 61, 45 - aberto, aberto, 2)
      s('gaiola-frente-1', 50, 34)
      if (cantando) for (let i = 0; i < 3; i++) s('icone-nota', 146 + ((t * 2 + i * 22) % 66), 50 - ((t + i * 7) % 12))
    }
    quadro()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(quadro, 130)
    return () => clearInterval(id)
  }, [img, ave, cantando])
  return <canvas ref={tela} width={1280} height={640} aria-hidden="true" />
}

const contar = (faltas: Falta[]) => (Object.keys(FALTAS) as Falta[]).map((f) => [f, faltas.filter((x) => x === f).length] as const).filter(([, n]) => n)

function Prova({ img, ave, dialeto, boletim, aoAcabar }: { img: Imagens; ave: Ave; dialeto: Dialeto; boletim: Boletim; aoAcabar: () => void }) {
  const [t, setT] = useState(0)
  const [vel, setVel] = useState(2)
  const fim = DURACAO
  const acabou = t >= fim
  useEffect(() => {
    if (acabou || !vel) return
    const id = setTimeout(() => setT(t + 1), 140 / vel)
    return () => clearTimeout(id)
  }, [t, vel, acabou])
  const comecou = boletim.cantadas.filter((c) => c.segundo <= t)
  const atual = comecou.at(-1)
  const cantos = atual ? Math.min(atual.cantos, Math.floor((t - atual.segundo) / CANTO) + 1) : 0
  const cantando = !!atual && !acabou && t < atual.segundo + atual.cantos * CANTO
  const ouvidas = comecou.filter((c) => t >= c.segundo + c.cantos * CANTO || acabou)
  const faltas = ouvidas.flatMap((c) => c.faltas)
  const ultima = ouvidas.at(-1)
  return (
    <Janela titulo={`Canto clássico, ${DIALETOS[dialeto].nome}`} larga>
      <div className="palco">
        <Palco img={img} ave={ave} cantando={cantando} />
        <b className="faixa-da-roda">{ave.nome}</b>
        <b className="relogio">{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')} de 5:00</b>
      </div>
      <div className="transmissao classica">
        <div className="locucao">
          <div className="cara"><Sprite nome="rosto-locutor" largura={72} altura={72} quadro={t % 6 < 3 ? 1 : 0} escala={1.5} /></div>
          <div aria-live="polite">
            <p>
              {acabou ? 'Tempo! Os juízes fecham as planilhas.'
                : cantando ? dialeto === 'praia' ? (cantos === 1 ? `Entrada: ${ENTRADA}.` : `Repetição: ${REPETICAO}.`) : cantos === 1 ? `Abriu o ${DIALETOS[dialeto].nome}! Escuta a entrada.` : `Repete a frase, ${cantos} cantos seguidos.`
                  : !ultima ? 'Silêncio no gramado. Só uma ave na estaca.'
                    : ultima.faltas.length ? `Um juiz anotou: ${contar(ultima.faltas).map(([f]) => FALTAS[f].nome.toLowerCase()).join(', ')}.`
                      : ultima.cantos >= 5 ? 'Cantada limpa e comprida. A mesa nem piscou.' : 'Cantada limpa. Agora é esperar a próxima.'}
            </p>
          </div>
          <div className="controles">
            {acabou ? <button type="button" className="principal" onClick={aoAcabar}>Ver as notas</button> : (
              <>
                {([[0, 'Pausa'], [1, '1x'], [2, '2x'], [4, '4x']] as const).map(([v, n]) => <button key={v} type="button" aria-pressed={vel === v} onClick={() => setVel(v)}>{n}</button>)}
                <button type="button" onClick={() => setT(fim)}>Pular</button>
              </>
            )}
          </div>
        </div>
        <ol className="cantadas">
          {comecou.map((c) => {
            const vistos = c === atual && !acabou ? cantos : c.cantos
            return (
              <li key={c.segundo}>
                <span>{vistos === 1 ? '1 canto' : `${vistos} cantos`}</span>
                <span className="cantos">{Array.from({ length: vistos }, (_, i) => <i key={i} className={i ? '' : 'entrada'} />)}</span>
              </li>
            )
          })}
        </ol>
        <p>Descontos até agora: {nota(faltas.reduce((s, f) => s + FALTAS[f].vale, 0))}</p>
      </div>
    </Janela>
  )
}

export function CantoClassico({ img, estado, ave, aoVoltar, aoFim }: {
  img: Imagens; estado: Estado; ave: Ave; aoVoltar: () => void; aoFim: (e: Estado, posicao: number, nota: number) => void
}) {
  const [inicio] = useState({ estado, ave })
  const [fase, setFase] = useState<'preparo' | 'prova' | 'notas'>('preparo')
  const [preparo, setPreparo] = useState<Preparo>('nada')
  const [escolhas, setEscolhas] = useState<Escolhas>({ pendurar: 'esperar', expositor: 'escondido' })
  const pronta = preparar(inicio.ave, preparo)
  const dialeto = dialetoDe(inicio.ave)
  const femea = acompanhante(inicio.ave, inicio.estado)
  const boletim = useMemo(() => {
    const p = preparar(inicio.ave, preparo)
    return apresentar({ atributos: p.atributos!, estados: p.estados, canto: p.canto, pureza: pureza(p) }, sementeDaApresentacao(inicio.estado, p), escolhas)
  }, [inicio, preparo, escolhas])
  const fim = useMemo(() => {
    const p = preparar(inicio.ave, preparo)
    return fecharApresentacao({ ...inicio.estado, aves: inicio.estado.aves.map((a) => (a.id === p.id ? p : a)) }, p, boletim)
  }, [inicio, preparo, boletim])

  if (fase === 'prova') return <Prova img={img} ave={ave} dialeto={dialeto} boletim={boletim} aoAcabar={() => setFase('notas')} />
  if (fase === 'notas' && typeof fim !== 'string') {
    const eu = fim.linhas.find((l) => l.id === EU)!
    const faltas = contar(boletim.cantadas.flatMap((c) => c.faltas))
    return (
      <Janela titulo="Planilha dos juízes">
        <div className="ficha">
          <div className="lado">
            <p className="nota-final"><b>{nota(boletim.final)}</b><span>{ave.nome} ficou em {eu.posicao}°. {fim.premio ? `Prêmio de ${reais(fim.premio)}.` : 'Sem prêmio desta vez.'}</span></p>
            <div className="barras">
              {(Object.keys(QUESITOS) as Quesito[]).map((q) => (
                <div key={q} className="barra quesito"><span>{QUESITOS[q]}</span><i><u className="azul" style={{ width: `${boletim.notas[q] * 10}%` }} /></i><b>{nota(boletim.notas[q])}</b></div>
              ))}
            </div>
            <table>
              <tbody>
                {faltas.map(([f, n]) => <tr key={f}><td>{n > 1 && `${n}x `}{FALTAS[f].nome}</td><td>- {nota(n * FALTAS[f].vale)}</td></tr>)}
                {!faltas.length && <tr><td>Nenhum desconto</td><td>0,00</td></tr>}
              </tbody>
            </table>
            <small>{boletim.repetidor ? 'Cumpriu a repetição: duas cantadas de 5 cantos, ou uma de 15.' : 'Não cumpriu a repetição, e por isso fica atrás de quem cumpriu. Fôlego e energia ajudam.'}</small>
          </div>
          <div className="lado">
            <h3>Classificação</h3>
            <table>
              <tbody>
                {fim.linhas.filter((l) => l.posicao <= 7 || l.id === EU).map((l) => (
                  <tr key={l.id} className={l.id === EU ? 'minha' : ''}><td>{l.posicao}° {l.ave}<small>{l.criador}</small></td><td>{nota(l.nota)}{!l.repetidor && <small>sem repetição</small>}</td></tr>
                ))}
              </tbody>
            </table>
            <button type="button" className="principal" onClick={() => aoFim(fim.estado, eu.posicao, boletim.final)}>Voltar para o quintal</button>
          </div>
        </div>
      </Janela>
    )
  }
  const opcao = <K extends keyof Escolhas>(campo: K, valor: Escolhas[K], titulo: string, texto: string) => (
    <button type="button" aria-pressed={escolhas[campo] === valor} onClick={() => setEscolhas({ ...escolhas, [campo]: valor })}>{titulo}<small>{texto}</small></button>
  )
  return (
    <Janela titulo={`Canto clássico, ${DIALETOS[dialeto].nome}`} aoFechar={aoVoltar}>
      <div className="ficha">
        <div className="lado">
          <div className="retrato-ave"><Sprite nome={`ave-${arteDe(ave, estado)}`} largura={72} altura={60} escala={3} /></div>
          <h3>{ave.nome}</h3>
          <div className="barras">
            <Barra nome="Canto" valor={ave.canto} cor="manga" />
            <Barra nome="Pureza" valor={pureza(ave)} cor="manga" />
            <Barra nome="Forma" valor={pronta.estados.forma} cor="azul" />
            <Barra nome="Energia" valor={pronta.estados.energia} cor={pronta.estados.energia < 45 ? 'telha' : 'mata'} />
            <Barra nome="Fogo" valor={pronta.estados.fogo} cor="telha" faixa={[50, 85]} />
          </div>
          <small>{conselhoDoFogo(pronta.estados.fogo)}</small>
        </div>
        <div className="lado">
          <fieldset>
            <legend>Antes da chamada</legend>
            <div className="fichas">
              {(Object.keys(PREPAROS) as Preparo[]).map((p) => (
                <button key={p} type="button" title={PREPAROS[p].faz} aria-pressed={preparo === p} disabled={p === 'femea' && !femea} onClick={() => setPreparo(p)}>
                  {p === 'femea' && femea ? `Levar ${femea.nome}` : PREPAROS[p].nome}
                </button>
              ))}
            </div>
            <small>{PREPAROS[preparo].faz}</small>
          </fieldset>
          <fieldset>
            <legend>Ao pendurar a gaiola</legend>
            <div className="preparos">
              {opcao('pendurar', 'esperar', 'Esperar o curió calar', 'Não perde nota, mas o fogo cai 8.')}
              {opcao('pendurar', 'logo', 'Pendurar logo', 'Mantém o fogo, mas costuma perder notas da primeira cantada.')}
            </div>
          </fieldset>
          <fieldset>
            <legend>Durante a prova</legend>
            <div className="preparos">
              {opcao('expositor', 'escondido', 'Sair da vista', 'O curió canta por conta dele.')}
              {opcao('expositor', 'visivel', 'Ficar onde ele me vê', `Ajuda ave de temperamento 60 ou mais e atrapalha as outras. O dele é ${Math.round(ave.atributos?.temperamento ?? 0)}.`)}
            </div>
          </fieldset>
          <button type="button" className="principal" onClick={() => setFase('prova')}>Pendurar na estaca</button>
        </div>
      </div>
    </Janela>
  )
}

export function RankingClassico({ estado }: { estado: Estado }) {
  const meus = TODOS_OS_DIALETOS.filter((d) => meusClassicos(estado, d).length)
  const [d, setD] = useState<Dialeto>(meus[0] ?? TODOS_OS_DIALETOS.find((x) => estado.aves.some((a) => a.especie === 'curio' && dialetoDe(a) === x)) ?? 'praia')
  const linhas = rankingClassico(estado, d)
  const comecou = linhas.some((l) => l.pontos)
  const ultima = estado.classicos.filter((r) => r.dialeto === d).slice(-5).reverse()
  return (
    <>
      <div className="fichas abas">
        {TODOS_OS_DIALETOS.map((x) => <button key={x} type="button" aria-pressed={x === d} onClick={() => setD(x)}>{DIALETOS[x].nome}<small>{DIVISOES[estado.classico[x]].nome}</small></button>)}
      </div>
      <p>Canto do {DIALETOS[d].terra}. São 5 etapas entre setembro e janeiro. Os {SOBEM} primeiros sobem, e os {SOBEM} últimos descem.</p>
      <div className="ficha">
        <div className="lado">
          <h3>Circuito</h3>
          <table className="tabela">
            <tbody>
              {linhas.map((l) => (
                <tr key={l.id} className={l.id === EU ? 'minha' : ''}><td>{comecou && `${l.posicao}° `}{l.ave}<small>{l.criador}</small></td><td>{l.pontos}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="lado">
          <h3>Suas últimas notas</h3>
          {ultima.length ? (
            <table><tbody>{ultima.map((r) => <tr key={`${r.ano}-${r.semana}`}><td>{r.ave}<small>{DIVISOES[r.divisao].nome}, ano {r.ano}</small></td><td>{nota(r.nota)}<small>{r.posicao}°</small></td></tr>)}</tbody></table>
          ) : <p>Nenhum curió seu se apresentou neste dialeto ainda.</p>}
        </div>
      </div>
    </>
  )
}
