import { criarSorteio, type Concorrente } from '@passarinheiro/motor'

export const AVES = `Relâmpago Trovão Diamante Pingo Corisco Violeiro Repente Sereno Canela Brasa Ventania Cometa
Sabre Foguete Pimenta Graúna Topázio Rubi Jade Marfim Bronze Cristal Faraó Cigano Boêmio Seresteiro
Maestro Tenor Berrante Clarim Pandeiro Cavaquinho Sanfona Repique Batuque Baião Xaxado Fandango
Mandacaru Umbuzeiro Jatobá Ipê Cedro Aroeira Juazeiro Buriti Garoa Neblina Orvalho Aurora Crepúsculo
Mirante Riacho Cascata Cachoeira Serrano Praiano Sertanejo Pantaneiro Mineirinho Capixaba Paulistinha
Baianinho Valente Guerreiro Campeiro`.split(/\s+/)

export const CRIADOUROS = `Boa Vista|Recanto do Coleiro|Sítio da Serra|Canto da Mata|Santa Rita|Vale Verde|Bela Aurora
Três Irmãos|Pouso Alegre do Canto|Água Limpa|Ribeirão do Canto|São Bento|Morro Azul|Estrela da Manhã
Porteira Velha|Bico de Ouro|Pena Dourada|Asa Branca do Vale|Quintal do Zeca|Família Moreira|Dois Coqueiros
Pedra Bonita|Lagoa Funda|Cantinho do Tião|Campo Largo|Serra Mansa|Flor do Campo|Barra Nova|Terra Roxa
Rancho da Viola|Beira Rio|Alto da Colina|Vila Esperança|Boa Esperança|Santo Antônio|Paineira|Laranjeiras
Ninho Feliz|Alvorada do Sul|Capim Dourado|Várzea Grande do Canto|Chapadão`.split(/[|\n]/)

export const ROMANOS = ['', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII', ' IX', ' X', ' XI', ' XII', ' XIII', ' XIV', ' XV', ' XVI']

export function gerarRoda(e: { quantidade: number; media: number; semente: string }): Concorrente[] {
  const s = criarSorteio(e.semente, 'aves')
  const valor = (media: number, desvio: number, minimo: number, maximo: number) =>
    Math.round(Math.min(maximo, Math.max(minimo, s.normal(media, desvio))))
  const atributo = () => valor(e.media, 8, 5, 99)

  const criadores = CRIADOUROS.map((nome) => ({
    nome,
    distanciaKm: 1 + s.inteiro(400),
    idade: 18 + s.inteiro(63),
  }))
  const nomes = s.embaralhar(AVES)

  return Array.from({ length: e.quantidade }, (_, i) => ({
    id: `rival-${i + 1}`,
    nome: nomes[i % nomes.length]! + (ROMANOS[Math.floor(i / nomes.length)] ?? ` ${i}`),
    criador: criadores[s.inteiro(criadores.length)]!,
    atributos: {
      fibra: atributo(),
      ritmo: atributo(),
      folego: atributo(),
      regularidade: atributo(),
      temperamento: atributo(),
    },
    estados: { forma: valor(70, 12, 20, 100), energia: valor(85, 8, 40, 100), fogo: valor(70, 10, 20, 100) },
    canto: 60,
  }))
}

/** A ave de teste do jogador, bem preparada e com todos os atributos iguais. */
export function minhaAve(geral: number): Concorrente {
  return {
    id: 'minha',
    nome: 'Faísca',
    criador: { nome: 'Criadouro do Avô', distanciaKm: 30, idade: 35 },
    atributos: { fibra: geral, ritmo: geral, folego: geral, regularidade: geral, temperamento: geral },
    estados: { forma: 80, energia: 90, fogo: 72 },
    canto: 60,
  }
}
