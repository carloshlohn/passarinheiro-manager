import { medePorTempo, type Especie } from '@passarinheiro/motor'
import { useMemo, useState } from 'react'
import {
  MAXIMO, MINIMO, RODADAS, SITE, amigosGuardados, cartaoDe, codigoDaRoda, codigoDoCartao, disputar, guardarAmigos, igual, juntar, lerMensagem, podemMandar,
  type Cartao, type Roda,
} from './amigos.ts'
import { ESPECIES, marca } from './aves.ts'
import { Escudo } from './Clube.tsx'
import { NOME_PADRAO } from './clube.ts'
import type { Estado } from './estado.ts'
import type { Imagens } from './imagens.ts'
import { Janela, Sprite } from './pecas.tsx'
import { Assistir } from './Torneio.tsx'

/** Mostra o texto pronto para mandar. Se o navegador não copiar, dá para selecionar à mão. */
function Mandar({ rotulo, texto }: { rotulo: string; texto: string }) {
  const [recado, setRecado] = useState('')
  return (
    <>
      <button
        type="button" className="principal"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(texto)
            setRecado('Copiado. Agora é só colar na conversa.')
          } catch {
            setRecado('O navegador não deixou copiar. Selecione o texto e copie à mão.')
          }
        }}
      >
        {rotulo}
      </button>
      <textarea readOnly rows={2} value={texto} aria-label="Texto para mandar" onFocus={(ev) => ev.target.select()} />
      <small role="status">{recado}</small>
    </>
  )
}

export function Amigos({ estado, img, mensagem, aoFechar, aoBatizar }: { estado: Estado; aoBatizar: () => void; img: Imagens; mensagem?: string; aoFechar: () => void }) {
  const minhas = podemMandar(estado)
  const [chegada] = useState(() => (mensagem ? lerMensagem(mensagem) : null))
  const [amigos, setAmigos] = useState<Cartao[]>(() => {
    const todos = juntar(amigosGuardados(), chegada ? [...chegada.cartoes, ...(chegada.roda?.cartoes.filter((c) => c.clube !== estado.clube.nome) ?? [])] : [])
    if (chegada) guardarAmigos(todos)
    return todos
  })
  const [aveId, setAve] = useState(minhas[0]?.id)
  const [colado, setColado] = useState('')
  const [recado, setRecado] = useState(() => (chegada?.cartoes[0] ? `Chegou ${chegada.cartoes[0].ave}, de ${chegada.cartoes[0].clube}.` : chegada?.estragados ? 'O link veio incompleto. Peça para mandarem de novo.' : ''))
  const [fora, setFora] = useState<string[]>([])
  const [numero, setNumero] = useState(1)
  const [roda, setRoda] = useState<Roda | null>(chegada?.roda ?? null)
  // Sem nome próprio, dois amigos pareceriam o mesmo criadouro.
  const semNome = estado.clube.nome === NOME_PADRAO
  const minha = semNome ? undefined : minhas.find((a) => a.id === aveId)
  const meu = minha && cartaoDe(minha, estado)

  if (roda) return <Disputa key={codigoDaRoda(roda)} img={img} roda={roda} eu={estado.clube.nome} aoSair={() => setRoda(null)} aoRepetir={() => { setNumero(roda.numero + 1); setRoda({ ...roda, numero: roda.numero + 1 }) }} />

  const daEspecie = meu ? amigos.filter((c) => c.especie === meu.especie && !igual(c, meu)) : []
  const escolhidos = daEspecie.filter((c) => !fora.includes(codigoDoCartao(c))).slice(-(MAXIMO - 1))
  const outras = [...new Set(amigos.filter((c) => c.especie !== meu?.especie).map((c) => c.especie))] as Especie[]
  const receber = () => {
    const r = lerMensagem(colado)
    if (r.roda) return setRoda(r.roda)
    if (!r.cartoes.length) return setRecado(r.estragados ? 'O cartão veio incompleto. Peça para mandarem de novo.' : 'Não achei nenhum cartão nesse texto.')
    const todos = juntar(amigos, r.cartoes)
    setAmigos(todos)
    guardarAmigos(todos)
    setColado('')
    setRecado(r.cartoes.length === 1 ? `Chegou ${r.cartoes[0]!.ave}, de ${r.cartoes[0]!.clube}.` : `Chegaram ${r.cartoes.length} cartões.`)
  }
  return (
    <Janela titulo="Roda entre amigos" aoFechar={aoFechar}>
      <p>Cada amigo manda o cartão de uma ave, da mesma espécie. Quem juntar os cartões abre a roda e manda o resultado: todos assistem à mesma disputa. É amistoso, não cansa a ave nem mexe na carreira.</p>
      <div className="ficha">
        <div className="lado">
          <h3>1. Mande o seu cartão</h3>
          {semNome ? (
            <>
              <p>Antes, dê um nome ao seu criadouro. É assim que os amigos vão saber quem é você.</p>
              <button type="button" className="principal" onClick={aoBatizar}>Dar nome ao criadouro</button>
            </>
          ) : minhas.length ? (
            <div className="fichas">
              {minhas.map((a) => (
                <button key={a.id} type="button" className="par" aria-pressed={a.id === aveId} onClick={() => setAve(a.id)}>
                  <Sprite nome={`ave-${a.especie}`} largura={72} altura={60} escala={1} />{a.nome}
                </button>
              ))}
            </div>
          ) : <p>Você precisa de um macho adulto.</p>}
          {meu && <Mandar key={meu.ave} rotulo={`Copiar o cartão de ${meu.ave}`} texto={`${meu.ave}, ${ESPECIES[meu.especie].toLowerCase()} do ${meu.clube}, desafia a sua ave! ${SITE}#${codigoDoCartao(meu)}`} />}
          <h3>2. Receba os cartões</h3>
          <label htmlFor="cartoes">Cole aqui o que os amigos mandaram</label>
          <textarea id="cartoes" rows={3} value={colado} spellCheck={false} onChange={(ev) => setColado(ev.target.value)} />
          <button type="button" disabled={!colado.trim()} onClick={receber}>Receber</button>
          <p role="alert">{recado}</p>
        </div>
        <div className="lado">
          <h3>3. Abra a roda</h3>
          {meu && (
            <ul className="convidados">
              <li><Escudo escudo={meu.escudo} /><span>{meu.ave}<small>{meu.clube}</small></span></li>
              {daEspecie.map((c) => {
                const codigo = codigoDoCartao(c)
                const vai = escolhidos.includes(c)
                return (
                  <li key={codigo}>
                    <Escudo escudo={c.escudo} /><span>{c.ave}<small>{c.clube}</small></span>
                    <button type="button" aria-pressed={vai} onClick={() => setFora(vai ? [...fora, codigo] : fora.filter((x) => x !== codigo))}>{vai ? 'Vai' : 'Fica'}</button>
                    <button type="button" aria-label={`Apagar o cartão de ${c.ave}`} onClick={() => { const resto = amigos.filter((x) => x !== c); setAmigos(resto); guardarAmigos(resto) }}>Apagar</button>
                  </li>
                )
              })}
            </ul>
          )}
          {meu && !daEspecie.length && <p>Falta pelo menos um {ESPECIES[meu.especie].toLowerCase()} de amigo.</p>}
          {outras.length > 0 && <small>Você também tem cartões de {outras.map((x) => ESPECIES[x].toLowerCase()).join(', ')}. Escolha uma ave sua dessa espécie para usar.</small>}
          <button type="button" className="principal" disabled={!meu || escolhidos.length + 1 < MINIMO} onClick={() => meu && setRoda({ numero, cartoes: [meu, ...escolhidos] })}>Abrir a roda</button>
        </div>
      </div>
    </Janela>
  )
}

function Disputa({ img, roda, eu, aoSair, aoRepetir }: { img: Imagens; roda: Roda; eu: string; aoSair: () => void; aoRepetir: () => void }) {
  const d = useMemo(() => disputar(roda), [roda])
  const [rodada, setRodada] = useState(0)
  const [cantando, setCantando] = useState(false)
  const { especie } = roda.cartoes[0]!
  const tabela = d.tabela(rodada)
  const acabou = rodada === RODADAS
  const foco = d.tabela(RODADAS).find((c) => c.clube === eu) ?? d.tabela(RODADAS)[0]!
  if (cantando) {
    const { prova } = d.rodadas[rodada]!
    return (
      <Janela titulo={`Roda entre amigos, ${prova.titulo.toLowerCase()}`} larga>
        <Assistir key={rodada} arena="ginasio-bairro" img={img} prova={prova} ave={{ id: foco.id, especie }} nomes={d.nomes} fim="Ver a tabela" aoAcabar={() => { setCantando(false); setRodada(rodada + 1) }} />
      </Janela>
    )
  }
  const campeao = tabela[0]!
  return (
    <Janela titulo={`Roda entre amigos, ${ESPECIES[especie].toLowerCase()}`} aoFechar={aoSair}>
      {acabou && (
        <div className="contrato campeoes">
          <h3>{campeao.ave} venceu!</h3>
          <p>{campeao.clube} fez {campeao.pontos} pontos em {RODADAS} rodadas.</p>
        </div>
      )}
      {!acabou && <p>{rodada ? `Faltam ${RODADAS - rodada === 1 ? '1 rodada' : `${RODADAS - rodada} rodadas`}.` : `São ${RODADAS} rodadas de 10 minutos, com 10, 8, 6, 5, 4, 3, 2 e 1 pontos. Todo mundo chega descansado: vale a criação.`}</p>}
      <table>
        <tbody>
          {tabela.map((c, i) => (
            <tr key={c.id} className={c.clube === eu ? 'minha' : ''}>
              <td><span className="colocado">{c.escudo && <Escudo escudo={c.escudo} />}<span>{rodada > 0 && `${i + 1}° `}{c.ave}<small>{c.clube}</small></span></span></td>
              <td>{c.pontos} pontos<small>{marca(especie, c.cantos)}{medePorTempo(especie) ? ' de canto' : ' cantos'}</small></td>
            </tr>
          ))}
        </tbody>
      </table>
      {acabou ? (
        <>
          <Mandar rotulo="Copiar a roda para os amigos" texto={`${campeao.ave}, do ${campeao.clube}, venceu a nossa roda de ${ESPECIES[especie].toLowerCase()}! Assista: ${SITE}#${codigoDaRoda(roda)}`} />
          <div className="fichas">
            <button type="button" onClick={aoRepetir}>Pedir revanche</button>
            <button type="button" onClick={aoSair}>Voltar aos cartões</button>
          </div>
        </>
      ) : (
        <div className="fichas">
          <button type="button" className="principal" onClick={() => setCantando(true)}>Começar a rodada {rodada + 1}</button>
          <button type="button" onClick={() => setRodada(RODADAS)}>Ir direto ao resultado</button>
        </div>
      )}
    </Janela>
  )
}
