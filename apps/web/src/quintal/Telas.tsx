import type { Atividade } from '@passarinheiro/motor'
import {
  CUSTO_OBRA, ESPECIES, OFERTAS, PREMIOS, VAGAS, contasDaSemana, faixa, numeroDaEtapa, reais, type Ave, type Estado, type Oferta,
} from './estado.ts'
import { Barra, Icone, Sprite, arteDe } from './pecas.tsx'

export const ATIVIDADES: Record<Atividade, [nome: string, efeito: string]> = {
  voadeira: ['Voadeira', 'Ganha fôlego e forma. Gasta energia.'],
  passeio: ['Passeio', 'Melhora o temperamento e acalma.'],
  parelha: ['Parelha', 'Disputa de canto: sobe a fibra e o fogo. Cansa muito.'],
  escuta: ['Escuta', 'Gravação da espécie: melhora o ritmo.'],
  enfemear: ['Enfemear', 'Perto da fêmea, o fogo sobe rápido.'],
  descanso: ['Descanso', 'Recupera energia e baixa o fogo.'],
}
const ATRIBUTOS = [
  ['fibra', 'Fibra'], ['ritmo', 'Ritmo'], ['folego', 'Fôlego'], ['regularidade', 'Regularidade'], ['temperamento', 'Temperamento'],
] as const
const descreve = (a: Ave) =>
  `${ESPECIES[a.especie]}, ${a.sexo === 'macho' ? 'macho' : 'fêmea'}, ${a.anos} ${a.anos === 1 ? 'ano' : 'anos'}`

const Retrato = ({ ave, escala = 3 }: { ave: Ave; escala?: number }) => (
  <div className="retrato-ave">
    <Sprite nome={`ave-${arteDe(ave)}`} largura={72} altura={60} escala={escala} />
  </div>
)

export function Caderno({ estado, aoAbrir }: { estado: Estado; aoAbrir: (id: string) => void }) {
  return (
    <ul className="caderno">
      {estado.aves.map((a) => (
        <li key={a.id}>
          <button type="button" onClick={() => aoAbrir(a.id)}>
            <Sprite nome={`ave-${arteDe(a)}`} largura={72} altura={60} escala={1} />
            <span className="dados">
              <b>{a.nome}</b>
              <small className="especie">{ESPECIES[a.especie]}</small>
              <small>{a.plano.map((p) => ATIVIDADES[p][0]).join(' e ')}</small>
              <Barra nome="Energia" valor={a.estados.energia} cor={a.estados.energia < 45 ? 'telha' : 'mata'} />
              <Barra nome="Forma" valor={a.estados.forma} cor="azul" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export function Ficha({ ave, estado, aoPlanejar }: {
  ave: Ave; estado: Estado; aoPlanejar: (turno: 0 | 1, a: Atividade) => void
}) {
  const macho = ave.sexo === 'macho'
  const pode = (a: Atividade) => {
    if (!macho) return a === 'voadeira' || a === 'descanso'
    const outras = estado.aves.filter((o) => o.id !== ave.id && o.especie === ave.especie)
    if (a === 'parelha') return outras.some((o) => o.sexo === 'macho')
    if (a === 'enfemear') return outras.some((o) => o.sexo === 'femea')
    return true
  }
  const historico = estado.resultados.filter((r) => r.ave === ave.nome)
  return (
    <div className="ficha">
      <div className="lado">
        <Retrato ave={ave} escala={4} />
        <p>
          <b>{descreve(ave)}</b>
          <br />
          {ave.nota}
        </p>
        <dl>
          <div><dt>Pai</dt><dd>{ave.pai}</dd></div>
          <div><dt>Mãe</dt><dd>{ave.mae}</dd></div>
          <div><dt>Etapas</dt><dd>{historico.length}</dd></div>
          <div><dt>Pontos</dt><dd>{historico.reduce((s, r) => s + r.pontos, 0)}</dd></div>
        </dl>
      </div>
      <div className="lado">
        <div className="barras">
          <Barra nome="Forma" valor={ave.estados.forma} cor="mata" />
          <Barra nome="Energia" valor={ave.estados.energia} cor="mata" />
          {macho && <Barra nome="Fogo" valor={ave.estados.fogo} cor="telha" />}
        </div>
        <div className="barras">
          {ATRIBUTOS.map(([c, n]) => (
            <Barra key={c} nome={n} valor={ave.atributos?.[c]} cor="azul" faixa={faixa(ave, c)} />
          ))}
          <small>A faixa listrada é o potencial estimado.{!macho && ' O valor da fêmea aparece nos filhotes.'}</small>
        </div>
        {([0, 1] as const).map((t) => (
          <fieldset key={t}>
            <legend>{t ? 'Tarde' : 'Manhã'}</legend>
            <div className="fichas">
              {(Object.keys(ATIVIDADES) as Atividade[]).filter((a) => macho || pode(a)).map((a) => (
                <button key={a} type="button" aria-pressed={ave.plano[t] === a} disabled={!pode(a) && ave.plano[t] !== a} onClick={() => aoPlanejar(t, a)}>
                  {ATIVIDADES[a][0]}
                </button>
              ))}
            </div>
            <small>{ATIVIDADES[ave.plano[t]][1]}</small>
          </fieldset>
        ))}
        {macho && !pode('parelha') && <small>Parelha pede outro macho da mesma espécie no quintal.</small>}
      </div>
    </div>
  )
}

export function Mercado({ estado, aoComprar }: { estado: Estado; aoComprar: (o: Oferta) => void }) {
  const livres = OFERTAS.filter((o) => !estado.comprados.includes(o.ave.id))
  return (
    <>
      <p>
        Você tem {reais(estado.dinheiro)} e {VAGAS - estado.aves.length} de {VAGAS} gaiolas livres. Todas as aves têm anilha e nota.
      </p>
      <div className="vitrine">
        {livres.map((o) => (
          <article key={o.ave.id}>
            <Retrato ave={o.ave} />
            <h3>{o.ave.nome}</h3>
            <p>{descreve(o.ave)}<br />{o.ave.nota}</p>
            <button type="button" className="principal" onClick={() => aoComprar(o)}>
              Comprar por {reais(o.preco)}
            </button>
          </article>
        ))}
        {!livres.length && <p>O mural está vazio. Ofertas novas chegam em outra versão do jogo.</p>}
      </div>
    </>
  )
}

export function Contas({ estado, aoRecomecar }: { estado: Estado; aoRecomecar: () => void }) {
  const { linhas, sobra } = contasDaSemana(estado)
  return (
    <div className="ficha">
      <div className="lado">
        <h3>Toda semana</h3>
        <table>
          <tbody>
            {linhas.map(([n, v]) => (
              <tr key={n}><td>{n}</td><td>{v > 0 ? '+' : '-'} {reais(Math.abs(v))}</td></tr>
            ))}
            <tr className="total"><td>Sobra</td><td>{reais(sobra)}</td></tr>
          </tbody>
        </table>
        <small>Prêmio no Bairro: {PREMIOS.map(reais).join(', ')} do 1° ao 5°.</small>
      </div>
      <div className="lado">
        <h3>Temporada</h3>
        {estado.resultados.length ? (
          <table>
            <tbody>
              {estado.resultados.map((r) => (
                <tr key={r.semana}>
                  <td>Etapa {numeroDaEtapa(r.semana)}, {r.ave}</td>
                  <td>{r.posicao ? `${r.posicao}°, ${r.pontos} pontos` : 'Fora da final'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>Nenhuma etapa disputada ainda.</p>
        )}
        <p><small>O jogo se salva sozinho neste navegador.</small></p>
        <button type="button" onClick={() => confirm('Apagar esta carreira e começar outra?') && aoRecomecar()}>
          Começar do zero
        </button>
      </div>
    </div>
  )
}

export function Obra({ qual, estado, aoComecar }: { qual: 'voadeira' | 'escuta'; estado: Estado; aoComecar: () => void }) {
  const o = estado[qual]
  const [treino, texto] = qual === 'voadeira'
    ? ['Voadeira', 'Espaço para bater asa é o que dá fôlego. Do jeito que está, serve para o gasto.']
    : ['Escuta', 'Aqui o passarinho ouve gravação de campeão sem barulho de rua. Falta uma caixa de som decente.']
  return (
    <div className="obra">
      <Icone nome="obra" tam={72} />
      <div>
        <p>{texto}</p>
        <p>
          {o.nivel
            ? `Reforma pronta: o treino de ${treino} rende 25% a mais.`
            : o.semanas
              ? `Obra em andamento. Falta ${o.semanas === 1 ? '1 semana' : `${o.semanas} semanas`}.`
              : `Com a reforma, o treino de ${treino} rende 25% a mais. Leva 2 semanas.`}
        </p>
        {!o.nivel && !o.semanas && (
          <button type="button" className="principal" onClick={aoComecar}>
            Reformar por {reais(CUSTO_OBRA)}
          </button>
        )}
      </div>
    </div>
  )
}

