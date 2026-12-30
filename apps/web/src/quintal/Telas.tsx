import { BALANCEAMENTO, type Atividade } from '@passarinheiro/motor'
import { useState } from 'react'
import {
  CAMPOS, DESMAME, ESPECIES, arteDe, deMolho, ehAdulta, emMuda, emQuarentena, faixa, idade, noNinho, textoDaIdade, textoDoSexo,
  type Ave, type Campo, type Dialeto,
} from './aves.ts'
import { falar } from './criador.ts'
import { ensina, mestres } from './cruza.ts'
import {
  CUSTO_EXAME, CUSTO_OBRA, PRECO_DO_CD, contasDaSemana, daTemporada, numeroDaEtapa, previsao, reais,
  type Estado, type Reforma,
} from './estado.ts'
import { comVirgula, ganhosDaSemana, geral, visiveis } from './evolucao.ts'
import { DIALETOS, TODOS_OS_DIALETOS, dialetoDe, pureza, vozesDeFora } from './classico.ts'
import { DIVISOES, campeonato } from './liga.ts'
import { licenciado } from './negocio.ts'
import { podeCopa } from './sitio.ts'
import { Barra, Icone, Linguetas, Medidor, Sprite } from './pecas.tsx'

export const ATIVIDADES: Record<Atividade, [nome: string, efeito: string]> = {
  voadeira: ['Voadeira', 'Sobe o fôlego, a forma e um pouco da regularidade.'],
  passeio: ['Passeio', 'Sobe o temperamento e um pouco da regularidade. Acalma.'],
  parelha: ['Parelha', 'Disputa de canto com outro macho: sobe a fibra e um pouco do ritmo. Cansa muito.'],
  escuta: ['Escuta', 'Gravação de campeão: sobe o ritmo e um pouco da regularidade.'],
  enfemear: ['Enfemear', 'Perto da fêmea, o fogo sobe rápido. Não treina atributo.'],
  professor: ['Professor', 'Ensina o próprio canto aos filhotes que são alunos dele.'],
  descanso: ['Descanso', 'Recupera energia e baixa o fogo.'],
}
/** O que um turno muda nos estados da ave: "Forma +4, energia -6 por turno." */
export function efeito(a: Atividade): string {
  const t = BALANCEAMENTO.treino.atividades[a]
  const partes = (['forma', 'energia', 'fogo'] as const).filter((x) => t[x]).map((x) => `${x} ${t[x] > 0 ? '+' : ''}${t[x]}`)
  const texto = partes.join(', ')
  return `${texto[0]!.toUpperCase()}${texto.slice(1)} por turno.`
}
/** O atributo principal de cada treino. */
export const FOCO: Partial<Record<Atividade, Campo>> = { voadeira: 'folego', passeio: 'temperamento', parelha: 'fibra', escuta: 'ritmo' }
const PARA_QUE_SERVE: Record<Campo | 'forma' | 'energia' | 'fogo' | 'canto', string> = {
  fibra: 'Coragem na roda. Aguenta vizinho forte sem se calar e, se esfriar, volta a cantar mais rápido. Treina na parelha.',
  ritmo: 'Quanto ele canta por minuto. É o que mais pesa na contagem. Treina na escuta.',
  folego: 'Segura o canto até o fim da prova. Sem fôlego, ele canta menos a cada minuto. Treina na voadeira.',
  regularidade: 'Canto parelho. Ave irregular tem minuto muito forte e minuto muito fraco. Sobe aos poucos na voadeira, no passeio e na escuta.',
  temperamento: 'Calma. Ave mansa esfria menos e pia menos; com 5 piados, está fora da prova. Treina no passeio.',
  forma: 'Preparo do momento. Com a forma baixa, ele perde até 30% dos cantos.',
  energia: 'Descanso acumulado. Sem energia, ele perde até 40% dos cantos.',
  fogo: 'Vontade de cantar. O ponto bom é entre 50 e 85: fora disso, ele esfria mais.',
  canto: 'Qualidade do canto que aprendeu quando filhote. Canto falho nem sempre conta para o marcador.',
}
export const ATRIBUTOS: Record<Campo, string> = {
  fibra: 'Fibra', ritmo: 'Ritmo', folego: 'Fôlego', regularidade: 'Regularidade', temperamento: 'Temperamento',
}
/** "+0,9 Fôlego, +0,3 Regularidade" */
const listar = (g: [Campo, number][]) => g.map(([c, v]) => `+${comVirgula(v)} ${ATRIBUTOS[c]}`).join(', ')
export const descreve = (a: Ave, e: Estado) => `${ESPECIES[a.especie]}, ${textoDoSexo(a)}, ${textoDaIdade(a, e)}`

/** O que a ave está fazendo nesta semana. */
export function situacao(a: Ave, e: Estado): string {
  if (!ehAdulta(a, e)) return `Filhote, ${textoDaIdade(a, e)}`
  if (a.doenca) return a.doenca.alta ? 'Em tratamento' : 'Doente!'
  if (emQuarentena(a, e)) return 'Em quarentena'
  if (emMuda(a, e)) return 'Trocando as penas'
  if (noNinho(a, e)) return 'Cuidando do ninho'
  if (a.sexo === 'femea') return 'Livre para o viveiro'
  return [...new Set(a.plano.map((p) => ATIVIDADES[p][0]))].join(' e ')
}

export const Retrato = ({ ave, estado, escala = 3 }: { ave: Ave; estado: Estado; escala?: number }) => (
  <div className="retrato-ave">
    <Sprite nome={`ave-${arteDe(ave, estado)}`} largura={72} altura={60} escala={escala} />
  </div>
)

/** Quanto a ave cresceu desde que começou a treinar aqui. */
function Evoluiu({ ave }: { ave: Ave }) {
  if (!ave.atributos) return null
  const hoje = geral(ave.atributos)
  const { evolucao: ev } = ave
  if (!ev) return <p className="evoluiu"><b>Geral {comVirgula(hoje)}</b><small>Avance uma semana de treino para ver quanto ele evolui.</small></p>
  const total = hoje - geral(ev.inicio)
  const base = Math.min(...ev.serie) - 1
  const altura = Math.max(4, Math.max(...ev.serie) - base)
  return (
    <div className="evoluiu">
      <p>
        <b>Geral {comVirgula(hoje)}</b> <em>{total >= 0.05 && `+${comVirgula(total)} desde que começou a treinar aqui`}</em>
        <small>{ganhosDaSemana(ave).length ? `Na última semana: ${listar(ganhosDaSemana(ave))}.` : 'Na última semana ele não treinou nenhum atributo.'}</small>
      </p>
      {ev.serie.length > 2 && (
        <div className="grafico" role="img" aria-label={`Geral das últimas ${ev.serie.length} semanas: de ${comVirgula(ev.serie[0]!)} a ${comVirgula(ev.serie.at(-1)!)}`}>
          {ev.serie.map((v, i) => <i key={i} style={{ height: `${((v - base) / altura) * 100}%` }} />)}
        </div>
      )}
    </div>
  )
}

/** O que o plano escolhido deve render, antes de avançar a semana. */
function Previsao({ ave, estado }: { ave: Ave; estado: Estado }) {
  const g = previsao(ave, estado)
  const ganhos = visiveis(g)
  const parados = CAMPOS.filter((c) => ave.plano.some((t) => FOCO[t] === c) && g[c] < 0.2)
  return (
    <p className="previsao">
      <b>Esta semana deve render</b> {ganhos.length ? <em>{listar(ganhos)}</em> : 'nenhum atributo.'}
      {parados.length > 0 && <small>Ele já está perto do limite em {parados.map((c) => ATRIBUTOS[c].toLowerCase()).join(' e ')}. Treinar outra coisa rende mais.</small>}
    </p>
  )
}

interface No {
  nome: string
  id?: string
}
/** Pais, avós e bisavós, até onde a família é conhecida. */
function Arvore({ ave, estado }: { ave: Ave; estado: Estado }) {
  const todas = [...estado.aves, ...estado.arquivo]
  const paisDe = (n: No | null): (No | null)[] => {
    const a = n?.id ? todas.find((x) => x.id === n.id) : undefined
    return a ? [{ nome: a.pai, id: a.paiId }, { nome: a.mae, id: a.maeId }] : [null, null]
  }
  const niveis: (No | null)[][] = [paisDe({ nome: ave.nome, id: ave.id })]
  while (niveis.length < 3) {
    const proximo = niveis.at(-1)!.flatMap(paisDe)
    if (!proximo.some(Boolean)) break
    niveis.push(proximo)
  }
  const linhas = 2 ** niveis.length
  return (
    <div className="arvore" style={{ gridTemplateColumns: `repeat(${niveis.length}, minmax(0, 1fr))` }}>
      {niveis.flatMap((nivel, i) =>
        nivel.map((n, j) => {
          const vao = linhas / nivel.length
          return (
            <span key={`${i}-${j}`} className={j % 2 ? 'mae' : 'pai'} style={{ gridColumn: i + 1, gridRow: `${j * vao + 1} / span ${vao}` }}>
              {i === 0 && <small>{j ? 'Mãe' : 'Pai'}</small>}
              {n?.nome ?? '?'}
            </span>
          )
        }),
      )}
    </div>
  )
}

export interface AcoesDaFicha {
  aoPlanejar: (turno: 0 | 1, a: Atividade) => void
  aoRenomear: (nome: string) => void
  aoDoar: () => void
  aoExaminar: () => void
  aoEscolherCd: (cd: 'nenhum' | 'cd' | 'campeao') => void
  aoEscolherMestre: (id: string) => void
  aoEscolherDialeto: (d: Dialeto) => void
}

function Escola({ ave, estado, acoes }: { ave: Ave; estado: Estado; acoes: AcoesDaFicha }) {
  const semanas = idade(ave, estado)
  const falta = 32 - semanas
  const opcoes: [chave: string, nome: string, escolher: () => void][] = [
    ['nenhum', 'Ninguém', () => acoes.aoEscolherCd('nenhum')],
    ...(['cd', 'campeao'] as const).map((c): [string, string, () => void] => [
      c,
      `${c === 'cd' ? 'CD comum' : 'CD de campeão'}${estado.cds.includes(`${ave.especie}:${c}`) ? '' : `, ${reais(PRECO_DO_CD[c])}`}`,
      () => acoes.aoEscolherCd(c),
    ]),
    ...mestres(ave, estado).map((m): [string, string, () => void] => [m.id, `Aulas com ${m.nome}`, () => acoes.aoEscolherMestre(m.id)]),
  ]
  return (
    <>
      <div className="barras">
        <Barra nome="Canto" valor={ave.canto} cor="manga" />
        {ave.especie === 'curio' && ave.aulas && <Barra nome={DIALETOS[dialetoDe(ave)].nome} valor={pureza(ave)} cor="manga" />}
        <small>
          {falta > 0
            ? `Aprende por mais ${falta} semanas. Canto mal aprendido não conta na roda.`
            : 'O canto já está formado. Falta crescer.'}
        </small>
      </div>
      {falta > 0 && (
        <fieldset>
          <legend>Professor</legend>
          <div className="fichas">
            {opcoes.map(([c, nome, escolher]) => (
              <button key={c} type="button" aria-pressed={ave.professor === c} onClick={escolher}>{nome}</button>
            ))}
          </div>
          <small>
            {mestres(ave, estado).some((m) => m.id === ave.professor)
              ? 'O professor precisa de um turno de aula por semana. Reservamos a tarde dele.'
              : 'O CD serve para todos os filhotes da espécie. Um macho do quintal ensina de graça, mas perde um turno de treino.'}
          </small>
        </fieldset>
      )}
      {ave.especie === 'curio' && falta > 0 && (ave.professor === 'cd' || ave.professor === 'campeao') && (
        <fieldset>
          <legend>Dialeto do CD</legend>
          <div className="fichas">
            {TODOS_OS_DIALETOS.map((d) => <button key={d} type="button" aria-pressed={(ave.escola ?? 'praia') === d} onClick={() => acoes.aoEscolherDialeto(d)}>{DIALETOS[d].nome}</button>)}
          </div>
          <small>Canto do {DIALETOS[ave.escola ?? 'praia'].terra}. Trocar no meio mistura os cantos e tira pureza.</small>
        </fieldset>
      )}
      {ave.especie === 'curio' && falta > 0 && ave.aulas && vozesDeFora(ave, dialetoDe(ave), estado).length > 0 && estado.obras.cabine.nivel < 3 && (
        <p className="alerta-texto">Ele também ouve {vozesDeFora(ave, dialetoDe(ave), estado).map((a) => a.nome).join(', ')}, de outro dialeto. A cabine da sala de escuta abafa os outros cantos.</p>
      )}
      {!ave.sexoConhecido && (
        <div className="exame">
          <p>
            {ave.especie === 'coleiro'
              ? 'O macho começa a escurecer com 28 semanas. O exame de DNA diz antes.'
              : ave.especie !== 'trinca'
                ? 'O macho nasce pardo e só ganha a cor perto de virar adulto. O exame de DNA diz antes.'
              : 'No trinca, macho e fêmea são iguais por fora. Só o exame de DNA ou o tempo dizem.'}
          </p>
          <button type="button" disabled={ave.exame} onClick={acoes.aoExaminar}>
            {ave.exame ? 'Resultado na semana que vem' : `Fazer exame por ${reais(CUSTO_EXAME)}`}
          </button>
        </div>
      )}
    </>
  )
}

const ESTADOS = { forma: ['Forma', 'azul'], energia: ['Energia', 'mata'], fogo: ['Fogo', 'telha'], canto: ['Canto', 'manga'] } as const
export type AbaDaFicha = 'treino' | 'escola' | 'atributos' | 'estado' | 'familia'

/** A ave em uma tela só: o status fica sempre no alto, e cada assunto tem a sua aba. */
export function Ficha({ ave, estado, acoes, aba: pedida, aoMudarAba }: {
  ave: Ave; estado: Estado; acoes: AcoesDaFicha; aba: AbaDaFicha; aoMudarAba: (a: AbaDaFicha) => void
}) {
  const adulta = ehAdulta(ave, estado)
  const macho = ave.sexoConhecido && ave.sexo === 'macho'
  const parada = emMuda(ave, estado) || noNinho(ave, estado) || deMolho(ave, estado)
  const outras = estado.aves.filter((o) => o.id !== ave.id && o.especie === ave.especie && ehAdulta(o, estado))
  const pode = (a: Atividade) => {
    if (a === 'parelha') return outras.some((o) => o.sexo === 'macho')
    if (a === 'enfemear') return outras.some((o) => o.sexo === 'femea' && !noNinho(o, estado))
    if (a === 'professor') return ensina(ave, estado)
    return true
  }
  const historico = estado.resultados.filter((r) => r.aveId === ave.id)
  const [nome, setNome] = useState(ave.nome)
  const abas: [AbaDaFicha, string][] = [
    ...(!adulta ? [['escola', 'Escola']] : macho ? [['treino', 'Treino']] : []) as [AbaDaFicha, string][],
    ['atributos', 'Atributos'], ...(adulta && macho ? [['estado', 'Estado']] : []) as [AbaDaFicha, string][], ['familia', 'Família'],
  ]
  const aba = abas.some(([a]) => a === pedida) ? pedida : abas[0]![0]
  const medidas = (!adulta ? ['canto'] : macho ? ['forma', 'energia', 'fogo', 'canto'] : ['energia']) as (keyof typeof ESTADOS)[]
  return (
    <div className="da-ave">
      <div className="cabecalho">
        <Retrato ave={ave} estado={estado} escala={1} />
        <div className="quem">
          <h2>{ave.nome}</h2>
          <small>{descreve(ave, estado)}</small>
        </div>
        <div className="medidores">
          {medidas.map((x) => <Medidor key={x} nome={ESTADOS[x][0]} valor={x === 'canto' ? ave.canto : ave.estados[x]} cor={ESTADOS[x][1]} {...(x === 'fogo' && { faixa: [50, 85] as [number, number] })} />)}
        </div>
      </div>
      <Linguetas abas={abas} atual={aba} aoMudar={aoMudarAba} />
      {aba === 'treino' && (
        <div className="ficha">
          <div className="lado">
        {adulta && parada && <p>{deMolho(ave, estado) ? `${situacao(ave, estado)}. Os cuidados ficam na enfermaria.` : emMuda(ave, estado) ? 'Na muda, só descansa.' : 'Está com filhotes e só descansa por enquanto.'}</p>}
        {adulta && !macho && !parada && <p>Fêmea não treina para a roda. O lugar dela é no viveiro, a partir de setembro.</p>}
        {macho && adulta && !parada && <Previsao ave={ave} estado={estado} />}
        {macho && adulta && !parada && ([0, 1] as const).map((t) => (
          <fieldset key={t}>
            <legend>{t ? 'Tarde' : 'Manhã'}</legend>
            <div className="fichas">
              {(Object.keys(ATIVIDADES) as Atividade[])
                .filter((a) => a !== 'professor' || pode(a))
                .map((a) => (
                  <button key={a} type="button" aria-pressed={ave.plano[t] === a} disabled={!pode(a) && ave.plano[t] !== a} onClick={() => acoes.aoPlanejar(t, a)}>
                    {ATIVIDADES[a][0]}
                  </button>
                ))}
            </div>
            <small><span className="so-largo">{ATIVIDADES[ave.plano[t]][1]} </span>{efeito(ave.plano[t])}</small>
          </fieldset>
        ))}
          </div>
          <div className="lado so-largo">
            <Evoluiu ave={ave} />
            <div className="barras">
          {CAMPOS.map((c) => (
            <div key={c}>
              <Barra nome={ATRIBUTOS[c]} valor={adulta && macho ? ave.atributos?.[c] : undefined} cor="azul" faixa={faixa(ave, c)}
                {...(adulta && macho && { ganho: ave.evolucao?.ganho[c] ?? 0, inicio: ave.evolucao?.inicio[c] })} />
            </div>
          ))}
            </div>
            <small>O verde é o que ele já ganhou com você. A faixa listrada é até onde deve chegar.</small>
            {!pode('parelha') && <small>Parelha pede outro macho adulto da mesma espécie no quintal.</small>}
          </div>
        </div>
      )}
      {aba === 'escola' && <div className="lado"><Escola ave={ave} estado={estado} acoes={acoes} /></div>}
      {aba === 'atributos' && (
        <div className="lado">
          <div className="barras explicadas">
          {CAMPOS.map((c) => (
            <div key={c}>
              <Barra nome={ATRIBUTOS[c]} valor={adulta && macho ? ave.atributos?.[c] : undefined} cor="azul" faixa={faixa(ave, c)}
                {...(adulta && macho && { ganho: ave.evolucao?.ganho[c] ?? 0, inicio: ave.evolucao?.inicio[c] })} />
              <small>{PARA_QUE_SERVE[c]}</small>
            </div>
          ))}
          </div>
          <small>A faixa listrada é o potencial estimado.{adulta && !macho && ' Cada filho adulto mostra melhor o valor da mãe.'}</small>
          {adulta && !macho && <small>Fêmea não treina para a roda. O lugar dela é no viveiro, a partir de setembro.</small>}
        </div>
      )}
      {aba === 'estado' && (
        <div className="ficha">
          <div className="lado"><Evoluiu ave={ave} /><small>{ave.nota}</small></div>
          <div className="lado barras explicadas">
            {medidas.map((x) => (
              <div key={x}>
                <Barra nome={ESTADOS[x][0]} valor={x === 'canto' ? ave.canto : ave.estados[x]} cor={ESTADOS[x][1]} {...(x === 'fogo' && { faixa: [50, 85] as [number, number] })} />
                <small>{PARA_QUE_SERVE[x]}</small>
              </div>
            ))}
          </div>
        </div>
      )}
      {aba === 'familia' && (
        <div className="ficha">
          <div className="lado"><Arvore ave={ave} estado={estado} /></div>
          <div className="lado">
        {ave.semRegistro && <p className="alerta-texto">Sem registro. Não compete em torneio oficial, não pode ser vendida, e os filhotes nascem na mesma situação.</p>}
        {macho && adulta && ave.especie === 'curio' && <p>Canto {DIALETOS[dialetoDe(ave)].nome}, pureza {pureza(ave)}. No clássico, divisão {DIVISOES[estado.classico[dialetoDe(ave)]].nome}.</p>}
        {macho && adulta && !ave.semRegistro && <p>Compete no {campeonato(ave.especie)}, divisão {DIVISOES[estado.divisao[ave.especie]].nome}.</p>}
        {historico.length > 0 && (
          <p>
            {historico.length === 1 ? '1 etapa' : `${historico.length} etapas`} e {historico.reduce((s, r) => s + r.pontos, 0)} pontos na carreira.
          </p>
        )}
          <form
            className="batismo"
            onSubmit={(ev) => {
              ev.preventDefault()
              if (nome.trim()) acoes.aoRenomear(nome.trim())
            }}
          >
            <label htmlFor="nome-da-ave">Nome</label>
            <input id="nome-da-ave" value={nome} maxLength={16} autoComplete="off" onChange={(ev) => setNome(ev.target.value)} />
            <button disabled={!nome.trim() || nome.trim() === ave.nome}>Trocar</button>
          </form>
        {idade(ave, estado) >= DESMAME && (
          <button type="button" onClick={() => confirm(ave.semRegistro ? `Entregar ${ave.nome} ao centro de triagem? Quem entrega por vontade própria não paga multa. Não tem volta.` : `Doar ${ave.nome} para outro criador? Não tem volta.`) && acoes.aoDoar()}>
            {ave.semRegistro ? 'Entregar ao centro de triagem' : 'Doar para outro criador'}
          </button>
        )}
          </div>
        </div>
      )}
    </div>
  )
}

export function Contas({ estado, aoRecomecar, aoReformar, aoVerSitio, aoVerCopa, aoVerClube, aoVerAmigos, aoLevar }: {
  estado: Estado; aoVerAmigos: () => void; aoVerClube: () => void; aoLevar: () => void; aoVerSitio: () => void; aoVerCopa: () => void; aoRecomecar: () => void; aoReformar: (r: Reforma) => void
}) {
  const { linhas, sobra } = contasDaSemana(estado)
  const resultados = daTemporada(estado)
  return (
    <div className="ficha">
      <div className="lado">
        <h3>Toda semana</h3>
        <table>
          <tbody>
            {linhas.map(([n, v]) => (
              <tr key={n}><td>{falar(n, estado.criador)}</td><td>{v > 0 ? '+' : '-'} {reais(Math.abs(v))}</td></tr>
            ))}
            <tr className="total"><td>Sobra</td><td>{reais(sobra)}</td></tr>
          </tbody>
        </table>
        <small>Bicos, gaiolas e encomendas entram por fora.</small>
        {Object.values(DIVISOES).map((d) => (
          <small key={d.nome}>Prêmios da divisão {d.nome}: {d.premios.map(reais).join(', ')} do 1° ao 5°.</small>
        ))}
      </div>
      <div className="lado">
        <h3>Temporada</h3>
        {resultados.length ? (
          <table>
            <tbody>
              {resultados.map((r) => (
                <tr key={`${r.semana}-${r.aveId}`}>
                  <td>{ESPECIES[r.especie]}, etapa {numeroDaEtapa(r.semana)}<small>{r.ave}</small></td>
                  <td>{r.posicao ? `${r.posicao}°, ${r.pontos} pontos` : 'Fora da final'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhuma etapa disputada nesta temporada.</p>
        )}
        <button type="button" onClick={aoVerClube}>Nome e escudo do criadouro</button>
        <button type="button" onClick={aoVerAmigos}>Roda entre amigos</button>
        {!estado.sitio && licenciado(estado) && <button type="button" onClick={aoVerSitio}>Ver o sítio à venda</button>}
        {podeCopa(estado) && <button type="button" onClick={aoVerCopa}>Organizar a Copa do Sítio</button>}
        <Obra qual="gaiolas" estado={estado} aoComecar={() => aoReformar('gaiolas')} />
        <p><small>O jogo se salva sozinho neste navegador.</small></p>
        <button type="button" onClick={aoLevar}>Levar minha carreira</button>
        <button type="button" onClick={() => confirm('Apagar esta carreira e começar outra?') && aoRecomecar()}>
          Começar do zero
        </button>
      </div>
    </div>
  )
}

const REFORMAS: Record<Reforma, { obras: string[]; hoje: string; ganhos: string[] }> = {
  voadeira: {
    obras: ['Voadeira maior', 'Voadeira alta', 'Viveirão com plantas'],
    hoje: 'Espaço para bater asa é o que dá fôlego. Do jeito que está, serve para o gasto.',
    ganhos: ['Voadeira rende 25% a mais', 'Voadeira rende 50% a mais', 'Voadeira rende 75% a mais'],
  },
  escuta: {
    obras: ['Som novo', 'Sala com antena', 'Estúdio'],
    hoje: 'Aqui o passarinho ouve gravação de campeão sem barulho de rua. Falta uma caixa decente.',
    ganhos: ['Escuta rende 25% a mais', 'Escuta rende 50% a mais', 'Escuta rende 75% a mais'],
  },
  cabine: {
    obras: ['Cabine de encarte', 'Cabine forrada', 'Cabine de campeão'],
    hoje: 'Um canto fechado, só para o filhote e o professor.',
    ganhos: ['o filhote aprende 30% mais rápido', 'o filhote aprende 45% mais rápido', 'o filhote aprende 60% mais rápido'],
  },
  viveiro: {
    obras: ['Segundo ninho', 'Terceiro andar', 'Torre de cruza'],
    hoje: 'O viveiro só aceita um casal por vez.',
    ganhos: ['cabem 2 casais, e vingam mais ovos', 'cabem 3 casais, e vingam mais ovos', 'cabem 4 casais, e vingam mais ovos'],
  },
  gaiolas: {
    obras: ['Mais gaiolas', 'Casa com sótão', 'Sobrado'],
    hoje: 'A varanda tem lugar para 6 aves.',
    ganhos: ['cabem 12 aves', 'cabem 20 aves', 'cabem 30 aves'],
  },
  enfermaria: {
    obras: ['Enfermaria', 'Enfermaria equipada', 'Clínica'],
    hoje: 'Só uma caixa de primeiros socorros.',
    ganhos: ['a chance de doença cai 30%', 'a chance de doença cai pela metade, e o tratamento dura 1 semana a menos', 'a chance de doença cai 70%, e o tratamento dura 1 semana a menos'],
  },
  oficina: {
    obras: ['Telhado na bancada', 'Painel de ferramentas', 'Marcenaria'],
    hoje: 'Uma bancada no tempo, com as ferramentas do avô.',
    ganhos: ['cada fim de semana rende 20% a mais', 'cada fim de semana rende 40% a mais', 'cada fim de semana rende 70% a mais'],
  },
}
export function Obra({ qual, estado, aoComecar }: { qual: Reforma; estado: Estado; aoComecar: () => void }) {
  const o = estado.obras[qual]
  const { obras, hoje, ganhos } = REFORMAS[qual]
  const proxima = obras[o.nivel]
  return (
    <div className="obra">
      <Icone nome="obra" tam={48} />
      <div>
        <h3>{proxima ?? obras[2]}</h3>
        <p>
          {o.nivel ? `Nível ${o.nivel} de 3: ${ganhos[o.nivel - 1]}.` : hoje}{' '}
          {o.semanas
            ? `Obra em andamento. Falta ${o.semanas === 1 ? '1 semana' : `${o.semanas} semanas`}.`
            : proxima
              ? `Com a reforma, ${ganhos[o.nivel]}. Leva 2 semanas e aumenta a conta da casa em R$ 20.`
              : 'Não tem mais o que melhorar aqui.'}
        </p>
        {proxima && !o.semanas && (
          <button type="button" disabled={estado.dinheiro < CUSTO_OBRA[o.nivel + 1]!} onClick={aoComecar}>
            Reformar por {reais(CUSTO_OBRA[o.nivel + 1]!)}
          </button>
        )}
      </div>
    </div>
  )
}
