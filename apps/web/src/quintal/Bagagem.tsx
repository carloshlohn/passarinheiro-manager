import { useEffect, useState } from 'react'
import { desempacotar, empacotar } from './bagagem.ts'
import { data, reais, type Estado } from './estado.ts'

/** Leva a carreira para outro endereço, navegador ou aparelho. */
export function Bagagem({ estado, soAbrir, aoAbrir }: { estado: Estado; soAbrir: boolean; aoAbrir: (e: Estado) => void }) {
  const [codigo, setCodigo] = useState('')
  const [colado, setColado] = useState('')
  const [recado, setRecado] = useState('')
  const [achada, setAchada] = useState<Estado | null>(null)
  useEffect(() => {
    if (soAbrir) return
    let vale = true
    empacotar(estado).then((c) => vale && setCodigo(c), () => vale && setRecado('Este navegador não consegue gerar o código. Atualize-o e tente de novo.'))
    return () => {
      vale = false
    }
  }, [estado, soAbrir])

  const conferir = async (texto: string) => {
    const r = await desempacotar(texto)
    setAchada(typeof r === 'string' ? null : r)
    setRecado(typeof r === 'string' ? r : '')
  }
  const baixar = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([codigo], { type: 'text/plain' }))
    a.download = 'minha-carreira-passarinheiro.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setRecado('Arquivo salvo. No outro lugar, use "Abrir arquivo".')
  }
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo)
      setRecado('Código copiado. No outro lugar, cole no campo "Código da carreira".')
    } catch {
      setRecado('O navegador não deixou copiar. Use "Baixar arquivo".')
    }
  }
  return (
    <>
      {!soAbrir && (
        <fieldset>
          <legend>Levar daqui</legend>
          <p>Salve um arquivo ou copie o código. Esta carreira continua aqui.</p>
          <div className="fichas">
            <button type="button" className="principal" disabled={!codigo} onClick={baixar}>Baixar arquivo</button>
            <button type="button" disabled={!codigo} onClick={copiar}>Copiar código</button>
          </div>
        </fieldset>
      )}
      <fieldset>
        <legend>Abrir aqui</legend>
        <label htmlFor="arquivo-da-carreira">Abrir arquivo</label>
        <input id="arquivo-da-carreira" type="file" accept=".txt,text/plain" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) await conferir(await f.text()) }} />
        <label htmlFor="codigo-da-carreira">Código da carreira</label>
        <textarea id="codigo-da-carreira" rows={3} value={colado} spellCheck={false} placeholder="PASSARINHEIRO1:..." onChange={(ev) => setColado(ev.target.value)} />
        <button type="button" disabled={!colado.trim()} onClick={() => void conferir(colado)}>Conferir código</button>
      </fieldset>
      {achada && (
        <div className="contrato">
          <h3>Carreira encontrada</h3>
          <p>{data(achada.semana)}, ano {achada.ano}. {reais(achada.dinheiro)}, reputação {Math.floor(achada.reputacao)} e {achada.aves.length} aves.</p>
          {!soAbrir && <p className="alerta-texto">Ela vai substituir a carreira que está aberta agora.</p>}
          <button type="button" className="principal" onClick={() => aoAbrir(achada)}>Continuar esta carreira</button>
        </div>
      )}
      <p role="alert">{recado}</p>
    </>
  )
}
