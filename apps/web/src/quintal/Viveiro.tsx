import { useState } from 'react'
import { CAMPOS, abs, arteDe, type Ave } from './aves.ts'
import {
  CUSTO_ANILHA, NASCE, casaisPossiveis, consanguinidadeDoCasal, cruzaAberta, ninhadasAtivas, pais, previsao, semAnilhas, type Ninhada,
} from './cruza.ts'
import { reais, type Estado } from './estado.ts'
import { Barra, Icone, Linguetas, Sprite } from './pecas.tsx'
import { ATRIBUTOS, Obra } from './Telas.tsx'

const PARENTES = {
  nenhuma: 'Não são parentes. Bom sinal para os filhotes.',
  leve: 'São parentes distantes. Os filhotes perdem um pouco de potencial.',
  alta: 'São parentes próximos. Os filhotes perdem potencial, e mais ovos falham.',
  perigosa: 'Parentes de primeiro grau! Os filhotes nascem bem mais fracos, e muitos ovos falham.',
}

function Ninho({ ninhada: n, estado }: { ninhada: Ninhada; estado: Estado }) {
  const nome = (id: string) => [...estado.aves, ...estado.arquivo].find((a) => a.id === id)?.nome
  const semanas = abs(estado) - n.inicio
  const nasceu = semanas >= NASCE
  const falta = (nasceu ? 8 : NASCE) - semanas
  const quando = falta === 1 ? 'semana que vem' : `em ${falta} semanas`
  return (
    <div className="ninhada">
      {semanas === 0 ? (
        <Icone nome="coracao" tam={48} />
      ) : nasceu && !n.filhotes.length ? (
        <Icone nome="ovo" tam={48} />
      ) : nasceu ? (
        <Sprite nome={`ninho-ninhego-${n.filhotes.length}`} largura={72} altura={48} escala={2} />
      ) : (
        <Sprite nome={`ninho-${n.especie === 'trinca' ? 'trinca' : 'coleiro'}-${n.ovos}`} largura={72} altura={48} escala={2} unico />
      )}
      <div>
        <h3>{nome(n.paiId)} e {nome(n.maeId)}</h3>
        <p>
          {semanas === 0
            ? 'O casal acabou de se juntar.'
            : !nasceu
              ? `${n.ovos} ovos no choco. Nascem ${quando}.`
              : n.filhotes.length
                ? `${n.filhotes.map(nome).join(', ')} ${n.filhotes.length > 1 ? 'saem' : 'sai'} do ninho ${quando}.`
                : `Os ovos não vingaram. A mãe descansa e fica livre ${quando}.`}
        </p>
      </div>
    </div>
  )
}

function Escolha({ titulo, aves, escolhida, estado, aoEscolher }: {
  titulo: string; aves: Ave[]; escolhida?: string; estado: Estado; aoEscolher: (id: string) => void
}) {
  return (
    <fieldset>
      <legend>{titulo}</legend>
      <div className="tira">
        {aves.map((a) => (
          <button key={a.id} type="button" className="par" aria-pressed={a.id === escolhida} onClick={() => aoEscolher(a.id)}>
            <Sprite nome={`ave-${arteDe(a, estado)}`} largura={72} altura={60} escala={1} />
            {a.nome}
          </button>
        ))}
        {!aves.length && <p>Nenhuma livre agora.</p>}
      </div>
    </fieldset>
  )
}

export function Viveiro({ estado, aoJuntar, aoReformar }: {
  estado: Estado; aoJuntar: (paiId: string, maeId: string, semAnilha: boolean) => void; aoReformar: () => void
}) {
  const ativas = ninhadasAtivas(estado)
  const femeas = pais(estado, 'femea')
  const [maeId, setMae] = useState<string>()
  const [paiId, setPai] = useState<string>()
  // Com uma só opção, já vem escolhida.
  const mae = femeas.length === 1 ? femeas[0] : femeas.find((a) => a.id === maeId)
  const machos = pais(estado, 'macho', mae?.especie)
  const pai = mae && machos.length === 1 ? machos[0] : machos.find((a) => a.id === paiId)
  const livre = ativas.length < casaisPossiveis(estado)
  const familia = pai && mae && consanguinidadeDoCasal(pai, mae, estado)
  const futuro = pai && mae && previsao(pai, mae, estado)
  const semAnilha = semAnilhas(estado) || !!pai?.semRegistro || !!mae?.semRegistro
  const abre = cruzaAberta(estado) && livre
  const [aba, setAba] = useState<'casal' | 'ninhos' | 'obra'>(ativas.length && !abre ? 'ninhos' : 'casal')
  return (
    <>
      <Linguetas abas={[['casal', 'Novo casal'], ['ninhos', `Ninhos (${ativas.length})`], ['obra', 'Reforma']]} atual={aba} aoMudar={setAba} />
      {aba === 'ninhos' && (ativas.length ? ativas.map((n) => <Ninho key={n.id} ninhada={n} estado={estado} />) : <p>Nenhum casal no viveiro agora.</p>)}
      {aba === 'obra' && <Obra qual="viveiro" estado={estado} aoComecar={aoReformar} />}
      {aba === 'casal' && (!cruzaAberta(estado) ? (
        <p>A cruza vai de setembro até a segunda semana de janeiro. Fora dela, os ninhos descansam.</p>
      ) : !livre ? (
        <p>O viveiro está cheio. Um novo casal só cabe quando a ninhada sair.</p>
      ) : (
        <div className="ficha">
          <div className="lado">
            <Escolha titulo="Mãe" aves={femeas} escolhida={mae?.id} estado={estado} aoEscolher={setMae} />
            <Escolha titulo="Pai" aves={machos} escolhida={pai?.id} estado={estado} aoEscolher={setPai} />
            {mae && !machos.length && <small>Falta um macho da mesma espécie. O mercado pode ajudar.</small>}
          </div>
          <div className="lado">
            {pai && mae && familia && futuro ? (
              <>
                <h3>Como podem sair os filhotes</h3>
                <div className="barras">
                  {CAMPOS.map((c) => <Barra key={c} nome={ATRIBUTOS[c]} cor="azul" faixa={futuro[c]} semValor />)}
                </div>
                <p className={familia.palavra === 'nenhuma' ? '' : 'alerta-texto'}>{PARENTES[familia.palavra]}</p>
                <small>{pai.nome} perde 15 de fogo e não compete nesta semana.{!semAnilha && ` Cada anilha custa ${reais(CUSTO_ANILHA)}.`}</small>
                {semAnilha && (
                  <p className="alerta-texto">
                    {semAnilhas(estado) ? 'O limite de filhotes registrados da temporada acabou.' : 'Um dos pais não tem registro.'} Os filhotes nascem sem anilha, para sempre: só cantam em roda clandestina e podem ser apreendidos.
                  </p>
                )}
                <button type="button" className="principal" onClick={() => aoJuntar(pai.id, mae.id, semAnilha)}>
                  Juntar {pai.nome} e {mae.nome}{semAnilha && ' mesmo assim'}
                </button>
              </>
            ) : (
              <p>Escolha a mãe e o pai para ver como os filhotes podem sair.</p>
            )}
          </div>
        </div>
      ))}
    </>
  )
}

export function Nascimento({ ninhada, estado, aoBatizar }: {
  ninhada: Ninhada; estado: Estado; aoBatizar: (nomes: Record<string, string>) => void
}) {
  const filhotes = estado.aves.filter((a) => ninhada.filhotes.includes(a.id))
  const [nomes, setNomes] = useState(() => Object.fromEntries(filhotes.map((a) => [a.id, a.nome])))
  const completos = filhotes.every((a) => nomes[a.id]?.trim())
  return (
    <form
      className="nascimento"
      onSubmit={(ev) => {
        ev.preventDefault()
        if (completos) aoBatizar(nomes)
      }}
    >
      <div className="retrato-ave">
        <Sprite nome={`ninho-ninhego-${filhotes.length}`} largura={72} altura={48} escala={4} animado />
      </div>
      <p>
        Filhos de {filhotes[0]?.pai} e {filhotes[0]?.mae}. O sexo ainda não dá para saber.{' '}
        {ninhada.semAnilha ? 'Nasceram sem direito a anilha.' : `As anilhas custaram ${reais(CUSTO_ANILHA * filhotes.length)}.`}
      </p>
      {filhotes.map((a, i) => (
        <div key={a.id} className="batismo">
          <label htmlFor={`nome-${i}`}><Icone nome="anilha" /> {filhotes.length > 1 ? `Filhote ${i + 1}` : 'Filhote'}</label>
          <input
            id={`nome-${i}`}
            value={nomes[a.id] ?? ''}
            maxLength={16}
            autoComplete="off"
            onChange={(ev) => setNomes({ ...nomes, [a.id]: ev.target.value })}
          />
        </div>
      ))}
      <button className="principal" disabled={!completos}>{ninhada.semAnilha ? 'Dar os nomes' : filhotes.length > 1 ? 'Colocar as anilhas' : 'Colocar a anilha'}</button>
    </form>
  )
}
