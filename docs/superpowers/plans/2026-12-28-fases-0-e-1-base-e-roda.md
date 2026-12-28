# Fases 0 e 1: Base e Roda. Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar o projeto publicável e ter um torneio de fibra completo, simulado com semente e narrado em texto no terminal.

**Architecture:** Monorepo npm. `packages/motor` é uma biblioteca pura que recebe aves e semente e devolve resultado e eventos. `apps/web` guarda a página e a narração. `ferramentas/roda.ts` liga os dois no terminal. `packages/banco` só nasce na fase 2.

**Tech Stack:** Node 22, TypeScript 6.0, Vite 8, React 19, Vitest 5, ESLint 10 com typescript-eslint 8, tsx 4.

**Spec:** `docs/superpowers/specs/2026-12-28-passarinheiro-manager-gdd-design.md` (seções 2.4, 4.1 a 4.3, 5.2, 5.3 e 6)

## Global Constraints

- TypeScript fixo em `~6.0`: o typescript-eslint 8.79 exige versão abaixo de 6.1 (a mais recente é a 7.1).
- `strict` e `noUncheckedIndexedAccess` ligados. Módulos ES.
- O motor não depende de tela, banco, relógio ou rede. `Math.random` e `Date` são proibidos nele, por lint.
- Código, nomes e textos em português, sem acento em identificadores.
- Todos os números de balanceamento ficam em `packages/motor/src/balanceamento.ts`.
- Nomes de aves e criadouros são fictícios.
- Commits pequenos, na branch `fase-0-1`. Push só com autorização do Carlos.

## Review Focus

1. Duas aves na roda: a mesma vizinha não pode contar duas vezes (Tarefa 3).
2. Todas desclassificadas na prova: o torneio termina com lista vazia, sem erro (Tarefa 4).
3. Atributo fora de 0 a 100 ou `NaN`: erro claro com o id da ave, nunca contagem `NaN` (Tarefa 3).
4. Todas as finalistas retiradas no intervalo: final vazia, sem travar (Tarefa 4).
5. Semente vazia ou com acento no terminal: funciona e repete o resultado (Tarefas 2 e 5).

## Arquivos

| Arquivo | Responsabilidade |
|---|---|
| `package.json`, `tsconfig.base.json`, `eslint.config.js`, `vitest.config.ts` | Workspaces e ferramentas |
| `.github/workflows/ci.yml` | Lint, tipos, testes e build a cada push |
| `apps/web/index.html`, `src/main.tsx`, `src/App.tsx`, `vite.config.ts` | Página publicável |
| `apps/web/src/narracao/narrar.ts`, `frases.ts` | Eventos em frases |
| `packages/motor/src/sorteio.ts` | Aleatoriedade com semente |
| `packages/motor/src/balanceamento.ts` | Parâmetros |
| `packages/motor/src/tipos.ts` | Tipos compartilhados |
| `packages/motor/src/prova.ts` | Uma prova, minuto a minuto |
| `packages/motor/src/torneio.ts` | Classificatória, final, desempate e pontos |
| `packages/motor/src/index.ts` | Exportações públicas |
| `ferramentas/aves-ficticias.ts`, `roda.ts`, `calibrar.ts` | Gerar roda, narrar e medir |

---

### Task 1: Base publicável

**Files:**
- Create: arquivos de ferramentas, CI e página da tabela acima; `packages/motor/package.json`; `packages/motor/src/index.ts`; `.gitignore`; `README.md`
- Test: `apps/web/src/App.test.tsx`

**Interfaces:**
- Produces: scripts na raiz `npm run dev`, `build`, `test`, `lint`, `tipos`; pacote `@passarinheiro/motor`, importável por `apps/web` e `ferramentas`.

- [ ] **Step 1:** Criar os workspaces `apps/*` e `packages/*`, com `"engines": {"node": ">=22.12"}`, e instalar as dependências da Tech Stack mais `@testing-library/react` e `jsdom`.
- [ ] **Step 2: Escrever o teste que falha**

```tsx
test('mostra o nome do jogo', () => {
  render(<App />)
  expect(screen.getByRole('heading', { name: 'Passarinheiro Manager' })).toBeTruthy()
})
```

- [ ] **Step 3:** Rodar `npm test`. Esperado: FAIL, `App` não existe.
- [ ] **Step 4:** Criar `App(): JSX.Element` com o título e a frase "Em construção: a roda vem primeiro." `index.html` com `lang="pt-BR"`.
- [ ] **Step 5:** No ESLint, para `packages/motor/**`, usar `no-restricted-properties` contra `Math.random` e `no-restricted-globals` contra `Date`, `window`, `document` e `fetch`.
- [ ] **Step 6:** Provar a regra: escrever `Math.random()` em `packages/motor/src/index.ts`, rodar `npm run lint` (esperado: erro) e remover.
- [ ] **Step 7:** Criar o CI com `npm ci`, `lint`, `tipos`, `test` e `build` em Node 22.
- [ ] **Step 8:** Rodar `npm run lint && npm run tipos && npm test && npm run build`. Esperado: tudo passa e `apps/web/dist/index.html` existe.
- [ ] **Step 9:** No README, documentar os comandos e a publicação no Cloudflare Pages: novo projeto ligado ao repositório, build `npm run build`, saída `apps/web/dist`, variável `NODE_VERSION=22`. **O Carlos cria esse projeto no painel dele.**
- [ ] **Step 10:** Commit: `Cria base do projeto com testes, lint e build`.

### Task 2: Sorteio com semente

**Files:** Create `packages/motor/src/sorteio.ts`; Test `packages/motor/src/sorteio.test.ts`

**Interfaces:**
- Produces:

```ts
export interface Sorteio {
  uniforme(): number                               // [0, 1)
  normal(media: number, desvio: number): number
  poisson(media: number): number                   // media <= 0 devolve 0
  inteiro(limite: number): number                  // 0 a limite-1
  embaralhar<T>(itens: readonly T[]): T[]          // não altera a entrada
}
export function criarSorteio(...partes: (string | number)[]): Sorteio
```

- [ ] **Step 1: Escrever os testes que falham**

```ts
const serie = (s: Sorteio) => Array.from({ length: 5 }, () => s.uniforme())

test('mesma chave repete a série', () =>
  expect(serie(criarSorteio('avô', 1, 'roda'))).toEqual(serie(criarSorteio('avô', 1, 'roda'))))
test('partes não se confundem ao juntar', () =>
  expect(serie(criarSorteio('a', 12))).not.toEqual(serie(criarSorteio('a1', 2))))
test('chave vazia funciona', () => {
  const v = criarSorteio('').uniforme()
  expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1)
})
test('médias corretas em 20.000 sorteios', () => {
  const s = criarSorteio('medias'); const n = 20000
  const media = (f: () => number) => Array.from({ length: n }, f).reduce((a, b) => a + b, 0) / n
  expect(media(() => s.uniforme())).toBeCloseTo(0.5, 1)
  expect(Math.abs(media(() => s.normal(10, 2)) - 10)).toBeLessThan(0.1)
  expect(Math.abs(media(() => s.poisson(9)) - 9)).toBeLessThan(0.15)
})
test('poisson de média zero ou negativa é zero', () => {
  expect(criarSorteio('p').poisson(0)).toBe(0)
  expect(criarSorteio('p').poisson(-3)).toBe(0)
})
test('embaralhar preserva itens e entrada', () => {
  const a = [1, 2, 3, 4, 5]
  expect([...criarSorteio('e').embaralhar(a)].sort()).toEqual([1, 2, 3, 4, 5])
  expect(a).toEqual([1, 2, 3, 4, 5])
})
```

- [ ] **Step 2:** Rodar `npm test -- sorteio`. Esperado: FAIL, módulo não existe.
- [ ] **Step 3:** Implementar. Chave: `JSON.stringify(partes)`. Hash: `cyrb128`. Gerador: `sfc32`, descartando os 12 primeiros valores. Normal por Box-Muller, com `1 - uniforme()` dentro do logaritmo. Poisson por Knuth. Embaralhar por Fisher-Yates.
- [ ] **Step 4:** Rodar de novo. Esperado: PASS.
- [ ] **Step 5:** Commit: `Adiciona sorteio com semente ao motor`.

### Task 3: A prova minuto a minuto

**Files:** Create `packages/motor/src/tipos.ts`, `balanceamento.ts`, `prova.ts`; Test `packages/motor/src/prova.test.ts`

**Interfaces:**
- Consumes: `Sorteio`, `criarSorteio` (Tarefa 2).
- Produces:

```ts
export type Especie = 'coleiro' | 'trinca'
export interface Concorrente {
  id: string; nome: string
  criador: { nome: string; distanciaKm: number; idade: number }
  atributos: { fibra: number; ritmo: number; folego: number; regularidade: number; temperamento: number }
  estados: { forma: number; energia: number; fogo: number }
  canto: number
}
export type Evento =
  | { tipo: 'esfriou' | 'voltou' | 'assumiuPonta' | 'piouFrio' | 'desclassificada'; minuto: number; aveId: string }
  | { tipo: 'minutoForte'; minuto: number; aveId: string; cantos: number }
  | { tipo: 'retaFinal'; minuto: number }
export interface DesempenhoProva {
  aveId: string; estaca: number; cantos: number; porMinuto: number[]
  minutosFrios: number; desclassificada: boolean
}
export interface ResultadoProva { desempenhos: DesempenhoProva[]; eventos: Evento[] }  // na ordem das estacas
export function simularProva(e: {
  especie: Especie; minutos: number; roda: readonly Concorrente[]; sorteio: Sorteio
}): ResultadoProva
export function chanceDeEsfriar(ave: Concorrente, vizinhas: { fibra: number; fria: boolean }[]): number
export function vizinhasDe(indice: number, total: number): number[]
```

- [ ] **Step 1:** Em `balanceamento.ts`, copiar da seção 4.2 da spec todos os parâmetros da fórmula. Acrescentar `versao: 1` e `minutoForte: 1.35`.
- [ ] **Step 2: Escrever os testes que falham.** `ave(id, parcial)` é um auxiliar do teste com todos os atributos em 50, forma 80, energia 90, fogo 70 e canto 60.

```ts
test('vizinhas formam círculo', () => {
  expect(vizinhasDe(0, 4)).toEqual([3, 1])
  expect(vizinhasDe(0, 2)).toEqual([1])
  expect(vizinhasDe(0, 1)).toEqual([])
})
test('chance de esfriar segue a fórmula', () => {
  const a = ave('a')
  expect(chanceDeEsfriar(a, [{ fibra: 50, fria: false }, { fibra: 50, fria: false }])).toBeCloseTo(0.035)
  expect(chanceDeEsfriar(a, [{ fibra: 90, fria: false }, { fibra: 90, fria: false }])).toBeCloseTo(0.095)
  // vizinha fria contagia e não entra na pressão
  expect(chanceDeEsfriar(a, [{ fibra: 90, fria: true }, { fibra: 50, fria: false }])).toBeCloseTo(0.085)
  // sem nenhuma cantando, a pressão é 40
  expect(chanceDeEsfriar(a, [])).toBeCloseTo(0.02)
})
test('fogo baixo e fogo demais atrapalham', () => {
  const v = [{ fibra: 50, fria: false }]
  expect(chanceDeEsfriar(ave('a', { fogo: 30 }), v)).toBeCloseTo(0.095)
  expect(chanceDeEsfriar(ave('a', { fogo: 95 }), v)).toBeCloseTo(0.095)
})
test('mesma semente, mesma prova', () => expect(prova('x')).toEqual(prova('x')))
test('soma dos minutos é o total', () => {
  for (const d of prova('x').desempenhos) {
    expect(d.porMinuto).toHaveLength(15)
    expect(d.porMinuto.reduce((a, b) => a + b, 0)).toBe(d.cantos)
  }
})
test('ave desclassificada não canta depois', () => {
  // procurar em 200 sementes, com temperamento 1 e fibra 1; exigir ao menos um caso
})
test('roda de uma ave funciona', () => expect(() => prova('x', [ave('só')])).not.toThrow())
test('atributo inválido aponta a ave', () => {
  expect(() => prova('x', [ave('ruim', { ritmo: NaN })])).toThrow(/ruim/)
  expect(() => prova('x', [ave('ruim', { fibra: 101 })])).toThrow(/ruim/)
})
test('ids repetidos são recusados', () => expect(() => prova('x', [ave('a'), ave('a')])).toThrow(/repetid/))
```

- [ ] **Step 3:** Rodar `npm test -- prova`. Esperado: FAIL.
- [ ] **Step 4:** Implementar nesta ordem, que a spec não fixa por completo. A cada minuto: fotografar quem está fria ou fora; percorrer as estacas em ordem; resolver esfriar ou voltar; se terminou cantando, sortear os cantos. Desclassificada some das vizinhanças a partir do minuto seguinte. `minuto` nos eventos começa em 1; na fórmula, `m` começa em 0.
- [ ] **Step 5:** Eventos: `minutoForte` quando a ave canta ao menos 1,35 vez a própria média esperada no minuto; `assumiuPonta` quando muda a líder isolada, a partir do minuto 2; `retaFinal` no início dos 3 últimos minutos; `piouFrio` ao chegar a 3 piados na sequência; `desclassificada` aos 5.
- [ ] **Step 6:** Rodar de novo. Esperado: PASS.
- [ ] **Step 7:** Commit: `Simula a prova de fibra minuto a minuto`.

### Task 4: Torneio completo

**Files:** Create `packages/motor/src/torneio.ts`; Modify `packages/motor/src/index.ts`; Test `packages/motor/src/torneio.test.ts`

**Interfaces:**
- Consumes: tudo que a Tarefa 3 produz.
- Produces:

```ts
export interface Entrada { especie: Especie; inscritos: readonly Concorrente[]; semente: string }
export interface Classificatoria { prova: ResultadoProva; finalistas: string[] }   // do melhor ao pior
export interface LinhaApuracao {
  aveId: string; posicao: number | null; pontos: number
  cantosClassificatoria: number; cantosFinal: number | null
  situacao: 'finalista' | 'naoClassificada' | 'retirada' | 'desclassificada'
}
export interface Apuracao { final: ResultadoProva; linhas: LinhaApuracao[] }
export function vagasNaFinal(inscritos: number): number
export function pontosDaPosicao(posicao: number | null): number
export function simularClassificatoria(e: Entrada): Classificatoria
export function simularFinal(e: Entrada, c: Classificatoria, retiradas: readonly string[]): Apuracao
```

- [ ] **Step 1: Escrever os testes que falham**

```ts
test.each([[1, 1], [20, 17], [40, 34], [50, 43], [51, 40], [79, 40], [80, 50], [99, 50],
  [100, 60], [149, 60], [150, 70], [199, 70], [200, 80], [299, 80], [300, 90], [500, 90]])(
  '%i inscritos dão %i vagas', (n, v) => expect(vagasNaFinal(n)).toBe(v))
test('pontos vão de 30 a 1', () => {
  expect([1, 2, 30, 31, null].map(pontosDaPosicao)).toEqual([30, 29, 1, 0, 0])
})
test('empate: classificatória, depois distância, depois idade', () => {
  // testar compararFinal, exportada só do módulo, com três pares que diferem num critério cada
})
test('retirada não abre vaga e não pontua', () => {
  // 40 inscritos, retira 1: final com 33, linha com situacao 'retirada', posicao null, pontos 0
})
test('desclassificada na classificatória não vai à final', () => { /* ids disjuntos em 50 sementes */ })
test('retirar todas gera final vazia', () => {
  // prova.desempenhos vazio, nenhuma posição, sem erro
})
test('retirar quem não é finalista é erro', () => { /* toThrow com o id */ })
test('sem inscritos é erro', () => expect(() => simularClassificatoria({ ...e, inscritos: [] })).toThrow())
test('todas as aves aparecem uma vez na apuração', () => { /* tamanho e conjunto de ids */ })
```

- [ ] **Step 2:** Rodar `npm test -- torneio`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Até 50 inscritos, `Math.ceil(n * 0.85)`. Estacas sorteadas de novo em cada prova. Sorteios separados: `criarSorteio(semente, 'estacas', fase)` e `criarSorteio(semente, 'prova', fase)`, com fase `classificatoria` ou `final`. Durações 10 e 15. Último critério de desempate, depois da idade: `id`, para a ordem ser sempre a mesma. No corte da classificatória, o empate usa distância, idade e id. `simularProva` aceita roda vazia.
- [ ] **Step 4:** Rodar `npm test`. Esperado: PASS.
- [ ] **Step 5:** Commit: `Monta torneio com classificatória, final e apuração`.

### Task 5: Torneio narrado no terminal

**Files:** Create `apps/web/src/narracao/frases.ts`, `narrar.ts`, `ferramentas/aves-ficticias.ts`, `ferramentas/roda.ts`; Modify `package.json`; Test `apps/web/src/narracao/narrar.test.ts`, `ferramentas/roda.test.ts`

**Interfaces:**
- Consumes: `Evento`, `ResultadoProva`, `simularClassificatoria`, `simularFinal`, `criarSorteio`.
- Produces:

```ts
export interface Fala { minuto: number; texto: string }
export function narrar(e: { eventos: readonly Evento[]; nomes: ReadonlyMap<string, string>
  minhas: ReadonlySet<string>; semente: string }): Fala[]
export function gerarRoda(e: { quantidade: number; media: number; semente: string }): Concorrente[]
export function rodarNoTerminal(args: string[]): string   // texto completo; roda.ts imprime
```

- [ ] **Step 1: Escrever os testes que falham**

```ts
test('cada tipo de evento tem ao menos 6 frases', () => {
  for (const lista of Object.values(FRASES)) expect(new Set(lista).size).toBeGreaterThanOrEqual(6)
})
test('no máximo duas falas por minuto', () => { /* contar por minuto em 20 sementes */ })
test('a minha ave tem prioridade', () => {
  // 5 eventos no mesmo minuto, um da minha ave: ele aparece
})
test('nenhuma fala sobra com marcador', () => expect(textos.join()).not.toMatch(/[{}]|undefined/))
test('terminal repete com a mesma semente, inclusive com acento', () =>
  expect(rodarNoTerminal(['--semente', 'avô'])).toBe(rodarNoTerminal(['--semente', 'avô'])))
test('opção inválida explica o uso', () =>
  expect(rodarNoTerminal(['--especie', 'pardal'])).toContain('coleiro ou trinca'))
```

- [ ] **Step 2:** Rodar `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Escrever `FRASES: Record<Evento['tipo'], string[]>` com `{ave}` e `{cantos}`. Tom de locutor de roda, curto. Usar só termos confirmados na seção 2.7 da spec; não usar "corrida", "prego" nem "cantar de cara".
- [ ] **Step 4:** Implementar `narrar`. Prioridade: minha ave; `desclassificada`; `assumiuPonta`; `retaFinal`; demais. A frase é escolhida por `criarSorteio(semente, 'fala', minuto, tipo, aveId)`.
- [ ] **Step 5:** Implementar `gerarRoda`: atributos `normal(media, 8)` limitados a 5 e 99; forma `normal(70, 12)` em 20 a 100; energia `normal(85, 8)` em 40 a 100; fogo `normal(70, 10)` em 20 a 100; canto 60; distância de 1 a 400 km; idade de 18 a 80. Pelo menos 60 nomes de aves e 40 de criadouros, fictícios, sem repetir na mesma roda (usar sufixo "II", "III" se faltar).
- [ ] **Step 6:** Implementar o terminal com `--especie` (coleiro), `--aves` (40, de 2 a 300), `--media` (35), `--minha` (geral da sua ave, 45, de 5 a 99), `--semente` ("roda"). A ave do jogador se chama "Faísca". A saída traz estaca e vizinhas da Faísca, as duas provas narradas, parcial dos 3 primeiros a cada 5 minutos, os 10 primeiros da final e a linha da Faísca.
- [ ] **Step 7:** Criar o script `"roda": "tsx ferramentas/roda.ts"`. Rodar `npm test`. Esperado: PASS.
- [ ] **Step 8:** Rodar `npm run roda -- --especie trinca --semente avô` e ler a saída inteira: sem frase repetida em sequência, sem nome faltando.
- [ ] **Step 9:** Commit: `Narra torneio completo no terminal`.

### Task 6: Calibragem

**Files:** Create `ferramentas/calibrar.ts`; Modify `package.json`, `README.md`; Test `ferramentas/calibrar.test.ts`

**Interfaces:**
- Consumes: `gerarRoda`, `simularClassificatoria`, `simularFinal`.
- Produces: `medir(e: { especie: Especie; aves: number; media: number; minha: number; torneios: number; semente: string }): { vitoria: number; top5: number; foraDaFinal: number; cantosVencedor: number }`, com taxas em pontos percentuais.

- [ ] **Step 1: Escrever o teste que falha.** Valores da tabela 4.2 da spec. A ave do jogador tem todos os atributos iguais a `minha`, forma 80, energia 90, fogo 72 e canto 60. `foraDaFinal` conta toda ave sem posição final.

```ts
test.each([
  ['coleiro', 40, 35, 35, 2, 16, 15],
  ['coleiro', 40, 35, 45, 19, 58, 5],
  ['coleiro', 40, 35, 55, 59, 91, 1],
  ['coleiro', 80, 55, 55, 1, 7, 26],
  ['coleiro', 80, 55, 65, 12, 43, 5],
  ['coleiro', 80, 55, 75, 47, 85, 1],
  ['trinca', 80, 55, 65, 11, 40, 6],
  ['trinca', 80, 55, 75, 40, 79, 1],
] as const)('%s, %i aves, média %i, minha %i', (especie, aves, media, minha, v, t, f) => {
  const m = medir({ especie, aves, media, minha, torneios: 2000, semente: 'calibragem' })
  expect(Math.abs(m.vitoria - v)).toBeLessThanOrEqual(3)
  expect(Math.abs(m.top5 - t)).toBeLessThanOrEqual(3)
  expect(Math.abs(m.foraDaFinal - f)).toBeLessThanOrEqual(3)
}, 60_000)
```

- [ ] **Step 2:** Rodar `npm test -- calibrar`. Esperado: FAIL, `medir` não existe.
- [ ] **Step 3:** Implementar `medir` e o script `npm run calibrar`, que imprime a tabela.
- [ ] **Step 4:** Rodar de novo. Esperado: PASS. Se uma linha falhar, repetir com 10.000 torneios para separar acaso de erro e comparar `prova.ts` com a seção 4.2. **Não mudar a fórmula nem os valores esperados sem falar com o Carlos.**
- [ ] **Step 5:** Rodar `npm run lint && npm run tipos && npm test && npm run build`. Esperado: tudo passa.
- [ ] **Step 6:** Commit: `Mede o equilíbrio da roda`.

---

## Entrega

Ao final, o Carlos roda `npm run roda` e responde à pergunta da fase 1: **dá vontade de torcer?** Ele também diz se as contagens de canto soam reais. A fase 2 ganha seu próprio plano.

**Fora deste plano:** treino, calendário, save, telas do torneio, chegada cedo, "por que foi assim" e roda clandestina.
