import { MINHA, type Torneio } from './preparar.ts'

export function Resultado({ torneio, aoRecomecar }: { torneio: Torneio; aoRecomecar: () => void }) {
  const linhas = torneio.linhas.filter((l, i) => (l.posicao !== null && i < 10) || l.aveId === MINHA)
  return (
    <section className="resultado">
      <h2>Resultado</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Lugar</th>
            <th scope="col">Ave e criadouro</th>
            <th scope="col">Cantos</th>
            <th scope="col">Pontos</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={l.aveId} className={l.aveId === MINHA ? 'minha' : ''}>
              <td>{l.posicao ? `${l.posicao}º` : l.situacao === 'desclassificada' ? 'Desclass.' : 'Fora'}</td>
              <td>
                <b>{torneio.nomes.get(l.aveId)}</b>
                <small>{torneio.criadouros.get(l.aveId)}</small>
              </td>
              <td>{l.cantosFinal ?? '-'}</td>
              <td>{l.pontos}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button type="button" className="principal" onClick={aoRecomecar}>
        Novo torneio
      </button>
    </section>
  )
}
