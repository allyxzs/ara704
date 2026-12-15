import { readFileSync, writeFileSync } from "node:fs";
import { gerarRelatorio } from "./gerador.ts";
import { relatorioDemo, resumoTexto } from "./demo.ts";
import { graficoSVG } from "./grafico.ts";
import { servir, PORTA } from "./servidor.ts";

export const VERSAO = "1.0.0";

const USO = `ARA 704 — Gerador de Testes (laboratório de bancada)
Testes a partir do comportamento real do seu código. Nada sai da máquina.

Uso:
  ara704 demo                      análise determinística do exemplo
  ara704 gerar <arquivo.ts>        casos + código de teste (node:test)
  ara704 gerar <arquivo> --saida <teste.ts>
  ara704 analisar <arquivo.ts>     só o resumo dos casos
  ara704 grafico                   SVG dos casos da demo (stdout)
  ara704 serve                     interface web em http://127.0.0.1:${PORTA}
  ara704 --version | --help
`;

const [comando, ...resto] = process.argv.slice(2);
switch (comando) {
  case undefined:
  case "--help":
  case "-h":
    process.stdout.write(USO);
    break;
  case "--version":
  case "-v":
    console.log("ara704", VERSAO);
    break;
  case "demo":
    process.stdout.write(resumoTexto(relatorioDemo()));
    break;
  case "grafico":
    process.stdout.write(graficoSVG());
    break;
  case "serve":
    servir();
    break;
  case "gerar":
  case "analisar": {
    const arquivo = resto.find((a) => !a.startsWith("--"));
    if (!arquivo) { console.error("informe o arquivo de código"); process.exit(1); }
    const codigo = readFileSync(arquivo, "utf8");
    const rel = gerarRelatorio(codigo, "./" + arquivo.split("/").pop());
    if (comando === "analisar") {
      process.stdout.write(resumoTexto(rel));
    } else {
      const idx = resto.indexOf("--saida");
      if (idx >= 0 && resto[idx + 1]) {
        writeFileSync(resto[idx + 1], rel.codigoTeste);
        console.log(`${rel.casos.length} casos escritos em ${resto[idx + 1]}`);
      } else {
        process.stdout.write(rel.codigoTeste);
      }
    }
    break;
  }
  default:
    console.error("comando desconhecido:", comando);
    process.stdout.write(USO);
    process.exit(1);
}
