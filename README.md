# Passarinheiro Manager

Manager de navegador sobre torneios de canto de pássaros. O design está em
[`docs/superpowers/specs`](docs/superpowers/specs).

## Comandos

Requer Node 22.22.2 ou mais novo.

| Comando | O que faz |
|---|---|
| `npm install` | Instala tudo |
| `npm run dev` | Abre a página em modo de desenvolvimento |
| `npm run roda` | Narra um torneio no terminal; `npm run roda -- --ajuda` lista as opções |
| `npm run calibrar` | Mede as chances de vitória em 2.000 torneios por cenário |
| `npm test` | Roda os testes |
| `npm run lint` e `npm run tipos` | Verificam o código |
| `npm run build` | Gera a página em `apps/web/dist` |

## Pastas

- `packages/motor`: regras e simulação, sem tela, relógio ou rede.
- `apps/web`: página e narração.
- `ferramentas`: comandos de terminal.
- `ferramentas/arte`: gera a pixel art (`python3 ferramentas/arte/gerar.py`, requer numpy, scipy e pillow).

## Publicação

Cada push na `main` testa e publica a página no GitHub Pages:
https://carloshlohn.github.io/passarinheiro-manager/

### Alternativa: Cloudflare Pages

Pode ficar na mesma conta de outros projetos. No painel, crie um projeto Pages
ligado a este repositório, com:

- Comando de build: `npm run build`
- Pasta de saída: `apps/web/dist`
- Variável de ambiente: `NODE_VERSION` = `22`
