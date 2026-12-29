import { parseArgs } from 'node:util'
import {
  placarNoMinuto,
  simularClassificatoria,
  simularFinal,
  vizinhasDe,
  type Entrada,
  type ResultadoProva,
} from '@passarinheiro/motor'
import { narrar } from '../apps/web/src/narracao/narrar.ts'
import { gerarRoda, minhaAve } from '../apps/web/src/rivais/aves-ficticias.ts'

const USO = `Uso: npm run roda -- [opções]
  --especie coleiro|trinca   espécie da roda (coleiro)
  --aves 40                  total de aves, de 2 a 300
  --media 35                 nível das rivais, de 5 a 99
  --minha 45                 nível da Faísca, de 5 a 99
  --semente texto            repete o mesmo torneio (roda)`

function lerOpcoes(args: string[]): { entrada: Entrada } | { erro: string } | { ajuda: true } {
  let v
  try {
    v = parseArgs({
      args,
      options: {
        especie: { type: 'string', default: 'coleiro' },
        aves: { type: 'string', default: '40' },
        media: { type: 'string', default: '35' },
        minha: { type: 'string', default: '45' },
        semente: { type: 'string', default: 'roda' },
        ajuda: { type: 'boolean', default: false },
      },
    }).values
  } catch (e) {
    return { erro: `Opção não reconhecida. ${(e as Error).message}` }
  }
  if (v.ajuda) return { ajuda: true }
  const { especie, semente } = v
  if (especie !== 'coleiro' && especie !== 'trinca') return { erro: '--especie aceita coleiro ou trinca.' }

  const numeros = { aves: Number(v.aves), media: Number(v.media), minha: Number(v.minha) }
  for (const [nome, minimo, maximo] of [['aves', 2, 300], ['media', 5, 99], ['minha', 5, 99]] as const) {
    const n = numeros[nome]
    if (!Number.isInteger(n) || n < minimo || n > maximo) {
      return { erro: `--${nome} aceita números inteiros de ${minimo} a ${maximo}.` }
    }
  }
  const rivais = gerarRoda({ quantidade: numeros.aves - 1, media: numeros.media, semente })
  return { entrada: { especie, semente, inscritos: [minhaAve(numeros.minha), ...rivais] } }
}

export function rodarNoTerminal(args: string[]): string {
  const lido = lerOpcoes(args)
  if ('ajuda' in lido) return USO
  if ('erro' in lido) return `${lido.erro}\n\n${USO}`
  const { entrada } = lido
  const nomes = new Map(entrada.inscritos.map((a) => [a.id, a.nome]))
  const criadouros = new Map(entrada.inscritos.map((a) => [a.id, a.criador.nome]))
  const saida: string[] = []

  const contar = (titulo: string, fase: string, prova: ResultadoProva) => {
    const { desempenhos, eventos } = prova
    const minutos = desempenhos[0]?.porMinuto.length ?? 0
    saida.push('', `=== ${titulo}: ${desempenhos.length} aves, ${minutos} minutos ===`)
    const eu = desempenhos.findIndex((d) => d.aveId === 'minha')
    if (eu >= 0) {
      const vizinhas = vizinhasDe(eu, desempenhos.length).map(
        (i) => `${nomes.get(desempenhos[i]!.aveId)} (estaca ${i + 1})`,
      )
      saida.push(`Estaca ${eu + 1} para Faísca.${vizinhas.length ? ` Ao lado: ${vizinhas.join(' e ')}.` : ''}`)
    }
    saida.push('')
    const falas = narrar({ eventos, desempenhos, nomes, minhas: new Set(['minha']), semente: `${entrada.semente}/${fase}` })
    for (let m = 1; m <= minutos; m++) {
      for (const f of falas) if (f.minuto === m) saida.push(`${String(m).padStart(2)}' ${f.texto}`)
      if (m % 5 === 0) {
        const mostrar = placarNoMinuto(prova, m).filter((l, i) => i < 3 || l.aveId === 'minha')
        const placar = mostrar.map((l) => `${l.posicao}º ${nomes.get(l.aveId)} ${l.cantos}`)
        saida.push(`    [${m} min] ${placar.join('  ')}`)
      }
    }
  }

  const especie = entrada.especie === 'coleiro' ? 'coleiro' : 'trinca-ferro'
  saida.push(`TORNEIO DE FIBRA DE ${especie.toUpperCase()}`)
  const classificatoria = simularClassificatoria(entrada)
  contar('CLASSIFICATÓRIA', 'classificatoria', classificatoria.prova)
  const passou = classificatoria.finalistas.indexOf('minha')
  const placar = placarNoMinuto(classificatoria.prova, Infinity)
  const meu = placar.find((l) => l.aveId === 'minha')
  const empatou = placar.filter((l) => l.posicao === meu?.posicao).length > 1 ? ' no desempate' : ''
  saida.push(
    '',
    `Passam ${classificatoria.finalistas.length} para a final. ` +
      (passou >= 0 ? `Faísca passou em ${passou + 1}º${empatou}.` : 'Faísca ficou fora.'),
  )

  const { final, linhas } = simularFinal(entrada, classificatoria, [])
  contar('FINAL', 'final', final)
  saida.push('', '=== RESULTADO ===')
  linhas.forEach((l, i) => {
    if (l.posicao === null ? l.aveId !== 'minha' : i >= 10 && l.aveId !== 'minha') return
    const motivo = l.situacao === 'desclassificada' ? 'desclassificada' : 'não classificada'
    const nome = l.aveId === 'minha' ? `${nomes.get(l.aveId)} (você)` : nomes.get(l.aveId)!
    saida.push(
      l.posicao === null
        ? `  -  ${nome}: ${motivo}`
        : `${String(l.posicao).padStart(3)}  ${nome.padEnd(18)} ${criadouros.get(l.aveId)!.padEnd(24)} ` +
            `${String(l.cantosFinal).padStart(3)} cantos  ${l.pontos} pts`,
    )
  })
  return saida.join('\n')
}

if (import.meta.filename === process.argv[1]) console.log(rodarNoTerminal(process.argv.slice(2)))
