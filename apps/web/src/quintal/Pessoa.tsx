import { useState, type CSSProperties } from 'react'
import { TAMANHO_DO_NOME_DO_CRIADOR, TONS, criadorPadrao, falar, mulherPadrao, salvarCriador, type Criador, type Traco } from './criador.ts'
import type { Estado } from './estado.ts'
import { url, type Imagens } from './imagens.ts'

type Corpo = 'rosto' | 'gente'
const MEDIDAS: Record<Corpo, [number, number]> = { rosto: [72, 72], gente: [20, 34] }
const mulher = (c: Criador) => (c.genero === 'mulher' ? 1 : 0)
/** De trás para a frente: [folha, linha, coluna, colunas]. */
function camadas(c: Criador, corpo: Corpo, quadro: 0 | 1): [string, number, number, number][] {
  const g = corpo === 'gente'
  const fio = (tipo: number) => tipo * TONS.corDoCabelo.length + c.corDoCabelo
  return [
    ['tras', fio(c.cabelo), 0, 1],
    ...(g ? [['corpo', mulher(c) * 4 + c.pele, quadro, 2], ['camisa', c.roupa, quadro, 2]] as [string, number, number, number][]
      : [['camisa', c.roupa, 0, 1], ['corpo', mulher(c) * 4 + c.pele, quadro, 2]] as [string, number, number, number][]),
    ['barba', fio(c.barba), g ? 0 : quadro, g ? 1 : 2],
    ['cabelo', fio(c.cabelo), g ? 0 : mulher(c), g ? 1 : 2],
    ['chapeu', c.chapeu, 0, 1],
  ].map(([n, ...r]) => [`criador-${corpo}-${n}`, ...r] as [string, number, number, number])
}
const LINHAS = { tras: 40, camisa: 8, corpo: 8, barba: 15, cabelo: 40, chapeu: 4 }

export function Pessoa({ criador, corpo = 'rosto', escala, quadro = 0 }: { criador: Criador; corpo?: Corpo; escala: number; quadro?: 0 | 1 }) {
  const [l, a] = MEDIDAS[corpo]
  return (
    <span className="pessoa" style={{ width: l * escala, height: a * escala }}>
      {camadas(criador, corpo, quadro).map(([folha, linha, coluna, colunas]) => (
        <span key={folha} className="px" style={{
          backgroundImage: `url(${url(folha)})`,
          backgroundSize: `${l * colunas * escala}px ${a * LINHAS[folha.split('-')[2] as keyof typeof LINHAS] * escala}px`,
          backgroundPosition: `${-coluna * l * escala}px ${-linha * a * escala}px`,
        } as CSSProperties} />
      ))}
    </span>
  )
}

const prontas = new Map<string, HTMLCanvasElement>()
/** A pessoa de pé, com o mesmo contorno escuro das outras figuras do quintal. */
export function figura(img: Imagens, c: Criador, quadro: 0 | 1): HTMLCanvasElement | null {
  const chave = JSON.stringify([c, quadro])
  const feita = prontas.get(chave)
  if (feita) return feita
  const [l, a] = MEDIDAS.gente
  const tela = document.createElement('canvas')
  tela.width = l + 2
  tela.height = a + 2
  const g = tela.getContext('2d')
  if (!g) return null
  const pintar = (x: number, y: number) => {
    for (const [folha, linha, coluna] of camadas(c, 'gente', quadro)) {
      const im = img.get(folha)
      if (im) g.drawImage(im, coluna * l, linha * a, l, a, x, y, l, a)
    }
  }
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]] as const) pintar(x, y)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = '#1a1423'
  g.fillRect(0, 0, l + 2, a + 2)
  g.globalCompositeOperation = 'source-over'
  pintar(1, 1)
  if (prontas.size > 40) prontas.clear()
  prontas.set(chave, tela)
  return tela
}

const ROTULOS: Record<Traco, string> = { pele: 'Pele', cabelo: 'Cabelo', corDoCabelo: 'Cor do cabelo', barba: 'Barba', roupa: 'Camisa', chapeu: 'Chapéu' }
const sorteado = (n: number) => Math.floor(Math.random() * n)

/** Quem vai tocar o criadouro. */
export function CriarPersonagem({ estado, nova, aoSalvar, aoLevar }: {
  estado: Estado; nova: boolean; aoSalvar: (r: Estado | string) => void; aoLevar?: (() => void) | undefined
}) {
  const [c, setC] = useState<Criador>(() => ({ ...estado.criador, nome: estado.avisos.includes('criador') ? estado.criador.nome : '' }))
  const mudar = (t: Traco, passo: number) => setC({ ...c, [t]: (c[t] + passo + TONS[t].length) % TONS[t].length })
  const tracos = (Object.keys(ROTULOS) as Traco[]).filter((t) => t !== 'barba' || c.genero === 'homem')
  return (
    <form className="ficha personagem" onSubmit={(ev) => { ev.preventDefault(); aoSalvar(salvarCriador(estado, c)) }}>
      <div className="lado">
        <div className="espelho"><Pessoa criador={c} escala={3} /><Pessoa criador={c} corpo="gente" escala={3} /></div>
        <div className="batismo">
          <label htmlFor="nome-do-criador">Seu nome</label>
          <input id="nome-do-criador" value={c.nome} maxLength={TAMANHO_DO_NOME_DO_CRIADOR} autoComplete="off" onChange={(ev) => setC({ ...c, nome: ev.target.value })} />
        </div>
      </div>
      <div className="lado">
        <div className="fichas" role="group" aria-label="Gênero">
          {(['homem', 'mulher'] as const).map((g) => (
            <button key={g} type="button" aria-pressed={c.genero === g} onClick={() => {
              const base = g === 'mulher' ? mulherPadrao() : criadorPadrao()
              if (g !== c.genero) setC({ ...c, genero: g, cabelo: base.cabelo, barba: 0 })
            }}>{g === 'homem' ? 'Homem' : 'Mulher'}</button>
          ))}
          <button type="button" onClick={() => setC({
            ...c, ...Object.fromEntries(tracos.map((t) => [t, sorteado(TONS[t].length)])),
          })}>Sortear</button>
        </div>
        <ul className="tracos">
          {tracos.map((t) => (
            <li key={t}>
              <span>{ROTULOS[t]}</span>
              <button type="button" aria-label={`${ROTULOS[t]}: anterior`} onClick={() => mudar(t, -1)}>&lt;</button>
              <b aria-live="polite">{TONS[t][c[t]]}</b>
              <button type="button" aria-label={`${ROTULOS[t]}: próximo`} onClick={() => mudar(t, 1)}>&gt;</button>
            </li>
          ))}
        </ul>
        <small>{falar('Em casa, você é {casado com/casada com} [a Renata/o Rafael]. O dinheiro é dos dois.', c)}</small>
        <button className="principal" disabled={!c.nome.trim()}>{nova ? 'Começar no quintal do vô' : 'Salvar'}</button>
        {aoLevar && <button type="button" onClick={aoLevar}>Já tenho uma carreira</button>}
      </div>
    </form>
  )
}
