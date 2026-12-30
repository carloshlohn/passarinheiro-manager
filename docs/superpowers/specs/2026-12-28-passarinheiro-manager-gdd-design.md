# Passarinheiro Manager: pesquisa, GDD e arquitetura do MVP

Data: 28/12/2026. Situação: aprovado pelo Carlos em 28/12/2026. A seção 4.12 (roda clandestina), pedida depois, foi aceita junto com o plano; os números seguem ajustáveis até a fase 6.

Como ler: **[decidido]** é o que o Carlos escolheu. **[proposta]** é decisão de design feita aqui, aberta a correção. Tudo que não tem marca na Parte 3 em diante é proposta. Números de jogo são ponto de partida para balanceamento, não fatos sobre as aves.

## 1. Intenção

Um manager de navegador em que o jogador toca um criadouro, treina, cruza e leva aves para a roda. O vício buscado é o de Brasfoot ("só mais uma rodada") num mundo que o passarinheiro reconheça como verdadeiro.

**Objetivos**
- Uma semana de jogo se resolve em 1 a 3 minutos. Um torneio assistido em velocidade normal dura até 3 minutos e pode ser acelerado.
- Resultado explicável: depois de cada prova o jogador entende por que a ave foi bem ou mal.
- Criar um campeão dentro de casa, a partir da cruza, é mais gratificante que comprá-lo.
- Base pronta para ligas online, sem construí-las agora.

**Decidido pelo Carlos**
- Carreira solo primeiro, preparada para online depois.
- Tudo roda no navegador, com o motor isolado (caminho A).
- Torneios ilegais com prêmio maior e ave sem registro, sob risco de fiscalização, multa e perda da ave.
- MVP com **fibra de coleiro** e **fibra de trinca-ferro**, do Torneio de Bairro ao Estadual.
- Hospedagem no Cloudflare Pages, na mesma conta em que ele já tem outro projeto.

**Fora do MVP:** curió, bicudo, canário, azulão, canto clássico, Nacional, Torneio dos Campeões, login, save na nuvem, online, áudio de canto, aplicativo de loja.

**O que faria o jogo fracassar mesmo funcionando**
- Parecer futebol com nome trocado.
- Vencer por ter a maior soma de atributos, sem que preparo e roda importem.
- Glamourizar captura na natureza, tráfico, briga de aves ou doping. Captura, briga e doping não existem no jogo. A ilegalidade existe só como tentação que cobra caro (seção 4.12): paga bem no curto prazo e atrasa a carreira no longo.
- Usar nomes de criadores, clubes, federações ou aves reais. Tudo é fictício.

## 2. Pesquisa de domínio

### 2.1 História e cultura
- Uma dissertação da UENF situa a origem do costume no encontro entre povos indígenas e europeus e registra torneios oficiais desde a década de 1950. [UENF]
- A Lei 5.197/1967 pôs a fauna silvestre sob proteção do Estado. Em 1976, o antigo IBDF reconheceu o criador amador, que precisava se filiar a clube. [UENF, RENCTAS]
- O anilhamento fechado aparece em 1991. O SisPass entrou no ar em janeiro de 2004 e, desde a Lei Complementar 140/2011, os estados autorizam os criadores. [UENF, IBAMA-D]
- Em julho de 2020 havia 253.868 criadores com licença regular e cerca de 3,58 milhões de aves registradas. [IBAMA-D]
- A tradição familiar é premissa do jogo, vinda do briefing. As fontes lidas não a medem.

### 2.2 Regras legais que inspiram o jogo
Base: IN IBAMA 10/2011, na versão alterada pela IN 14/2017. Há normas estaduais próprias, e a regra vigente deve ser conferida antes de o jogo afirmar qualquer coisa como lei. [IN10]

| Regra lida | Uso no jogo |
|---|---|
| Amador não pode vender aves, ovos ou anilhas | Carreira começa sem direito de vender |
| Comercial pode vender, com autorizações e responsável técnico | Licença comercial é o grande marco de progressão |
| Máximo de 100 aves, caindo para 30 após a lista de espécies | Plantel máximo de 30 |
| 35 filhotes por ano, caindo para 10 após a lista | 10 por temporada; 35 com licença comercial |
| Reprodução só a partir de 10 meses | Igual |
| Intervalo de 90 dias entre transferências da mesma ave | 12 semanas de jogo |
| Híbridos proibidos | Só cruza dentro da espécie |
| Torneio exige ave registrada e anilha inviolável | Ave sem anilha só entra na roda clandestina |
| Decreto 6.514/2008: multa de R$ 500 por ave não ameaçada sem autorização e R$ 5.000 por ameaçada | Escala da multa, ampliada para pesar na economia do jogo |
| Lei 15.587/2026, em vigor desde 16/12/2026: cria o crime de tráfico de fauna, com reclusão de 2 a 5 anos, e alcança guardar e manter em cativeiro sem autorização | Reincidência leva a processo e afastamento |

**Liberdades do jogo, a declarar numa tela "Sobre":** a norma lida só admite criadores amadores nos torneios. No jogo, quem obtém a licença comercial mantém também o registro amador e continua competindo. Prêmios em dinheiro também são ficção: os regulamentos lidos falam em troféus.

### 2.3 Espécies

| Ave | Aves no SisPass (2020) | O que a distingue | No jogo |
|---|---|---|---|
| Curió (*Sporophila angolensis*) | 800.487 | Fibra por tempo e canto clássico, com destaque para o Praia Grande | Expansão 1 |
| Trinca-ferro (*Saltator similis*) | 757.798 | Macho e fêmea iguais por fora; dialetos regionais; canto vale com duas notas ou mais | MVP |
| Coleiro (*S. caerulescens*, e o baiano *S. nigricollis*) | 448.998 (só *caerulescens*) | Pequeno e rápido; macho jovem é pardo e escurece | MVP |
| Canário-da-terra (*Sicalis flaveola*) | 446.248 | Um clube descreve marcação por tempo nos torneios COBRAP | Depois |
| Bicudo (*S. maximiliani*) | 199.999 | Fibra medida por tempo | Expansão 1 |
| Azulão | não levantado | Regras não aprofundadas nesta pesquisa | Depois |

Fontes: [IBAMA-D, UENF, COBRAP-C, COBRAP-T, COBRAP-B, SOBSJB]. "Coleiro Baiano" é outra espécie de coleiro, admitida na mesma roda. "Praia Grande" é um canto do curió, não uma espécie.

### 2.4 Fibra na roda
- Aves em **estacas** de 1,40 a 1,60 m, a cerca de 75 cm uma da outra, formando a **roda**. As gaiolas ficam a uns 20 cm. [COBRAP-C, COBRAP-T]
- **Classificatória** de 10 minutos e **final** de 15. O ponto de partida da marcação é sorteado.
- Coleiro e trinca: cada frase vale **um canto**, sem contar repetições. No trinca, a frase precisa de pelo menos duas notas.
- Curió e bicudo: a máquina corre enquanto a ave canta, ou seja, mede **tempo**.
- Finalistas: até 50 inscritos, corta 15%. De 51 a 79, passam 40; 80 a 99, 50; 100 a 149, 60; 150 a 199, 70; 200 a 299, 80; 300 ou mais, 90.
- Pontuam os 30 primeiros, de 30 a 1. Título exige participar de mais da metade das etapas.
- Empate na etapa: mais cantos na classificatória, depois quem mora mais longe, depois o dono mais velho.
- **Desclassifica:** piar frio, chamar fêmea ou "pistar" (termo do regulamento do trinca) cinco vezes seguidas sem cantar; canto de gavião; dono tocar na gaiola, alimentar a ave ou marcar o próprio pássaro; uso de gravação ou torcida.

### 2.5 Canto clássico (referência para a expansão)
No Praia Grande Clássico, cada curió se apresenta sozinho por 5 minutos. Recebe notas de 0 a 10 em voz, andamento, melodia, colocação de notas e apresentação. A média sofre descontos, como 0,25 por nota estranha e 0,50 por retorno de canto. Há categorias preto e pardo, com e sem repetição. [COBRAP-P]

### 2.6 Preparo e aprendizado
- Fibra é definida por passarinheiros de Florianópolis como valentia somada a resistência para cantar. [UFSC]
- Quando uma ave **esfria**, as vizinhas podem parar também. [UFSC]
- **Passeio** é tratado como cuidado essencial. O filhote aprende ouvindo gravações escolhidas conforme a fase. [UFSC]
- **Enfemear** é pôr o macho perto da fêmea para cantar mais. **Parelha** é aproximar dois machos para disputarem no canto. [UFPA]
- O canto é aprendido. Na amostra da UENF, cerca de 57% dos criadores tentavam moldá-lo, em geral com tutor vivo ou CD de campeão. A dissertação ressalva que faltam estudos sobre a eficácia disso no trinca. [UENF]
- A temporada costuma ir de **agosto a janeiro**. [UENF]
- Um estudo da USP com dez trincas observou resposta aguda de estresse no dia do torneio, sem padrão patológico. A amostra é pequena e o resultado hormonal ficou no limite estatístico. Isso sustenta tratar descanso como mecânica central. [USP]

### 2.7 Glossário e termos pendentes

| Termo | Situação |
|---|---|
| roda, estaca, fibra, piar frio, esfriar, enfemear, parelha, passeio, plantel, anilha | Confirmados nas fontes |
| encarte, professor, voadeira, galador, pardo | Uso corrente no meio; entram na interface |
| muda | É a troca de penas, não uma penalidade. No jogo, tira a ave da temporada |
| corrida, prego, cantar de cara | **Sem fonte encontrada.** Não entram na interface até o Carlos confirmar o sentido |

## 3. Referências de manager

| Jogo | O que prende | O que levamos |
|---|---|---|
| Brasfoot e Elifoot | Ritmo rápido, decisões imediatas, várias temporadas numa sentada | Botão único **Avançar semana**; torneio que se acelera |
| Hattrick | Ciclo semanal, treino que define o futuro, contas fechadas toda semana | Plano semanal por ave; extrato semanal |
| Football Manager | Profundidade, histórico, apego a jogadores formados em casa | Pedigree, ficha com carreira, potencial mostrado em faixa |
| Browserfoot | Manager brasileiro atual, sem login, com dados locais | Confirma que o caminho A é viável para o gênero |

Não encontrei fonte confiável sobre as mecânicas do *Ligafoot Manager*, então ele não embasa nenhuma decisão.

### 3.1 Loop principal
1. **Minuto a minuto:** assistir à roda e ver a contagem subir.
2. **Semana:** definir o plano das aves, resolver avisos, inscrever, avançar.
3. **Temporada (48 semanas):** muda, preparo, torneios e cruza.
4. **Carreira:** subir de divisão, conquistar a licença, firmar uma linhagem.

O ano tem 12 meses de 4 semanas:

| Período | Semanas | O que acontece |
|---|---|---|
| Fevereiro a abril | 1 a 12 | Muda: cada adulto fica 8 semanas parado |
| Maio a julho | 13 a 24 | Preparo |
| Agosto a janeiro | 25 a 48 | Torneios quinzenais: semanas 26, 28, ... 48 (12 etapas) |
| Setembro a janeiro | 29 a 48 | Cruza, em paralelo aos torneios |

A sobreposição é proposital: o campeão que galar perde fogo para a roda. O jogador escolhe entre o título e a linhagem.

## 4. GDD

### 4.1 Atributos

Escala de 1 a 100. Cada atributo tem **valor atual** e **potencial**.

| Atributo | Equivalente no futebol | Efeito na roda |
|---|---|---|
| **Fibra** | Raça | Não esfria sob pressão das vizinhas; volta a cantar mais rápido |
| **Ritmo** | Velocidade | Cantos por minuto |
| **Fôlego** | Resistência | Segura o ritmo até o fim dos 15 minutos |
| **Regularidade** | Consistência | Menos oscilação entre minutos e provas |
| **Temperamento** | Psicológico | Menos esfriadas e menor risco de piar frio |

**Canto aprendido** (0 a 100) é separado: vem do encarte, não da genética. Beleza e melodia entram com o canto clássico e não aparecem no MVP.

**Geral** = 0,30 fibra + 0,30 ritmo + 0,20 fôlego + 0,10 regularidade + 0,10 temperamento.

**Estados da semana** (0 a 100): **Forma**, **Energia**, **Fogo** (disposição para disputar; faixa ideal de 50 a 85) e **Saúde** (saudável ou em tratamento). Fogo baixo esfria a ave; fogo demais também atrapalha.

**Idade:** adulta para torneio com 36 semanas; pode cruzar com 40. Auge do coleiro de 2 a 6 anos e do trinca de 3 a 8. Depois, o potencial efetivo cai 3% por ano. A partir de 10 anos (coleiro) ou 13 (trinca), a ave se aposenta no fim da temporada. Aposentada, sai do plantel e fica no **Mural** e no pedigree. Não há morte por erro do jogador; ave mal cuidada adoece e perde semanas.

**Informação incompleta:** o jogador vê o valor atual exato dos próprios machos adultos e o potencial em faixa (ex.: 58 a 74). A faixa sempre contém o valor real, em posição sorteada no nascimento.
- *Machos:* começa com 24 pontos de largura e encolhe 1 ponto a cada 4 semanas de treino, 1 por torneio e 1 por filhote adulto, até o mínimo de 8.
- *Fêmeas:* não têm valor atual, só potencial. A faixa encolhe 3 pontos por filhote macho que chega a adulto, até o mínimo de 8.
- *Aves à venda:* o valor atual também é faixa, de 10 pontos.

### 4.2 Motor da roda

Simulação minuto a minuto para todas as aves, inclusive rivais. É uma função pura: mesmas aves, mesma semente, mesmo resultado. Cada ave está **cantando** ou **fria**. As vizinhas são as duas estacas ao lado; estacas de aves eliminadas ficam vazias. Vizinha forte pressiona, e vizinha que esfria **contagia**.

A cada minuto `m` (de 0 a T−1), usando os estados das vizinhas no início do minuto:

```
pressão  = média da fibra das vizinhas que estão cantando (nenhuma: 40)
contágio = 0,05 por vizinha fria

chance de esfriar = limitar(0,035 + contágio + 0,0015·(pressão − fibra) + 0,0008·(50 − temperamento)
                    + 0,003·max(0, 50 − fogo) + 0,006·max(0, fogo − 85),  0,005,  0,40)

se fria:  chance de voltar = limitar(0,25 + 0,005·fibra, 0,25, 0,75)
          se não voltar, piados += Poisson(0,3 + 0,012·(100 − temperamento))
          5 piados sem cantar → desclassificada por piar frio (volta a cantar zera a conta)

se cantando:
  média = base · (0,35 + 0,65·ritmo/100)
        · (1 − 0,6·(1 − fôlego/100)·m/15)
        · (0,7 + 0,3·forma/100) · (0,6 + 0,4·energia/100)
        · Normal(1, 0,05 + 0,25·(1 − regularidade/100))
  cantos += Poisson(max(0, média · cantos válidos))

base:           coleiro 14, trinca 11
cantos válidos: coleiro 0,94 + 0,06·canto/100;  trinca 0,80 + 0,20·canto/100
```

A ave que esfria ou volta num minuto só canta nele se terminar o sorteio em "cantando". Os piados acumulam apenas dentro da mesma prova.

**Teste feito.** Um rascunho descartável simulou 2.000 torneios por linha, com canto 60 para todos e, na ave do jogador, forma 80, energia 90 e fogo 72:

| Roda | Ave do jogador | Vitória | Top 5 | Fora da final |
|---|---|---|---|---|
| Coleiro, 40 aves, média 35 | 35 | 2% | 16% | 15% |
| | 45 | 19% | 58% | 5% |
| | 55 | 59% | 91% | 1% |
| Coleiro, 80 aves, média 55 | 55 | 1% | 7% | 26% |
| | 65 | 12% | 43% | 5% |
| | 75 | 47% | 85% | 1% |
| Trinca, 80 aves, média 55 | 65 | 11% | 40% | 6% |
| | 75 | 40% | 79% | 1% |

Contagem média do vencedor em 15 minutos: coleiro, 109 na roda fraca e 144 na forte; trinca, 82 e 108. **O Carlos deve dizer se essas contagens soam reais.** Mudar a base ajusta a escala e quase não mexe no equilíbrio.

### 4.3 O dia do torneio

Na roda real, o dono não pode tocar na gaiola. O jogo assume isso: **as decisões vêm antes e entre as provas**, e assistir é torcer.

1. **Inscrição:** quais aves levar. Até 2 por espécie no Bairro e até 3 no Estadual.
2. **Chegada:** *cedo* (temperamento +8 no dia, energia −5) ou *em cima da hora* (sem efeito).
3. **Sorteio das estacas:** o jogador vê as duas vizinhas e a fama delas.
4. **Classificatória:** 10 minutos, narrados.
5. **Intervalo:** para cada finalista, *seguir* ou *retirar* (perde a final, poupa energia e fogo). Novo sorteio.
6. **Final:** 15 minutos, narrados.
7. **Apuração:** classificação, pontos, prêmio e o resumo "por que foi assim".

Um minuto de prova dura 6 segundos em 1x, com 2x, 4x e pular. As duas espécies, se inscritas, correm em sequência.

```
┌ FINAL · Coleiro · Etapa 4 · Torneio de Bairro ────────────── 09:00 / 15:00 ┐
│  1º  Relâmpago      Criadouro Boa Vista    ▓▓▓▓▓▓▓▓▓▓▓  71                  │
│  2º  FAÍSCA (você)  estaca 17              ▓▓▓▓▓▓▓▓▓▓   68                  │
│  3º  Diamante       Recanto do Coleiro     ▓▓▓▓▓▓▓▓▓    63                  │
│                                                                            │
│  9' Diamante esfriou! A vizinha sentiu e baixou o ritmo.                    │
│  8' Faísca não quer saber de vizinho: oito cantos no minuto!                │
│  Vizinhas: [16] Trovão, quente   [18] Pingo, frio                           │
│                                             [1x] [2x] [4x] [Pular]          │
└────────────────────────────────────────────────────────────────────────────┘
```

**Narração:** o motor devolve eventos (esfriou, voltou, minuto forte, assumiu a ponta, piou frio, desclassificada, reta final). Um módulo à parte os transforma em frases, com pelo menos 6 variações por evento. No máximo duas frases por minuto, com prioridade para as aves do jogador e a disputa pela ponta.

**"Por que foi assim":** compara a ave com a mediana dos finalistas em ritmo, minutos frios, queda de fôlego, forma, energia e fogo, e mostra os dois fatores que mais pesaram.

**Depois da prova:** energia −15 (−22 se foi à final). Fogo +6 no top 10 e −6 se passou 3 minutos ou mais fria.

### 4.4 Treino

Cada adulto tem **dois turnos** por semana. O plano se repete até ser mudado. Efeito por turno:

| Atividade | Treina (principal / secundário) | Forma | Energia | Fogo |
|---|---|---|---|---|
| **Voadeira** | Fôlego / regularidade | +4 | −6 | 0 |
| **Passeio** | Temperamento / regularidade | +2 | −2 | −2 |
| **Parelha** | Fibra / ritmo | +2 | −8 | +5 |
| **Escuta** | Ritmo / regularidade | 0 | −1 | 0 |
| **Enfemear** | nenhum | 0 | −3 | +8 |
| **Professor** | nenhum; ensina os filhotes | 0 | −2 | 0 |
| **Descanso** | nenhum | 0 | +10 | −4 |

- **Ganho por turno:** `taxa · instalação · (potencial − atual)`, com taxa 0,045 no principal e 0,015 no secundário (eram 0,03 e 0,0075 até 29/12/2026). Atividade repetida nos dois turnos rende o dobro.
- **Todo fim de semana:** forma −3; energia +10; fogo anda 10% em direção a 50.
- **Parelha** é disputa só de canto, com gaiolas separadas. Exige outro macho adulto da espécie. **Enfemear** exige uma fêmea adulta da espécie.
- **Fêmeas** só fazem Voadeira (apenas pela forma) ou Descanso, e não competem.
- O crescimento é rápido longe do potencial e lento perto dele.
- **Muda:** começa entre as semanas 1 e 5 e dura 8. Só permite Descanso, e a forma cai 5 por semana até o mínimo de 30, no lugar da queda normal. Com nutrição nível 2 ou mais, a ave sai com forma +15.
- **Doença:** chance semanal de 1%, mais 3% se energia abaixo de 25, mais 1% durante a muda. Dura 3 semanas sem treinar, competir ou cruzar.

### 4.5 Encarte

O filhote aprende entre a 4ª e a 32ª semana de vida. O canto começa em 30 e, por semana:

```
canto += 0,08 · cabine · (qualidade do professor − canto)
```

| Professor | Qualidade |
|---|---|
| Ninguém | 40 |
| CD comum (R$ 80) | 55 |
| CD de campeão (R$ 400) | 75 |
| Macho adulto do plantel em turno de Professor | o canto aprendido dele |

- O CD é compra única por espécie. Cada filhote tem um professor, trocável a qualquer semana.
- **Cabine:** multiplicador 1,0 sem cabine e 1,3, 1,6 ou 2,0 nos níveis 1 a 3.
- Encerrada a janela, o canto fica fixo. Um filhote mal encartado tem cantos não contados pelo marcador, o que pesa muito mais no trinca (frase de uma nota só).
- Com o canto clássico, o encarte passa a ser o centro do jogo do curió.

### 4.6 Genética e cruza

**Modelo:** cada ave, inclusive fêmeas, tem um **valor genético** (1 a 100) oculto por atributo.

```
gene do filhote = (gene do pai + gene da mãe)/2 + Normal(0, 8,5 · raiz(1 − (F do pai + F da mãe)/2))
potencial       = limitar(gene + Normal(0, 5) − 40·F do filhote, 1, 100)
valor ao virar adulto = potencial · sorteio entre 0,50 e 0,70 (um por atributo)
```

`F` é a consanguinidade calculada pelo pedigree. Irmãos completos dão 0,25, que tira 10 pontos de todo potencial. Aves sem pais conhecidos têm F zero e não são parentes entre si. No rascunho, com uma geração por ano e a escolha dos melhores entre 6 a 8 filhotes, o macho escolhido foi de potencial 56 na 1ª geração a 71 na 5ª e 78 na 7ª.

**A tela da cruza mostra** a árvore de 4 gerações, a consanguinidade em palavras (nenhuma, leve, alta, perigosa) e a faixa provável dos filhotes, calculada sobre o que o jogador sabe, nunca sobre o valor oculto.

**Fêmea importa tanto quanto o macho.** Como não canta, seu valor aparece pelo pedigree e pelo desempenho dos filhos. Achar uma boa matriz barata é uma das jogadas mais inteligentes do jogo.

**Ciclo de 8 semanas:** macho e fêmea juntos na 1ª; choco na 2ª e 3ª; filhotes nascem no fim da 3ª e ficam com a mãe até a 8ª. Só inicia entre as semanas 29 e 46.
- O macho perde 15 de fogo e fica fora de torneio na 1ª semana. A fêmea fica ocupada as 8. No máximo 2 ninhadas por fêmea por temporada.
- Ovos: 2 (80%) ou 3 no coleiro; 2 (60%) ou 3 no trinca.
- Chance de vingar cada ovo: 0,65 + 0,05 por nível de nutrição + 0,03 por nível do viveiro − 0,6·F.
- Cada filhote recebe nome e anilha (R$ 20). Ao atingir o limite de filhotes registrados, novas cruzas exigem aceitar que os filhotes fiquem sem registro (4.12). Ninhadas já iniciadas não são afetadas.

**Sexo desconhecido ao nascer**, 50% para cada:
- *Coleiro:* o macho começa a escurecer e se revela na 28ª semana.
- *Trinca:* macho e fêmea são iguais por fora. Revela-se com **exame de DNA** (R$ 60, resultado na semana seguinte) ou na 36ª semana.
- Encartar uma fêmea desperdiça vaga e tempo, então o exame é uma decisão real.

### 4.7 Criadouro

Cada estrutura tem níveis de 1 a 3, com custo de R$ 1.500, R$ 5.000 e R$ 15.000 e obra de 2 semanas. Todas começam no nível 0.

| Estrutura | Nível 0 | Nível 1 | Nível 2 | Nível 3 |
|---|---|---|---|---|
| **Gaiolas** (vagas) | 6 | 12 | 20 | 30 |
| **Voadeira** (treino de fôlego) | ×1,0 | ×1,25 | ×1,5 | ×1,75 |
| **Sala de escuta** (treino de ritmo) | ×1,0 | ×1,25 | ×1,5 | ×1,75 |
| **Cabine de encarte** (filhotes por vez) | sem cabine | 2 | 4 | 8 |
| **Viveiro** (casais simultâneos) | 1 | 2 | 3 | 5 |
| **Nutrição** (energia extra por semana) | 0 | +2 | +4 | +6 |
| **Veterinário** (chance de doença) | ×1,0 | ×0,7 | ×0,5 | ×0,3 |

- Passeio e Parelha não dependem de estrutura.
- Filhotes além da cabine aprendem com multiplicador 1,0.
- Filhotes ocupam gaiola a partir da 8ª semana. Sem vaga, o jogo exige transferir uma ave antes de avançar.

### 4.8 Economia

Moeda: reais fictícios. Início: R$ 2.500.

| Receita | Valor |
|---|---|
| Emprego do criador | R$ 400 por semana, sempre |
| Prêmios no Bairro (1º a 5º) | 600, 350, 200, 120, 80 |
| Prêmios no Estadual (1º a 5º) | 3.000, 1.800, 1.000, 600, 400 |
| Patrocínio do pet shop | R$ 100 por semana, com reputação 20 |
| Patrocínio de marca de ração | R$ 300 por semana, com reputação 50 (substitui o anterior) |
| Venda de aves | Só com licença comercial |

| Despesa | Valor |
|---|---|
| Casa e criadouro | R$ 150 por semana, mais R$ 20 por nível de estrutura |
| Trato | Coleiro R$ 5, trinca R$ 8 por semana |
| Etapa no Bairro | R$ 50 por ave |
| Etapa no Estadual | R$ 120 por ave, mais R$ 250 de viagem |

**Preço de referência:** `60 · 1,07^geral estimado · espécie · idade · fama`.
- *Geral estimado:* média entre valor atual e potencial, pelo meio da faixa. Fêmeas e filhotes, que não têm valor atual, usam 0,8 do potencial.
- *Espécie:* coleiro 1,0; trinca 1,2.
- *Idade:* 1,0 até o fim do auge, menos 0,15 por ano depois, mínimo 0,3.
- *Fama:* 1 + 0,1 por pódio da ave, até 2,0. Filho de ave com pódio ganha +0,2.
- Assim, geral 35 vale cerca de R$ 640; 55, R$ 2.500; 75, R$ 9.600.

**Mercado**
- *Comprar:* desde o início, de criadores comerciais. Doze ofertas, renovadas a cada 4 semanas, entre 90% e 130% da referência: em média 40% machos adultos, 30% fêmeas e 30% filhotes, metade de cada espécie. A **qualidade depende da reputação**: o geral atual dos adultos fica em torno de 28 + 0,25 · reputação, com desvio 6 e teto de 40 + 0,35 · reputação. O potencial de adultos é o atual dividido por um sorteio entre 0,65 e 0,95; o de fêmeas e filhotes gira em torno de 45 + 0,2 · reputação, com desvio 7. Campeão de Estadual não se compra pronto; sai da linhagem.
- *Transferir (amador):* troca de ave por ave, sem dinheiro. Um rival propõe até uma troca por mês, com valores de referência a até 20% um do outro. O jogador também pode doar uma ave para abrir vaga.
- *Vender (comercial):* o jogador pede um preço. A cada semana, a chance de venda é 60% até 90% da referência, 35% até 110%, 10% até 130% e zero acima. No máximo 2 anúncios por vez. Cada venda na temporada reduz em 4% a referência das próximas, e a procura se recupera na virada do ano.
- Ave recém-chegada só muda de dono após 12 semanas. Vender exige ter nascido no próprio criadouro.

**Licença comercial:** reputação 40, R$ 12.000 e nenhum saldo negativo. Leva 8 semanas e passa a custar R$ 250 por semana (responsável técnico). Libera venda e 35 filhotes por temporada.

**Reputação (0 a 100):** vitória +4, pódio +2, top 10 +1, título de temporada +10, desclassificação −1. No Estadual, os ganhos dobram. Cai 0,15 por semana. Só vale o melhor resultado de cada ave na etapa.

**Aperto financeiro:** saldo negativo bloqueia inscrição, compra e obra. Após 4 semanas seguidas no vermelho, a família cobre a dívida e o saldo volta a zero, com reputação −10. Não há fim de jogo.

### 4.9 Ligas

| Divisão | Roda | Nível médio | Situação |
|---|---|---|---|
| Torneio de Bairro | cerca de 40 aves | 35 | MVP |
| Estadual | cerca de 80 aves | 55 | MVP |
| Nacional | cerca de 120 aves | 70 | Depois |
| Torneio dos Campeões | 30 melhores da temporada, etapa única | 80 | Depois |

- Cada espécie tem sua própria escada. Dá para estar no Estadual de coleiro e no Bairro de trinca.
- **Título da ave:** soma dos pontos (30 a 1) nas 12 etapas, com participação em pelo menos 7. Empate: maior soma de cantos em finais e, depois, o criador mais velho.
- **Ranking de criadouros:** soma, por etapa, dos pontos da melhor ave. Os 4 primeiros do Bairro sobem e os 4 últimos do Estadual descem. O 1º do Estadual é o campeão estadual, o ápice do MVP; a carreira continua sem limite.
- Finalistas, desempate da etapa e pontuação seguem a seção 2.4.

**Rivais:** 30 criadouros fictícios no Bairro e 40 no Estadual, por espécie, incluindo o jogador. Cada rival tem nome, cidade, distância, idade, um estilo e aves persistentes: no Bairro, 1 ou 2 (metade cada); no Estadual, 2 (75%) ou 3 (25%). Cada criadouro comparece a 90% das etapas e leva todas as suas aves, o que dá cerca de 40 e 80 inscritos. Os atributos das aves são sorteados em torno do nível da divisão, com desvio 8.
- Durante a temporada, seus estados são sorteados por etapa (forma 70±12, energia 85±8, fogo 70±10, canto 60±10).
- Na virada do ano, as aves envelhecem, as velhas saem e entram outras do nível do criadouro. Rivais não têm economia nem pedigree simulados.
- Rivais que sobem ou descem mantêm nome e aves, e o nível deles anda 10 pontos em direção ao da nova divisão.
- Se o jogador só inscreve uma espécie, a outra é resolvida em segundo plano para manter a tabela.

### 4.10 Começo da carreira

O avô passou o criadouro para você. O jogador informa nome, idade, nome do criadouro e cidade, e escolhe a espécie herdada: um macho adulto (geral cerca de 32, potencial cerca de 50) e uma fêmea de boa linhagem (genes cerca de 55).

Começa na **semana 21**, com 4 semanas de preparo antes de agosto. Um tutorial em quatro avisos apresenta plano, inscrição, roda e cruza no momento em que cada um aparece.

### 4.11 Telas do MVP
1. **Início:** semana, avisos, próxima etapa, saldo e *Avançar semana*.
2. **Plantel:** lista com estados e plano, editável ali mesmo.
3. **Ficha da ave:** atributos, estados, carreira, pedigree e filhos.
4. **Torneio:** inscrição, sorteio, roda ao vivo e apuração.
5. **Cruza e filhotes:** casais, ninhadas, encarte e exames.
6. **Criadouro:** estruturas, licença e patrocínio.
7. **Mercado.**
8. **Ranking:** ave, criadouro e temporadas passadas.
9. **Finanças.**
10. **Convite clandestino:** risco, aves escolhidas e o que se pode perder.
11. **Carreiras e save:** criar, exportar, importar e apagar. Inclui o "Sobre".

```
┌ Criadouro do Avô ── Coleiro: Bairro 6º ─── Set, semana 2 ─── R$ 3.140 ┐
│ AVISOS                          │ PRÓXIMA ETAPA: em 1 semana           │
│ ! Faísca está com energia 38    │ Bairro, etapa 5 · Coleiro            │
│ • Ninhada de Estrela vinga hoje │ Inscritos: Faísca            [Mudar] │
├─────────────────────────────────┴──────────────────────────────────────┤
│ AVE       IDADE  GERAL  FORMA  ENERGIA  FOGO  MANHÃ      TARDE         │
│ Faísca    3a     46     82     38       71    Voadeira   Parelha       │
│ Trovão    1a     33     64     90       55    Passeio    Escuta        │
├────────────────────────────────────────────────────────────────────────┤
│                                              [ Avançar semana ▶ ]      │
└────────────────────────────────────────────────────────────────────────┘
```

Tudo funciona de 375 px a telas largas, por toque e teclado. **Direção visual [decidido]:** pixel art, com o quintal do criadouro como tela principal, personagens e diálogos com escolhas. O cenário tem 480 × 270 pixels e paleta própria; toda a arte é gerada por `ferramentas/arte/gerar.py`.

### 4.12 Roda clandestina

Uma tentação com preço. O jogo deixa entrar, mostra o risco e cobra. Tudo aqui é proposta, exceto a ideia central, que é do Carlos.

**Convite.** A partir da segunda temporada, nas semanas ímpares de 25 a 47, há 35% de chance de chegar um convite para uma das espécies do plantel. Recusar não tem custo. Criador suspenso não recebe convites.

| | Bairro | Estadual | Clandestina |
|---|---|---|---|
| Inscrição por ave | R$ 50 | R$ 120 | R$ 200 |
| Prêmios | 600 / 350 / 200 / 120 / 80 | 3.000 / 1.800 / 1.000 / 600 / 400 | 2.500 / 1.200 / 600 |
| Roda | cerca de 40, média 35 | cerca de 80, média 55 | 20 aves, média 45 |
| Provas | classificatória e final | classificatória e final | só a de 15 minutos |
| Pontos, título, reputação, fama da ave | sim | sim | **nenhum** |
| Exige anilha | sim | sim | não |

O jogador leva até 2 aves. Usa o mesmo motor da roda, com adversários avulsos.

**Aves sem registro** surgem de duas formas:
- *Filhote não anilhado:* economiza R$ 20 e não conta no limite da temporada.
- *Atravessador:* junto com o convite, oferece uma ave adulta sem papel por 50% da referência, com a qualidade do mercado para reputação +20. O texto a chama de "ave sem origem comprovada" e não descreve captura.

Ave sem registro não entra em torneio oficial, não pode ser vendida nem trocada, e **nunca é regularizada**. Os filhotes dela também nascem sem direito a anilha. A ficha mostra um selo permanente.

**Suspeita (0 a 100).** Sobe 10 por roda clandestina, mais 5 por ave sem registro levada, e cai 1 por semana. O jogador vê em palavras: *limpo* (0 a 14), *comentado* (15 a 34), *visado* (35 a 59), *na mira* (60 ou mais).

**Fiscalização na roda.** Chance de `8% + 0,25% · suspeita`, até 35%, mostrada em palavras antes de aceitar. Se ocorre, chega num minuto sorteado entre o 3º e o 14º: a prova para e ninguém recebe prêmio.

**Fiscalização em casa.** Com suspeita de 35 ou mais e ave sem registro no plantel, 2% de chance por semana.

| Consequência | Na roda | Em casa |
|---|---|---|
| Multa por ave registrada presente | R$ 1.500 | não há |
| Multa por ave sem registro | R$ 4.000 | R$ 4.000 |
| Ave sem registro | apreendida sempre | todas apreendidas |
| Ave registrada | 40% de chance de ser apreendida | fica |
| Reputação | −15 | −10 |
| Torneios oficiais | suspensão de 4 semanas | suspensão de 4 semanas |

- **Reincidência em até 48 semanas:** processo. Afastamento dos torneios oficiais até o fim da temporada, no mínimo 12 semanas, e perda da licença comercial, que precisa ser tirada de novo.
- A multa pode deixar o saldo negativo e aciona o aperto financeiro da seção 4.8.
- **Perder a ave é definitivo.** Ela vai para um centro de triagem, sai do plantel e continua no pedigree com essa marca. Uma matriz ou campeão apreendido pode encerrar uma linhagem, e esse é o verdadeiro custo.
- Antes de aceitar o convite, a tela lista o que pode ser perdido, com o nome das aves escolhidas.

**Meta de balanceamento:** o jogador automático que aceita todos os convites tem mais dinheiro que o honesto ao fim da 2ª temporada em pelo menos 40% das carreiras, mas conquista o título estadual mais tarde na média. Se o clandestino vencer no longo prazo, aumentar a chance de fiscalização.

## 5. Arquitetura

### 5.1 Caminhos considerados

| Caminho | Ganha | Custa |
|---|---|---|
| **A. Navegador com motor isolado (escolhido)** | Sem servidor nem login; testes simples; hospedagem gratuita | Save pode ser apagado pelo navegador |
| B. Servidor desde o início (Next.js + Supabase) | Save na nuvem; online mais perto | Login e servidor antes de validar a diversão; projeto gratuito pausa após uma semana parado |
| C. Navegador com save na nuvem | Troca de aparelho | Conflitos de sincronização cedo demais |

O Carlos escolheu A: valida a diversão primeiro, com custo zero, e o motor vai para o servidor depois.

### 5.2 Stack
- **TypeScript** em tudo, em modo estrito, com npm workspaces.
- **Motor:** pacote sem dependência de tela, banco, relógio ou rede.
- **Interface:** React com Vite.
- **Save [decidido]:** no armazenamento do próprio navegador, do jeito mais simples. A carreira inteira é gravada como um único registro no IndexedDB. Como escalar fica para depois. SQLite ou Postgres entram quando houver necessidade, sem mexer no motor. Usar IndexedDB, e não `localStorage`, porque o histórico de várias temporadas pode passar do limite deste.
- **Testes:** Vitest no motor e no save; Playwright nos fluxos principais.
- **Hospedagem [decidido]:** GitHub Pages para os testes, publicado a cada push na `main`. O Cloudflare Pages continua como opção para depois. O plano gratuito aceita 100 projetos por conta, então o jogo convive com o projeto atual. A página lida informa 500 builds por mês sem dizer se o limite é por conta ou projeto; assumir que é compartilhado. [CF]

```
apps/web            telas React, narração em texto
packages/motor      regras, simulação, genética, economia, rivais
packages/save       gravar, ler, exportar, importar e atualizar versões do save
```

`motor` não importa ninguém. `save` importa só os tipos do motor e expõe `listar`, `carregar`, `gravar`, `apagar`, `exportar` e `importar`, para trocar o armazenamento depois sem tocar no resto. `web` importa os dois.

### 5.3 Regras do motor
- A entrada única é `aplicar(estado, comando) → { estado, eventos }`. Comandos são dados simples (`avancarSemana`, `definirPlano`, `inscrever`, `cruzar`...), o que permite enviá-los a um servidor no futuro.
- Comando inválido devolve erro com código e não altera o estado.
- **Aleatoriedade:** gerador próprio com semente. Cada sorteio deriva de `semente da carreira + ano + semana + assunto + id`, para que uma regra nova não altere sorteios de outra. `Math.random` e `Date` são proibidos no motor, com regra de lint.
- Contas como logaritmo podem variar no último dígito entre navegadores. Por isso, **o resultado da prova é gravado**, nunca recalculado. No online, só o servidor simula.
- Os parâmetros de balanceamento ficam num único arquivo, com a versão gravada em cada carreira.
- **Ordem da semana:** torneio oficial ou clandestino → fiscalização → efeitos do treino → estados → doença → ninhadas e filhotes → encarte → obras e licença → mercado → finanças → reputação → virada de semana ou ano.

### 5.4 Dados

Até 3 carreiras. O esquema abaixo é o **modelo lógico**: no MVP, cada tabela é uma coleção dentro do estado em memória, indexada por `id`. Ele já está em forma relacional para virar banco no futuro.

```sql
carreira(id, nome_criador, idade_criador, criadouro, cidade, semente, ano, semana,
         saldo_centavos, reputacao, licenca, suspeita, suspenso_ate_abs, versao_balanceamento)
criador(id, nome, criadouro, cidade, distancia_km, idade, especie, estilo, nivel, eh_jogador)
ave(id, anilha UNIQUE NULL, registravel, nome, especie, sexo, sexo_revelado, nasc_ano, nasc_semana,
    pai_id → ave, mae_id → ave, consanguinidade, criador_id → criador, nascida_no_criadouro,
    situacao, canto, forma, energia, fogo, doente_ate, muda_inicio, chegada_abs)
ave_atributo(ave_id, atributo, gene, potencial, atual, faixa_min, faixa_max)   -- PK(ave_id, atributo)
plano(ave_id, turno, atividade)
encarte(ave_id, professor_tipo, professor_ave_id)
ninhada(id, pai_id, mae_id, ano, semana_inicio, ovos, situacao)
estrutura(tipo, nivel, obra_ate)
etapa(id, ano, semana, especie, divisao, numero)
resultado(etapa_id, ave_id, criador_id, estaca, cantos_classif, cantos_final,
          posicao, pontos, desclassificacao)                                  -- PK(etapa_id, ave_id)
divisao_temporada(ano, especie, criador_id, divisao, posicao_final)
oferta(id, ave_id, tipo, preco_centavos, expira_abs)
autuacao(id, ano, semana, local, multa_centavos, reincidente)
autuacao_ave(autuacao_id, ave_id, apreendida)
lancamento(id, ano, semana, categoria, valor_centavos, descricao)
aviso(id, ano, semana, tipo, dados_json, lido)
```

- **Pedigree:** função recursiva do motor sobre `pai_id` e `mae_id`. Aves nunca são apagadas, só mudam de situação. A consanguinidade é calculada no nascimento e gravada.
- `*_abs` é a semana absoluta: `ano · 48 + semana`. Dinheiro é inteiro, em centavos.
- O estado do jogo fica em memória; ao fim de cada comando, a carreira é gravada inteira, numa única operação. Se a gravação falha, a tela avisa, o jogo segue aberto e oferece exportar. Uma segunda aba na mesma carreira abre só para leitura, com aviso.
- O save tem número de versão. Antes de atualizar um save antigo, o jogo guarda uma cópia.

### 5.5 Proteção do save
- Pedir armazenamento persistente ao navegador ao criar a carreira.
- **Exportar e importar** o arquivo desde o MVP, com verificação antes de substituir. Lembrete ao fim de cada temporada.
- Sem armazenamento disponível (como em algumas abas anônimas), avisar antes de começar que o progresso não será guardado. Nunca cair em memória sem avisar.

### 5.6 Caminho para o online (não construir agora)
O motor roda igual em Node. As tabelas migram para Postgres. Uma liga entre amigos recebe comandos, e o servidor simula. As carreiras solo ficam fora do online, porque o save local pode ser editado.

## 6. Roadmap do MVP

**Mudança em 28/12/2026, a pedido do Carlos:** a interface vem antes. As fases 2 e 3 passam a andar juntas, e cada regra nova entra já com sua tela. Prontos no quintal: treino semanal, calendário até janeiro, torneio de Bairro, mercado inicial, duas obras, cenas de história e save simples no `localStorage` (vai para o IndexedDB quando o histórico crescer). Faltam: muda, virada de ano, rivais persistentes, ranking e as fases 4 a 7.

**29/12/2026:** entraram a cruza, os filhotes, o encarte, o exame de DNA, o pedigree, a muda, a virada de ano, a aposentadoria e três reformas (cabine, viveiro e gaiolas). Diferenças em relação às seções 4.4 a 4.7: fêmea não tem plano de treino, porque a forma dela não tinha efeito; o limite é de 10 filhotes registrados por temporada, sem a opção de filhote sem anilha, que chega com a roda clandestina; cada reforma tem um nível só; nutrição, veterinário e doença ainda não existem. Faltam: rivais persistentes, ranking, Estadual, patrocínio, venda, licença e roda clandestina.

**29/12/2026, progressão aprovada.** O jogo é longo, com cinco fases de carreira: Quintal; Conhecido no bairro (patrocínio, encomendas, funcionário, roda clandestina); Criador de nome (Estadual, licença, venda); Criadouro (sítio, equipe, curió e bicudo); Lenda (Nacional, Campeões, sediar torneio, Mural da Fama). Ordem das entregas:
1. Ranking, rivais fixos, Estadual, patrocínio e metas do avô. **Feita.**
2. Oficina de gaiolas, bicos, encomendas e reformas em 3 níveis que mudam o desenho do quintal. **Feita.**
3. Licença, venda, leilão e funcionários. **Feita.**
4. Roda clandestina e fiscalização. **Feita.**
5. Curió, bicudo, sítio, Nacional e Campeões. **Feita.**

Como ficou a entrega 1: coleiro e trinca têm rodas e rankings separados, e o jogador leva uma ave de cada espécie por etapa. A etapa acontece mesmo sem o jogador. A divisão que ele não disputa é decidida pelo nível dos criadouros, com sorte. São 17 metas com prêmio. O patrocínio aparece entre agosto e novembro, em três marcas (reputação 4, 20 e 40; R$ 80, 200 e 380 por semana), cada uma com uma meta segura e uma ousada; não cumprir custa 3 de reputação. O save passou à versão 3 e converte as anteriores.

Medido em 25 carreiras automáticas de 12 anos: nenhuma travou; 20 chegaram ao Estadual, em geral no 6º ano (a meta da seção de balanceamento é da 2ª à 4ª, para um jogador razoável; o robô não compra aves boas nem escolhe o descanso com cuidado). Só com o nível da ave inicial, a chance de subir no 1º ano é de 12% com atributos 40, 68% com 45 e 92% com 50. O dinheiro ainda sobra, cerca de R$ 28 mil no 12º ano, e isso é assunto das entregas 2 e 3.

Como ficou a entrega 2: o jogador tem um fim de semana por semana e escolhe entre cuidar das aves (+4 de energia), fazer um bico (R$ 90 a 160) ou trabalhar na oficina. São três modelos de gaiola, cinco níveis de mão e três qualidades. As encomendas são de gaiolas, de apresentação (ave com média mínima) e de gravação de CD (canto mínimo); perder um prazo aceito custa 1 de reputação. Encomenda de filhote fica para a entrega 3, com a licença. As seis reformas têm 3 níveis, por R$ 1.500, 5.000 e 15.000, e cada uma muda o desenho da construção. Diferenças em relação à tabela 4.7: o viveiro aceita 1, 2, 3 e 4 casais; a cabine acelera o aprendizado (30%, 45% e 60%) em vez de limitar vagas; nutrição e veterinário ainda não existem. Save na versão 4.

Medido em 25 carreiras automáticas de 12 anos, com oficina e reformas: nenhuma travou, e o saldo fica entre R$ 3 mil e R$ 10 mil o tempo todo, com R$ 3.600 a 10.800 por ano em obras. Ao fim do 12º ano ainda faltava reformar.

Como ficou a entrega 3: a licença comercial pede reputação 10 e R$ 5.000, demora 8 semanas e custa R$ 80 por semana (a seção 4.8 dizia 40, R$ 12.000 e R$ 250, valores que as simulações mostraram fora de alcance). Vende-se só ave nascida no criadouro, em três faixas de preço; até 2 anúncios, ou 4 com a vendedora. Encomendas novas: ave com potencial mínimo, com prazo de 16 a 39 semanas, e cruza com macho de pódio. Leilão em maio, agosto e dezembro, com lances contra um rival de limite oculto. Equipe: tratador (R$ 40), ajudante (R$ 60), treinador (R$ 80) e vendedora (R$ 60) por semana. O mural passa a se renovar a cada 12 semanas a partir do 2º ano. Saldo negativo dispensa a equipe e, na 4ª semana seguida, a família cobre a dívida e a reputação cai 5. Ainda não existem: troca de ave por ave com rivais e venda de ave própria em leilão. Save na versão 5.

Medido em 25 carreiras automáticas de 12 anos com tudo ligado: nenhuma travou; todas tiraram a licença, em geral no 5º ano; as vendas crescem de cerca de R$ 2 mil no 3º ano para R$ 15 a 20 mil no 12º, sem passar da soma das outras receitas.

Como ficou a entrega 4, em relação à seção 4.12: vai uma ave por roda, não duas; prêmios de R$ 2.500, 1.500 e 800, com adversárias de média 42; o atravessador aparece em 40% dos convites. O filhote só fica sem anilha quando o limite da temporada acabou ou um dos pais não tem registro. Ave sem registro pode ser entregue ao centro de triagem, sem multa. Save na versão 6.

Medido em 40 carreiras automáticas de 12 anos, honestas e aceitando todos os convites (cerca de 40 rodas, 4 batidas e 1,8 ave perdida por carreira): no fim do 2º ano, o clandestino está mais rico em 33% dos casos (a meta era 40%; o robô vai mesmo com ave fraca) e com média parecida, R$ 4.368 contra R$ 4.301. No 12º ano tem R$ 10,4 mil contra R$ 22,5 mil, e venceu etapa do Estadual em 3 carreiras contra 15. Nenhum robô foi campeão estadual em 12 anos, então a meta sobre o título não pôde ser medida.

Como ficou a entrega 5: o sítio pede licença, reputação 30 e R$ 25.000, custa R$ 60 por semana, traz mais 12 gaiolas e abre curió e bicudo. As duas espécies são marcadas por segundos de canto, até 60 por minuto, e o placar mostra o tempo. Cada espécie tem três divisões, com troca de 4 criadouros entre vizinhas: Bairro (nível 35), Estadual (50, era 55) e Nacional (58, era 70), este com 50 criadouros, inscrição de R$ 250, viagem de R$ 600 e prêmios de R$ 8.000 a 1.000. O Torneio dos Campeões reúne, depois da última etapa, as 30 melhores aves do Nacional de cada espécie, com R$ 20.000, 10.000 e 5.000. A Copa do Sítio acontece uma vez por ano, em junho ou julho. O Mural da Fama guarda a história das aves. Save na versão 7.

Medido em 24 carreiras automáticas de 20 anos: nenhuma travou. Medianas: Estadual no 6º ano, sítio no 7º, Nacional no 11º, campeão estadual no 13º (16 de 24), primeira vitória no Nacional no 13º (16 de 24) e campeão nacional no 15º (3 de 24). Nenhuma venceu o Torneio dos Campeões; com ave de nível 75, a chance medida é de 6 em 25. Pendência: depois do 12º ano o dinheiro volta a acumular, até cerca de R$ 120 mil no 20º.

**29/12/2026, campeonatos e saúde (entrega 6).** Cada espécie tem o seu campeonato e a sua divisão, e as telas mostram a escada Bairro, Estadual e Nacional de cada uma: ave de espécie que está no Bairro não entra no Nacional, mesmo que outra espécie do criador esteja lá.

Saúde: quatro doenças (coccidiose, ácaro, rouquidão e asa dolorida), com risco base de 0,5% por semana, multiplicado por cansaço, muda, lotação e ave recém-chegada, e reduzido por alimentação, prevenção e enfermaria (sétima reforma, de 3 níveis). Coccidiose e ácaro passam para as outras. Sem tratamento, a cada semana há 20% de chance de sarar e 18% de sequela, que tira 4 de um atributo, uma vez por doença. Nenhuma ave morre. Ave de fora passa 2 semanas em quarentena. No dia da roda, o jogador escolhe um preparo: levar a fêmea, encapar, ambientar ou não mexer. Os números são de jogo, não de veterinária. Save na versão 8.

Medido em 12 carreiras automáticas de 20 anos: quem ignora a saúde tem 16 doenças e 7,5 sequelas por ano; quem só trata, 2,3 e 0,2; quem previne e alimenta bem, 1,0 e 0,1.

**29/12/2026, clube e identidade (entrega 7).** O criadouro tem nome e escudo, montado com 4 formas, 4 fundos, 6 símbolos e 8 cores. O nome aparece no ranking, na apuração e no jornal, e o escudo é pintado na Kombi. Toda ave que chega (mercado, leilão ou portão) abre a tela de nome, e qualquer ave pode trocar de nome na ficha: a troca vale na árvore, na tabela e no histórico. Taças já ganhas guardam o nome da época. Nomes não se repetem no quintal.

O jornal "A Voz do Poleiro" sai toda semana e é montado a partir da situação da carreira, sem ocupar o save. A Copa Anilha de Ouro acontece na primeira semana de novembro (semana 37), só para machos nascidos no próprio quintal e com menos de 4 anos, uma ave por espécie, contra aves jovens da mesma divisão; não vale ponto. Prêmio do campeão: R$ 1.200, R$ 4.000 ou R$ 10.000, conforme a divisão. O desafio da semana paga R$ 40, e cada 5 cumpridos dão 1 de reputação. Save na versão 9.

Medido em 12 carreiras automáticas de 20 anos: nenhuma travou, 3 venceram a Anilha de Ouro. O saldo médio no ano 20 ficou perto de R$ 54 mil, então o dinheiro ainda sobra no fim e depende da entrega 9.

**29/12/2026, canto clássico do curió (entrega 8).** Modalidade própria, com o sítio comprado: 5 etapas (semanas 29, 33, 39, 43 e 47), uma apresentação de 5 minutos por dialeto. Do regulamento da COBRAP para o Praia Grande Clássico [COBRAP-P] vieram os cinco quesitos de 0 a 10, a média, os descontos (0,10 por omissão, 0,25 por nota estranha ou pio, 0,50 por retorno ou falta de entrada), a regra de repetição do curió preto (duas cantadas de 5 cantos, ou uma de 15) e as notas narradas. Ficaram de fora os percentuais mínimos de emissão, a categoria pardo e a desclassificação.

São decisões do jogo, sem regulamento por trás: usar a mesma tabela nos dialetos Paracambi, Timbira e Vovô viu; pôr quem não repete atrás de quem repete, em vez de separar a categoria; o circuito com 14 adversários e pontos 10, 8, 6, 5, 4, 3, 2 e 1; e as divisões por dialeto, em que sobem e descem 3.

O dialeto do filhote é o que ele mais ouviu entre a 4ª e a 32ª semana. A pureza é a parte desse dialeto no total. Curió adulto de outro dialeto no quintal interfere, e a cabine da sala de escuta abafa até zerar no nível 3. Save na versão 10.

Medido em 12 carreiras automáticas de 20 anos: nenhuma travou, 64 apresentações por carreira, nota média 7,10 e lucro de R$ 2,7 mil por carreira, ou seja, a modalidade não aumenta a sobra de dinheiro. Nota média por nível de ave: 6,6 com atributos 50, 8,0 com 70 e 9,3 com 90.

**29/12/2026, de volta à natureza (entrega 9).** Projeto de soltura do bicudo, com a bióloga Iara. Pede sítio e reputação 35, custa R$ 8.000 para entrar e R$ 60 por semana. Baseado no Projeto Bicudo [ANGÁ 2026, Mongabay 2024]: casais de famílias diferentes, exames, pelo menos 30 dias de viveiro na vereda, soltura branda (a porta abre e ninguém espanta) e época de setembro a março. A captura é a principal ameaça, como na vida real.

São números do jogo, não da biologia: chance de se firmar (de 20% a 90%), filhotes por casal, mortes, capturas, lotação da vereda (16, 32, 60 e 100) e o objetivo de 60 aves livres de 10 famílias. Três frentes de 3 níveis (vereda, guarda e escolas) custam R$ 4.000, 8.000 e 16.000 por nível. Sem elas a população some; com as três completas, cresce sozinha. Os ninhos são contados na semana 41 e o censo sai na semana 9. O legado é o encerramento da história, mas a carreira continua. Save na versão 11.

Medido em carreiras automáticas: em 12 de 20 anos, nenhuma travou, 8 abriram a reserva, 3 chegaram ao legado, e o saldo médio no ano 20 caiu de R$ 56 mil para R$ 4 mil. Em 8 de 30 anos, 6 abriram a reserva e as 6 chegaram ao legado, entre os anos 17 e 27.

Fontes: https://www.gov.br/ibama/pt-br/servicos/conversao-multas-ambientais/arquivos/2026/20260707_Projeto_Ibama_Bicudo_Anga.pdf e https://news.mongabay.com/2024/05/rewilding-efforts-throw-a-lifeline-to-brazils-most-trafficked-endangered-bird/

**29/12/2026, canário-da-terra e azulão (entrega 10).** Cada um com campeonato, divisões e 119 criadouros próprios. Chegam ao mercado com a fama, a partir do 2º ano: canário com reputação 10, azulão com 20. Não achei regulamento oficial de nenhum dos dois; só um clube descreve o canário marcado por tempo. São decisões do jogo: canário por tempo, azulão por contagem de cantos; canário costuma ter 3 ovos por ninhada e sente menos a vizinha fria (contágio x0,6); azulão canta pouco, vale mais e sente muito (x1,7). O avô deixa claro que briga de canário é crime e não entra no jogo. O caderno mostra até 4 campeonatos, e o dia de torneio só detalha as espécies com macho no quintal. Save na versão 12, com cerca de 280 mil caracteres no 3º ano.

Medido em 12 carreiras automáticas de 20 anos: nenhuma travou, e todas fizeram pódio com uma espécie nova, na mediana no 3º ano. Um criador que compra toda ave que pode e disputa tudo passa 14% das semanas no vermelho: manter as seis espécies custa caro, e escolher faz parte do jogo.

**29/12/2026, roda entre amigos (entrega 11).** Disputa sem servidor e sem conta. Cada jogador manda o cartão de uma ave, com link ou código de cerca de 110 caracteres (nome, criadouro, escudo, espécie, atributos e canto). Quem junta de 2 a 12 cartões da mesma espécie abre a roda e manda um código que contém todos eles. O motor é determinístico, então todos assistem à mesma disputa. São 3 rodadas de 10 minutos, com 10, 8, 6, 5, 4, 3, 2 e 1 pontos só entre os amigos; rodas com menos de 6 aves se completam com convidadas. Todos chegam com forma 80, energia 90 e fogo 66. É amistoso: não muda a carreira.

Cartão recebido é dado de fora: tipo, limite e soma de conferência são checados. Isso pega código cortado, mas não impede quem souber programar de forjar um cartão. Quem ainda não batizou o criadouro precisa fazer isso antes. A agenda de amigos fica em `passarinheiro.amigos`, fora do save. Mudar os números do motor muda o resultado de rodas antigas.

Ainda falta para um online de verdade: contas, save na nuvem, ranking público e proteção contra trapaça. Isso pede servidor e decisões de custo e privacidade.

**29/12/2026, as lendas, o rolo e a Renata (entrega 12).** Pedido do Carlos. Os nomes das lendas são dele; o jeito de cada uma, os rostos e o nome da esposa são invenção do jogo e podem mudar.

As cinco lendas têm vaga fixa no Nacional da sua espécie: Geraldo e Keko no coleiro, Sérgio no trinca-ferro, Divila no bicudo e Pescão no curió. Elas visitam o quintal por 2 semanas (12% de chance por semana, fora da muda) e podem ser chamadas a cada 6 semanas. No ano 5, o Keko morre de infarto, se já for conhecido há pelo menos 24 semanas: o avô conta, o Geraldo se despede, e o criador herda o Parceiro, coleiro dele. A família assume a vaga na liga.

No rolo, troca-se uma ave por outra, com volta em dinheiro para qualquer lado. A lenda fecha, faz contraproposta ou se ofende; oferta ofensiva gasta a paciência. O Sérgio pede 15% a mais, o Keko aceita 15% a menos e o Divila só escuta duas ofertas ruins. Cada rolo fechado baixa a exigência em 2%, até 5 vezes.

A Renata pergunta o preço de cada ave comprada. Dá para dizer a verdade, dizer metade ou dizer que foi presente. A verdade custa confiança conforme a parte do dinheiro gasta; a mentira custa menos na hora, mas pode ser descoberta por 24 semanas (2,5% por semana na metade, 5% no presente) e aí custa mais, sobretudo na reincidência. Dá para confessar antes, jantar fora ou folgar com a família. Com confiança 20 ela dá um ultimato; em zero, vai embora com metade do dinheiro (até R$ 20 mil), e acaba o salário dela (R$ 100 por semana). Há uma única chance de reconquista, depois de 24 semanas. Save na versão 13.

Medido em 40 casamentos simulados de 4 anos: quem compra uma ave por mês e não cuida da relação separa em 40 de 40, com ou sem mentira. Cuidando, separa em 0 de 40 com a verdade, 3 com a metade e 34 com o "presente". Comprando a cada 3 meses sem cuidar: 0, 31 e 40. Em 12 carreiras automáticas de 20 anos: nenhuma travou, nenhuma separação (o robô diz a verdade), e 11% das semanas no vermelho.

**29/12/2026, evolução visível e treino mais rápido.** O Carlos achou difícil treinar e não via a ave evoluir. O ganho semanal, de 0,3 a 0,6 ponto, sumia no arredondamento. Agora o caderno mostra o ganho da semana, e a ficha mostra o valor geral, o total desde o primeiro treino, um gráfico de até 24 semanas, cada atributo com uma casa decimal e a previsão do plano escolhido. A previsão usa a faixa estimada do potencial só até a primeira semana de treino; depois é exata, e avisa quando a ave está perto do limite. Passar de uma dezena vira aviso na tela. O treino principal rende 50% a mais, e o secundário, o dobro.

Medido em 16 carreiras automáticas de 12 anos: no 4º ano, 70% estão no Estadual (eram 40%); o título nacional continua raro (1 em 16), e nenhuma travou. Com o dobro da taxa antiga, o Nacional chegava cedo e as semanas no vermelho subiam de 28 para 50; por isso ficou no meio.

**30/12/2026, equipe à vista, treino em sequência e explicações.** Pedido do Carlos. O caderno virou uma barra de equipe, com uma vaga por ave: nome, espécie, geral, ganho da semana, energia e forma; vaga amarela é ave cansada, e vermelha, doente. Machos adultos vêm primeiro, depois filhotes e fêmeas. "Suas aves" tem a lista de um lado e a ave escolhida do outro (no celular, a lista fica no alto), e dá para trocar de ave sem fechar nem perder a posição. Cada atributo e cada estado diz o que faz na prova, com base nas regras do motor, e cada treino mostra o efeito por turno, lido da tabela de balanceamento. Voadeira e sala de escuta explicam para que servem e deixam escalar os machos ali mesmo.

O cachorro do quintal e do sítio passou a ser o Orelha, homenagem ao cão comunitário da Praia Brava, em Florianópolis: preto, castanho no pescoço, sobrancelhas claras e focinho grisalho. O jogo não fala da morte dele.

**30/12/2026, sem rolagem, personagem e duas lendas (entrega 13).** Pedido do Carlos. Regra nova de interface: o que se consulta toda semana aparece sem rolar. Na ficha da ave, forma, energia, fogo e canto ficam no alto, e o resto se divide em Treino, Atributos, Estado e Família; a aba escolhida continua ao trocar de ave. Mercado, venda e rolo têm lista curta e detalhe; torneio, cruza, oficina, voadeira e sala de escuta têm abas; o ranking mostra os 5 primeiros e a vizinhança do jogador. Com 21 aves, em 1366x680, a tela das aves caiu de 1,9 para 1,0 janela, e a do mercado, de 2,7 para 1,0; em 390x780, de 3,0 e 6,6 para 1,0. Listas longas (voadeira, ranking) e telas de leitura ainda rolam no celular.

A carreira começa pelo personagem: nome, homem ou mulher, pele, cabelo, cor do cabelo, barba, camisa e chapéu. Ele aparece no quintal e pode ser mudado a qualquer hora. Quem joga de homem é casado com a Renata; de mulher, com o Rafael, com as mesmas regras. As falas usam marcas: {neto/neta} para quem joga, [ela/ele] para o cônjuge e @nome. Save na versão 14; quem já jogava é convidado pelo avô.

Carlos Lohn (coleiro) e Murilo Mattos (trinca-ferro) são os mais fortes do Nacional, com nível 78 contra 68 das outras lendas, e também visitam para rolo. Em 24 temporadas simuladas com o jogador no Nacional, a posição média foi 2,5 e 3,4; Geraldo, Keko e Sérgio ficaram entre 9,5 e 12,8. O jeito e o rosto dos dois são invenção do jogo. Em 16 carreiras automáticas de 12 anos, nenhuma travou, 13 chegaram ao Nacional e nenhuma foi campeã (antes, 1 em 16): o título ficou mais difícil para o robô.

Cada fase termina com algo que se pode jogar ou medir.

| Fase | Entrega | Pronta quando |
|---|---|---|
| **0. Base** | Workspaces, testes, lint, publicação no Pages | Um push publica uma página e os testes rodam |
| **1. A roda** | Motor da prova e comando que narra um torneio em texto | Mesma semente repete o resultado; taxas de vitória ficam a até 3 pontos da tabela 4.2, nas mesmas condições |
| **2. A semana** | Aves, treino, estados, muda, calendário e save no navegador | Uma temporada avança sem tela; fechar e reabrir mantém tudo |
| **3. Jogável** | Mockups aprovados; Início, Plantel, Ficha e Torneio ao vivo | Dá para jogar uma temporada de Bairro no navegador e no celular |
| **4. A carreira** | Rivais, ranking, acesso e rebaixamento, finanças e estruturas | Dez temporadas simuladas sem travar nem quebrar a economia |
| **5. A linhagem** | Cruza, pedigree, sexagem e encarte | Um filhote criado em casa compete, e a árvore aparece correta |
| **6. O negócio** | Mercado, trocas, patrocínio, licença comercial, roda clandestina e fiscalização | O ciclo de criar e vender se paga sem ser a única estratégia; a clandestina cumpre a meta da seção 4.12 |
| **7. Lançamento** | Tutorial, textos, exportação, acessibilidade e balanceamento | Cinco pessoas de fora jogam uma temporada sem ajuda |

A fase 1 vem antes de qualquer tela de propósito: se ler o torneio em texto já dá vontade de torcer, o jogo existe.

**Metas de balanceamento, medidas por jogador automático**
- Jogador razoável chega ao Estadual entre a 2ª e a 4ª temporada e disputa o título estadual entre a 7ª e a 10ª, com ave criada em casa.
- Licença comercial entre a 3ª e a 5ª.
- Nenhum plano semanal único vence os outros em mais de 60% dos casos.

**Depois do MVP:** save na nuvem opcional; curió e bicudo com fibra por tempo; canto clássico; Nacional e Campeões; ligas online.

## 7. O que fica com quem constrói
Nomes de arquivos e funções, gerenciamento de estado na tela, geração de nomes, textos da narração, formato interno dos eventos e ajuste fino dos números, desde que as metas acima sejam medidas.

## 8. Fontes
- [UENF] Dissertação de A. B. Marques: https://uenf.br/posgraduacao/ecologia-recursosnaturais/wp-content/uploads/sites/7/2013/11/Andr%C3%A9-Bohrer-Marques-LCA.pdf (lida em parte)
- [UFSC] N. F. Cintra, "Passarinheiros": https://core.ac.uk/download/200767193.pdf
- [UFPA] Vocabulário dos passarinheiros do Caeté/PA: https://periodicos.ufpa.br/index.php/moara/article/download/9065/6379
- [USP] Estresse em trinca-ferro: https://www.teses.usp.br/teses/disponiveis/10/10131/tde-29042021-104314/ (resumo)
- [IBAMA-D] Diagnóstico 2004 a 2020: https://www.ibama.gov.br/phocadownload/publicacoes/livros/2022-10-17_Criacao_de_Passerifomes_diagnostico_2004_2020.pdf (lido em parte)
- [IN10] IN IBAMA 10/2011: https://www.ibama.gov.br/phocadownload/fauna/sispass/2018-01-08-IN.10.11.alterada-pela-IN-14.17.pdf
- [LEI] Lei 15.587/2026: https://portaldalegislacao.presidencia.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15587.htm
- [DEC] Decreto 6.514/2008: https://planalto.gov.br/ccivil_03/_ato2007-2010/2008/decreto/D6514compilado.htm (valores conferidos em imprensa)
- [RENCTAS] https://www.oeco.org.br/wp-content/uploads/2023/02/RENCTAS_PROPOSTA_PASSERIFORMES_CONAMA.pdf (trecho)
- [COBRAP-C] Fibra de coleiro 2025: https://www.cobrap.org.br/Downloads/regulamento-cobrap-fibra-coleiro-2025.pdf
- [COBRAP-T] Fibra de trinca-ferro 2025: https://www.cobrap.org.br/Downloads/regulamento-cobrap-fibra-trinca-ferro-2025.pdf
- [COBRAP-B] Fibra de bicudo e curió 2025: https://www.cobrap.org.br/Downloads/regulamento-cobrap-fibra-bicudo-curio-2025.pdf
- [COBRAP-P] Praia Grande Clássico 2026: https://cobrap.org.br/Downloads/regulamento-de-canto-curio-praia-grande-classico-2026.pdf
- [SOBSJB] https://www.sobsjb.com.br/regulamentos.php (trecho)
- [CF] https://developers.cloudflare.com/pages/platform/limits
- Coleiro (reprodução; a página se contradiz em alguns números): https://www.portalsaofrancisco.com.br/coleiro
- Managers: https://www.hattrick.org/en-us/Help/Rules/ , https://www.tecmundo.com.br/voxel/502903-brasfoot-libera-registro-gratis-veja-como-baixar-e-jogar-atualmente.htm , https://criticalhits.com.br/games/browserfoot-manager-de-futebol-pelo-navegador-e-lancado/
