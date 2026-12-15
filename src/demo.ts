import { gerarRelatorio, type Relatorio } from "./gerador.ts";

// Idêntico a exemplo/calculadora.ts (conferido em teste).
export const CODIGO_DEMO = `// Módulo de exemplo do ARA 704 — comportamento real para gerar testes.
export function desconto(preco: number, vip: boolean): number {
  if (preco < 0) throw new Error("preço negativo");
  if (vip && preco >= 100) return preco * 0.8;
  return preco * 0.95;
}

export function classificarIdade(idade: number): string {
  if (idade < 0) throw new Error("idade negativa");
  if (idade < 18) return "menor";
  if (idade >= 65) return "sênior";
  return "adulto";
}

export function slug(titulo: string): string {
  if (!titulo) throw new Error("título vazio");
  return titulo.toLowerCase().replace(/\\s+/g, "-");
}
`;

export function relatorioDemo(): Relatorio {
  return gerarRelatorio(CODIGO_DEMO, "./calculadora.ts");
}

export function resumoTexto(r: Relatorio): string {
  const linhas = [
    `Funções analisadas: ${r.funcoes.length} (${r.funcoes.map((f) => f.nome).join(", ")})`,
    `Casos gerados: ${r.casos.length} — feliz ${r.porTipo.feliz}, limite ${r.porTipo.limite}, vazio ${r.porTipo.vazio}, erro ${r.porTipo.erro}`,
  ];
  for (const f of r.funcoes) {
    const casos = r.casos.filter((c) => c.funcao === f.nome);
    linhas.push(`  ${f.nome}(${f.parametros.map((p) => `${p.nome}: ${p.tipo}`).join(", ")}) → ${f.retorno}` +
      ` · ${f.ramos} ramo(s), ${f.comparacoes.length} comparação(ões), ${f.erros.length} erro(s) · ${casos.length} casos`);
    for (const c of casos) {
      linhas.push(`    [${c.tipo}] ${c.titulo} → ${c.funcao}(${c.argumentos.join(", ")})${c.esperaErro ? " (espera erro)" : ""}`);
    }
  }
  return linhas.join("\n") + "\n";
}
