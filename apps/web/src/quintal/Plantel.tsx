import type { Atividade } from '@passarinheiro/motor'
import { useEffect, useRef, useState } from 'react'
import { ESPECIES, arteDe, deMolho, ehAdulta, emMuda, faixa, noNinho, noQuintal, type Ave } from './aves.ts'
import { previsao, type Estado } from './estado.ts'
import { comVirgula, ganhosDaSemana, geral } from './evolucao.ts'
import { Linguetas, Sprite } from './pecas.tsx'
import { ATIVIDADES, ATRIBUTOS, FOCO, Ficha, Obra, efeito, situacao, type AbaDaFicha, type AcoesDaFicha } from './Telas.tsx'

const grupo = (a: Ave, e: Estado) => (!ehAdulta(a, e) ? 1 : a.sexo === 'macho' ? 0 : 2)
/** Quem treina vem primeiro, depois os filhotes e as fêmeas. */
export const emOrdem = (e: Estado) => [...noQuintal(e)].sort((a, b) => grupo(a, e) - grupo(b, e))

const Medida = ({ nome, valor, cor }: { nome: string; valor: number; cor: string }) => (
  <span className="medida" title={nome}>
    <i role="img" aria-label={nome}><u className={cor} style={{ width: `${valor}%` }} /></i>
    {Math.round(valor)}
  </span>
)

/** Uma vaga da equipe: a ave, o nível e as barras, para bater o olho. */
function Vaga({ ave: a, estado: e, escolhida, comPlano, aoAbrir }: {
  ave: Ave; estado: Estado; escolhida?: boolean; comPlano?: boolean; aoAbrir: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (escolhida) ref.current?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [escolhida])
  const adulta = ehAdulta(a, e)
  const macho = adulta && a.sexo === 'macho'
  const doente = !!a.doenca && !a.doenca.alta
  const parada = doente || deMolho(a, e) || emMuda(a, e) || noNinho(a, e)
  const ganho = ganhosDaSemana(a).reduce((s, [, v]) => s + v, 0)
  return (
    <button ref={ref} type="button" title={situacao(a, e)} aria-current={escolhida || undefined}
      className={`vaga${doente ? ' doente' : adulta && a.estados.energia < 45 ? ' cansada' : ''}`} onClick={aoAbrir}>
      <b>{a.nome}</b>
      <small className="especie">{ESPECIES[a.especie]}{a.semRegistro && <span className="selo">Sem registro</span>}</small>
      <Sprite nome={`mini-${arteDe(a, e)}`} largura={16} altura={12} escala={3} />
      <span className="medidas">
        <span className="nivel">
          {parada || !macho || !a.atributos ? (doente ? 'Doente!' : parada ? 'Parada' : adulta ? 'Fêmea' : 'Filhote') : `Geral ${Math.round(geral(a.atributos))}`}
          {macho && !parada && ganho >= 0.05 && <em> +{comVirgula(ganho)}</em>}
        </span>
        {adulta ? <Medida nome="Energia" valor={a.estados.energia} cor={a.estados.energia < 45 ? 'telha' : 'mata'} /> : <Medida nome="Canto" valor={a.canto} cor="manga" />}
        {macho && <Medida nome="Forma" valor={a.estados.forma} cor="azul" />}
      </span>
      {comPlano && <small className="plano">{situacao(a, e)}</small>}
    </button>
  )
}

export function Caderno({ estado, aoAbrir }: { estado: Estado; aoAbrir: (id: string) => void }) {
  return (
    <>
      <p className="legenda"><span><u className="mata" />Energia</span><span><u className="azul" />Forma</span></p>
      <div className="equipe">
        {emOrdem(estado).map((a) => <Vaga key={a.id} ave={a} estado={estado} aoAbrir={() => aoAbrir(a.id)} />)}
      </div>
    </>
  )
}

/** Todas as aves de um lado, a escolhida do outro: trocar de ave não fecha a tela. */
export function Plantel({ ave, estado, acoes, aoAbrir }: {
  ave?: Ave | undefined; estado: Estado; acoes: (a: Ave) => AcoesDaFicha; aoAbrir: (id: string) => void
}) {
  const [aba, setAba] = useState<AbaDaFicha>('treino')
  if (!ave) return <p>Não há nenhuma ave no quintal. O mercado tem passarinho novo toda semana.</p>
  return (
    <div className="plantel">
      <div className="lista" role="group" aria-label="Escolher ave">
        {emOrdem(estado).map((a) => (
          <Vaga key={a.id} ave={a} estado={estado} comPlano escolhida={a.id === ave.id} aoAbrir={() => aoAbrir(a.id)} />
        ))}
      </div>
      <Ficha key={ave.id} ave={ave} estado={estado} acoes={acoes(ave)} aba={aba} aoMudarAba={setAba} />
    </div>
  )
}

const LUGARES: Record<'voadeira' | 'escuta', { oque: string; quando: string }> = {
  voadeira: {
    oque: 'É a gaiola comprida, onde o passarinho voa de um poleiro ao outro. Voar abre o peito, e é daí que sai o fôlego para cantar até o último minuto.',
    quando: 'Use nas semanas antes do torneio: é o treino que mais sobe a forma. Se a energia estiver abaixo de 45, dê um turno de descanso antes.',
  },
  escuta: {
    oque: 'É um quarto silencioso, com caixa de som. O passarinho ouve gravação de campeão da espécie dele e aprende a encaixar um canto atrás do outro.',
    quando: 'Quase não cansa, então serve para ave com pouca energia. Mas não sobe a forma: perto do torneio, combine com voadeira ou parelha.',
  },
}
const TURNOS = [['Manhã', 'de manhã'], ['Tarde', 'à tarde']] as const

/** A voadeira e a sala de escuta: para que servem, quem treina ali e a obra. */
export function LugarDeTreino({ qual, estado, aoPlanejar, aoReformar }: {
  qual: 'voadeira' | 'escuta'; estado: Estado
  aoPlanejar: (id: string, turno: 0 | 1, a: Atividade) => void; aoReformar: (r: 'voadeira' | 'escuta' | 'cabine') => void
}) {
  const machos = noQuintal(estado).filter((a) => ehAdulta(a, estado) && a.sexo === 'macho' && a.sexoConhecido && a.atributos)
  const campo = FOCO[qual]!
  const [aba, setAba] = useState<'treino' | 'obra'>('treino')
  const abas = <Linguetas abas={[['treino', 'Quem treina'], ['obra', 'Reforma']]} atual={aba} aoMudar={setAba} />
  if (aba === 'obra') {
    return (
      <>
        {abas}
        <Obra qual={qual} estado={estado} aoComecar={() => aoReformar(qual)} />
        {qual === 'escuta' && <Obra qual="cabine" estado={estado} aoComecar={() => aoReformar('cabine')} />}
      </>
    )
  }
  return (
    <>
      {abas}
      <div className="quadro">
        <b>{ATIVIDADES[qual][1]}</b>
        <span>{efeito(qual)}</span>
        <details>
          <summary>Para que serve e quando usar</summary>
          <small>{LUGARES[qual].oque} {LUGARES[qual].quando}</small>
        </details>
      </div>
      {machos.length ? (
        <ul className="treinam">
          {machos.map((a) => {
            const parada = deMolho(a, estado) || emMuda(a, estado) || noNinho(a, estado)
            const ganho = parada ? 0 : previsao(a, estado)[campo]
            const [de, ate] = faixa(a, campo)
            return (
              <li key={a.id}>
                <Sprite nome={`mini-${arteDe(a, estado)}`} largura={16} altura={12} escala={3} />
                <span>
                  <b>{a.nome}</b>
                  <small>
                    {ATRIBUTOS[campo]} {comVirgula(a.atributos![campo])}{ganho >= 0.05 && <em> +{comVirgula(ganho)} nesta semana</em>}. Limite estimado: de {de} a {ate}.
                  </small>
                </span>
                {parada ? <small>{situacao(a, estado)}</small> : (
                  <span className="fichas">
                    {TURNOS.map(([texto, quando], t) => (
                      <button key={texto} type="button" aria-label={`${a.nome} ${quando}`} aria-pressed={a.plano[t] === qual}
                        onClick={() => aoPlanejar(a.id, t as 0 | 1, a.plano[t] === qual ? 'descanso' : qual)}>
                        {texto}
                      </button>
                    ))}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
      ) : <p>Nenhum macho adulto no quintal por enquanto.</p>}
      <small>Tirar um turno daqui coloca a ave em descanso. Os outros treinos ficam na tela das aves.</small>
    </>
  )
}
