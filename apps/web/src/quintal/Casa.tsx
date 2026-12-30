import { CONFIANCA_ALTA, JANTAR, PARA_VOLTAR, confessar, humor, jantar, perdaAoConfessar } from './casa.ts'
import { abs } from './aves.ts'
import { falar } from './criador.ts'
import { reais, type Estado } from './estado.ts'
import { rostoDe } from './Papo.tsx'
import { Pessoa } from './Pessoa.tsx'
import { mudarFolga } from './oficina.ts'
import { Barra, Sprite } from './pecas.tsx'

type Mudar = (r: Estado | string, ok: string) => void

/** Como andam as coisas em casa. */
export function Familia({ estado, aoMudar }: { estado: Estado; aoMudar: Mudar }) {
  const { casa, criador } = estado
  const f = (t: string) => falar(t, criador)
  const rosto = rostoDe('renata', criador)
  const naFolga = estado.folga === 'familia'
  if (casa.separado) {
    const podeTentar = estado.avisos.includes('renata-liga') && casa.separacoes < 2
    return (
      <div className="obra">
        <Sprite nome={rosto} largura={72} altura={72} escala={2} />
        <div>
          <h3>Vocês estão separados</h3>
          <p>
            {podeTentar
              ? f(`[Ela/Ele] topou conversar. Passe ${PARA_VOLTAR} fins de semana com [ela/ele] para tentar de novo. Já foram ${casa.tentativas}.`)
              : casa.separacoes > 1 ? f('[A Renata seguiu a vida dela/O Rafael seguiu a vida dele]. Vocês se cumprimentam na feira, e é só.') : f('[Ela/Ele] pediu um tempo sem conversa. Quem sabe mais para a frente.')}
          </p>
          {podeTentar && <button type="button" className="principal" disabled={naFolga} onClick={() => aoMudar(mudarFolga(estado, 'familia'), 'Fim de semana: conversar com [a Renata/o Rafael]')}>{naFolga ? 'Fim de semana marcado' : 'Marcar o fim de semana'}</button>}
        </div>
      </div>
    )
  }
  const espera = casa.jantouEm ? casa.jantouEm + JANTAR.espera - abs(estado) : 0
  return (
    <div className="ficha">
      <div className="lado">
        <div className="espelho"><Pessoa criador={estado.criador} escala={2} /><Sprite nome={rosto} largura={72} altura={72} escala={2} /></div>
        <Barra nome="Confiança" valor={casa.confianca} cor={casa.confianca < 40 ? 'telha' : casa.confianca < 60 ? 'manga' : 'mata'} />
        <p>{f(humor(casa.confianca))}.</p>
        {casa.ultimato > 0 && <p className="alerta-texto">{f('[Ela/Ele] deu um ultimato. Se a confiança zerar, acabou.')}</p>}
        <small>{f(`A partir de ${CONFIANCA_ALTA}, [ela/ele] assume as contas e sobra mais dinheiro toda semana.`)}</small>
      </div>
      <div className="lado">
        <h3>Cuidar do casamento</h3>
        <button type="button" className="principal" disabled={espera > 0} onClick={() => aoMudar(jantar(estado), 'Que noite boa')}>
          {espera > 0 ? `Jantar de novo em ${espera === 1 ? '1 semana' : `${espera} semanas`}` : `Levar para jantar por ${reais(JANTAR.preco)}`}
        </button>
        <button type="button" aria-pressed={naFolga} onClick={() => aoMudar(mudarFolga(estado, naFolga ? 'aves' : 'familia'), naFolga ? 'Fim de semana: cuidar das aves' : 'Fim de semana: ficar com [a Renata/o Rafael]')}>{f('Passar os fins de semana com [ela/ele]')}</button>
        <small>O jantar sobe {JANTAR.ganho}, e cada fim de semana sobe 3. Pódio também alegra a casa. Saldo negativo derruba 3 por semana.</small>
        <h3>{f('O que [ela/ele] não sabe')}</h3>
        {casa.segredos.length ? (
          <ul className="lista-de-venda">
            {casa.segredos.map((s, i) => (
              <li key={`${s.ave}${s.desde}`}>
                <div>
                  <h3>{s.ave}</h3>
                  <p>Custou {reais(s.preco)}. {s.dito ? `Você disse ${reais(s.dito)}.` : s.rolo ? 'Você disse que foi elas por elas.' : 'Você disse que ganhou de presente.'}</p>
                  <button type="button" onClick={() => aoMudar(confessar(estado, i), 'Melhor ouvir de você')}>Contar a verdade<small>perde {perdaAoConfessar(s)}</small></button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p>Nada. Dormir tranquilo não tem preço.</p>}
      </div>
    </div>
  )
}
