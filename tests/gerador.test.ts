import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analisarCodigo, gerarRelatorio } from "../src/gerador.ts";
import { CODIGO_DEMO, relatorioDemo } from "../src/demo.ts";
import { graficoSVG } from "../src/grafico.ts";

test("demo: 3 funções, 21 casos por tipo", () => {
  const r = relatorioDemo();
  assert.deepEqual(r.funcoes.map((f) => f.nome), ["classificarIdade", "desconto", "slug"]);
  assert.equal(r.casos.length, 21);
  assert.deepEqual(r.porTipo, { feliz: 3, limite: 15, vazio: 1, erro: 2 });
});

test("limites cercam cada comparação (17/18/19 e 64/65/66)", () => {
  const args = relatorioDemo().casos
    .filter((c) => c.funcao === "classificarIdade" && c.tipo === "limite")
    .map((c) => c.argumentos[0]);
  assert.deepEqual(args, ["-1", "0", "1", "17", "18", "19", "64", "65", "66"]);
});

test("ramos de erro viram assert.throws no código gerado", () => {
  const r = relatorioDemo();
  assert.match(r.codigoTeste, /assert\.throws\(\(\) => desconto\(-1, true\)\)/);
  assert.match(r.codigoTeste, /test\("slug: titulo vazio"/);
  assert.equal((r.codigoTeste.match(/^test\(/gm) ?? []).length, 21);
});

test("demo embutida é idêntica ao exemplo", () => {
  assert.equal(readFileSync(new URL("../exemplo/calculadora.ts", import.meta.url), "utf8"), CODIGO_DEMO);
});

test("arrow function e padrão inferem tipos", () => {
  const f = analisarCodigo("export const dobro = (n = 2) => { if (n > 10) return 20; return n * 2; };");
  assert.equal(f.length, 1);
  assert.equal(f[0].parametros[0].tipo, "number");
  assert.deepEqual(f[0].comparacoes, [{ parametro: "n", operador: ">", limite: 10 }]);
});

test("código sem função gera zero casos sem quebrar", () => {
  const r = gerarRelatorio("const x = 1;");
  assert.equal(r.funcoes.length, 0);
  assert.equal(r.casos.length, 0);
});

test("gráfico determinístico e igual ao asset", () => {
  assert.equal(graficoSVG(), graficoSVG());
  assert.equal(readFileSync(new URL("../assets/grafico.svg", import.meta.url), "utf8"), graficoSVG());
});
