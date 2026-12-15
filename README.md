# ARA 704 — Gerador de Testes

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo ARA 704">

**Testes a partir do comportamento real: o laboratório lê suas funções, ramos e comparações e etiqueta os casos que faltam.**

O ARA 704 analisa código TypeScript/JavaScript (só stdlib do Node, sem dependências) e extrai de cada função exportada: parâmetros e tipos, comparações com constantes, ramos `if`/ternário e `throw`s. A partir disso gera casos de quatro tipos — **caminho feliz**, **limite** (fronteira −1/0/+1 de cada comparação), **vazio** (string/array vazios) e **erro** (reproduzindo o ramo que lança) — e escreve o arquivo de teste em `node:test`, pronto para você fixar os valores esperados. Determinístico e 100% local: sem IA, sem nuvem.

![print do laboratório de bancada](assets/print.png)

## Exemplo real (demo)

`./bin/ara704 demo` analisa `exemplo/calculadora.ts` (3 funções) e gera **21 casos** — feliz 3, limite 15, vazio 1, erro 2:

```text
Funções analisadas: 3 (classificarIdade, desconto, slug)
Casos gerados: 21 — feliz 3, limite 15, vazio 1, erro 2
  classificarIdade(idade: number) → string · 3 ramo(s), 3 comparação(ões), 1 erro(s) · 11 casos
    [limite] idade < 18: fronteira 17 → classificarIdade(17)
    [limite] idade < 18: fronteira 18 → classificarIdade(18)
    [limite] idade >= 65: fronteira 64/65/66 …
    [erro] lança "idade negativa" → classificarIdade(-1) (espera erro)
  desconto(preco: number, vip: boolean) → number · 8 casos (limites -1/0/1 e 99/100/101)
  slug(titulo: string) → string · 2 casos (feliz e titulo vazio que lança)
```

O código gerado usa `assert.throws` nos ramos de erro e marca com `// TODO: fixe o valor esperado` onde você deve cravar a saída — o gerador não inventa expectativas, ele garante que nenhum ramo fica sem caso.

![gráfico de casos por tipo](assets/grafico.svg)

## Como rodar (CLI)

Requer Node 22+ (type stripping nativo; zero dependências, sem build).

```bash
./bin/ara704 demo                                   # análise determinística do exemplo
./bin/ara704 analisar src/meu-modulo.ts             # resumo dos casos
./bin/ara704 gerar src/meu-modulo.ts                # código de teste no stdout
./bin/ara704 gerar src/meu-modulo.ts --saida meu-modulo.test.ts
./bin/ara704 grafico > assets/grafico.svg           # gráfico determinístico
./bin/ara704 serve                                  # interface web local
./bin/ara704 --version
```

## Interface web

`./bin/ara704 serve` abre o **laboratório de bancada** em <http://127.0.0.1:7040>: tubos de ensaio etiquetados por tipo de caso (nível = quantidade), a lista de casos da demo e um tubo para colar seu código e gerar os casos + código de teste na hora.

API JSON (só localhost):

- `GET /api/health` → `{"ok":true,"agente":"ara704","versao":"1.0.0","porta":7040}`
- `GET /api/demo` → relatório da demo (funções, casos, código gerado)
- `POST /api/gerar` com `{"codigo":"..."}` → relatório completo

## Testes

```bash
make test    # node --test tests/*.test.ts (núcleo, limites, servidor)
make check   # testes + gráfico byte a byte + demo
```

## Privacidade

Tudo roda localmente: sem rede externa, sem CDN, sem telemetria e sem pacotes de terceiros. O servidor escuta só em `127.0.0.1:7040` e o código analisado nunca sai da sua máquina.

## Licença

MIT © 2026 allyxzs. Família ARA 7xx — Engenharia & Qualidade.
