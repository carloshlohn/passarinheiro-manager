import { useEffect, useRef, useState } from 'react'
import { abs, type Ave } from './aves.ts'
import { reais, type Estado } from './estado.ts'
import type { Imagens } from './imagens.ts'
import { Icone, Sprite } from './pecas.tsx'
import {
  ACLIMATACAO, CABEM, CASAIS_NO_VIVEIRO, CUSTO_FRENTE, EXAME_DO_CASAL, FRENTES, LEGADO, RESERVA, abrirPortas, abrirReserva, candidatos, chanceDeFirmar,
  enviarCasal, epocaDeSoltura, faltaParaAReserva, melhorarFrente, pronto, prontosParaSoltar, saoParentes, type Frente, type Soltura,
} from './reserva.ts'

const semanas = (n: number) => (n === 1 ? '1 semana' : `${n} semanas`)
/** Pousos dos bicudos livres: buritis, capim e beira do brejo. */
const POUSOS = [[16, 30], [92, 36], [60, 128], [118, 134], [30, 118], [176, 136], [100, 92], [8, 140], [150, 142], [205, 30], [294, 32], [200, 128], [76, 146], [44, 96], [130, 90], [186, 92]] as const

function Vereda({ img, estado, aberta }: { img: Imagens; estado: Estado; aberta: boolean }) {
  const tela = useRef<HTMLCanvasElement>(null)
  const { frentes, povo, viveiro } = estado.reserva!
  const nivel = frentes.vereda
  const presas = viveiro.length
  useEffect(() => {
    const g = tela.current?.getContext('2d')
    if (!g) return
    let t = 0
    const s = (nome: string, x: number, y: number, q = 0, n = 1) => {
      const im = img.get(nome)
      if (im) g.drawImage(im, (q * im.width) / n, 0, im.width / n, im.height, Math.round(x), Math.round(y), im.width / n, im.height)
    }
    const quadro = () => {
      g.setTransform(4, 0, 0, 4, 0, 0)
      g.imageSmoothingEnabled = false
      s(`vereda-${nivel}`, 0, 0, t % 16 < 8 ? 0 : 1, 2)
      POUSOS.slice(0, Math.min(POUSOS.length, Math.ceil(povo / 2.5))).forEach(([x, y], i) => s(i % 2 ? 'mini-femea' : 'mini-bicudo', x, y, (t + i * 5) % 13 < 2 ? 1 : 0, 2))
      for (let i = 0; i < presas * 2; i++) s(i % 2 ? 'mini-femea' : 'mini-bicudo', 232 + (i % 4) * 16, i < 4 ? 98 : 110, (t + i * 3) % 11 < 2 ? 1 : 0, 2)
      s('vereda-porta', 227, 94, aberta ? 1 : 0, 2)
      // as aves saem sozinhas, sem ninguém espantar
      if (aberta) for (let i = 0; i < 6; i++) {
        const p = t - i * 5
        if (p > 0 && p < 60) s(i % 2 ? 'mini-femea' : 'mini-bicudo', 236 - p * 4, 108 - p * 1.7 + Math.sin(p / 3) * 4, p % 4 < 2 ? 1 : 0, 2)
      }
      t++
    }
    quadro()
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(quadro, 130)
    return () => clearInterval(id)
  }, [img, nivel, povo, presas, aberta])
  return <canvas ref={tela} className="vereda" width={1280} height={640} role="img" aria-label="A vereda vista do mirante" />
}

function Escolher({ titulo, aves, escolhida, aoEscolher }: { titulo: string; aves: Ave[]; escolhida?: string; aoEscolher: (id: string) => void }) {
  return (
    <fieldset>
      <legend>{titulo}</legend>
      <div className="fichas">
        {aves.map((a) => (
          <button key={a.id} type="button" className="par" aria-pressed={a.id === escolhida} onClick={() => aoEscolher(a.id)}>
            <Sprite nome={`ave-${a.sexo === 'macho' ? 'bicudo' : 'femea'}`} largura={72} altura={60} escala={1} />{a.nome}
          </button>
        ))}
        {!aves.length && <p>Nenhum bicudo livre agora.</p>}
      </div>
    </fieldset>
  )
}

export function Reserva({ img, estado, aoMudar }: { img: Imagens; estado: Estado; aoMudar: (r: Estado | string, ok: string) => void }) {
  const [machoId, setMacho] = useState<string>()
  const [femeaId, setFemea] = useState<string>()
  const [soltura, setSoltura] = useState<Soltura | null>(null)
  const r = estado.reserva
  if (!r) {
    const falta = faltaParaAReserva(estado)
    return (
      <div className="obra">
        <Sprite nome="rosto-iara" largura={72} altura={72} escala={2} />
        <div>
          <p>O bicudo quase sumiu da natureza, de tanto ser capturado para gaiola. Hoje existe muito mais bicudo em criadouro do que solto. Quem cria direito pode ajudar a trazer ele de volta.</p>
          <p>A parceria custa {reais(RESERVA.preco)}, entre licença ambiental e viveiro na vereda, e mais {reais(RESERVA.semanal)} por semana.</p>
          <button type="button" className="principal" disabled={!!falta} onClick={() => aoMudar(abrirReserva(estado), 'A reserva agora é parceira')}>Entrar na parceria</button>
          {falta && <small>{falta}</small>}
        </div>
      </div>
    )
  }
  const machos = candidatos(estado, 'macho')
  const femeas = candidatos(estado, 'femea')
  const m = machos.length === 1 ? machos[0] : machos.find((a) => a.id === machoId)
  const f = femeas.length === 1 ? femeas[0] : femeas.find((a) => a.id === femeaId)
  const prontos = prontosParaSoltar(estado)
  const parentes = m && f && saoParentes(m, f, estado)
  return (
    <>
      <Vereda key={soltura ? 'solta' : 'calma'} img={img} estado={estado} aberta={!!soltura} />
      {soltura && (
        <div className="contrato campeoes" role="status">
          <h3>As portas estão abertas</h3>
          <p>
            {soltura.casais.map((c) => `${c.macho} e ${c.femea}`).join(', ')} saíram sem pressa, cada um no seu tempo.{' '}
            {soltura.firmaram ? `Depois de um mês de binóculo, a equipe viu ${soltura.firmaram} de ${soltura.casais.length * 2} firmes na vereda.` : 'A equipe procurou por um mês e não achou nenhum. Acontece, e a gente tenta de novo.'}
          </p>
        </div>
      )}
      <dl className="numeros">
        <div><dt>Bicudos livres</dt><dd>{r.povo}</dd></div>
        <div><dt>Soltos por você</dt><dd>{r.soltos}</dd></div>
        <div><dt>Nascidos livres</dt><dd>{r.nascidos}</dd></div>
        <div><dt>Famílias</dt><dd>{r.linhagens.length}</dd></div>
      </dl>
      <p>
        {r.legado
          ? 'O bicudo voltou. A vereda agora se sustenta com quem nasceu nela, e a sua porteira continua aberta.'
          : `O objetivo é chegar a ${LEGADO.povo} bicudos livres, de ${LEGADO.linhagens} famílias. A vereda, hoje, sustenta ${CABEM[r.frentes.vereda]}. A contagem sai todo ano, no começo de abril.`}
      </p>
      <div className="ficha">
        <div className="lado">
          <h3>Viveiro na vereda</h3>
          {r.viveiro.length ? (
            <ul className="tacas">
              {r.viveiro.map((c) => (
                <li key={`${c.entrada}${c.macho}`}><Icone nome="ave" /><span>{c.macho} e {c.femea}<small>{pronto(c, estado) ? epocaDeSoltura(estado.semana) ? 'Prontos para sair' : 'Prontos. Esperam setembro' : `Mais ${semanas(ACLIMATACAO - (abs(estado) - c.entrada))} se acostumando com a mata`}</small></span></li>
              ))}
            </ul>
          ) : <p>Vazio. Os casais passam {semanas(ACLIMATACAO)} aqui antes de ganhar a mata.</p>}
          <button
            type="button" className="principal" disabled={!prontos.length}
            onClick={() => {
              const x = abrirPortas(estado)
              if (typeof x === 'string') return aoMudar(x, '')
              setSoltura(x.soltura)
              aoMudar(x.estado, 'Portas abertas')
            }}
          >
            Abrir as portas
          </button>
          <small>A soltura vai de setembro a março, quando o capim tem semente.</small>
          <h3>Mandar um casal</h3>
          {r.viveiro.length >= CASAIS_NO_VIVEIRO ? <p>Os {CASAIS_NO_VIVEIRO} lugares estão ocupados.</p> : (
            <>
              <Escolher titulo="Macho" aves={machos} escolhida={m?.id} aoEscolher={setMacho} />
              <Escolher titulo="Fêmea" aves={femeas} escolhida={f?.id} aoEscolher={setFemea} />
              {m && f && (
                <>
                  <p className={parentes ? 'alerta-texto' : ''}>{parentes ? 'São parentes. Solta de parente deixa a população fraca.' : `Cada um tem perto de ${Math.round(chanceDeFirmar(m, f, estado) * 100)}% de chance de se firmar.`}</p>
                  <button
                    type="button" disabled={parentes || estado.dinheiro < EXAME_DO_CASAL}
                    onClick={() => confirm(`${m.nome} e ${f.nome} vão para a reserva e não voltam. Confirma?`) && aoMudar(enviarCasal(estado, m.id, f.id), `${m.nome} e ${f.nome} foram para a vereda`)}
                  >
                    Fazer os exames e levar por {reais(EXAME_DO_CASAL)}
                  </button>
                </>
              )}
            </>
          )}
        </div>
        <div className="lado">
          <h3>Cuidar da reserva</h3>
          {(Object.keys(FRENTES) as Frente[]).map((q) => {
            const n = r.frentes[q]
            const custo = CUSTO_FRENTE[n + 1]
            return (
              <div key={q} className="contrato">
                <h3>{FRENTES[q].nome}<small> nível {n} de 3</small></h3>
                <p>{FRENTES[q].faz}</p>
                {custo ? (
                  <button type="button" disabled={estado.dinheiro < custo} onClick={() => aoMudar(melhorarFrente(estado, q), FRENTES[q].obras[n]!)}>{FRENTES[q].obras[n]} por {reais(custo)}</button>
                ) : <small>Completo.</small>}
              </div>
            )
          })}
          {r.censo.length > 0 && (
            <>
              <h3>Contagem de abril</h3>
              <ol className="censo">{r.censo.slice(-8).map((c) => <li key={c.ano}><b>{c.povo}</b><i style={{ height: `${Math.max(3, (c.povo / Math.max(LEGADO.povo, ...r.censo.map((x) => x.povo))) * 90)}px` }} /><small>ano {c.ano}</small></li>)}</ol>
            </>
          )}
        </div>
      </div>
    </>
  )
}
