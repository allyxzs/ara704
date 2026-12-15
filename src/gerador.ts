// ARA 704 — Gerador de Testes: lê o comportamento real do código-fonte
// (funções exportadas, parâmetros tipados, ramos if/throw/ternário) e
// monta casos de teste: caminho feliz, limites das comparações, entradas
// vazias e ramos de erro. Só stdlib, tudo local e determinístico.

export interface Parametro { nome: string; tipo: string; padrao?: string }
export interface Funcao {
  nome: string; parametros: Parametro[]; retorno: string;
  comparacoes: { parametro: string; operador: string; limite: number }[];
  erros: string[]; ramos: number;
}
export interface Caso {
  funcao: string; titulo: string; tipo: "feliz" | "limite" | "vazio" | "erro";
  argumentos: string[]; esperaErro: boolean;
}
export interface Relatorio {
  funcoes: Funcao[]; casos: Caso[];
  porTipo: Record<string, number>; codigoTeste: string;
}

function corpoEntreChaves(codigo: string, inicio: number): string {
  let profundidade = 0;
  for (let i = inicio; i < codigo.length; i++) {
    if (codigo[i] === "{") profundidade++;
    if (codigo[i] === "}") { profundidade--; if (profundidade === 0) return codigo.slice(inicio, i + 1); }
  }
  return codigo.slice(inicio);
}

export function analisarCodigo(codigo: string): Funcao[] {
  const funcoes: Funcao[] = [];
  const padroes = [
    /(?:export\s+)?(?:async\s+)?function\s+(\w+)\s*\(([^)]*)\)\s*(?::\s*([\w<>\[\]| ]+))?\s*\{/g,
    /(?:export\s+)?const\s+(\w+)\s*=\s*(?:async\s*)?\(([^)]*)\)\s*(?::\s*([\w<>\[\]| ]+))?\s*=>\s*\{/g,
  ];
  for (const re of padroes) {
    let m: RegExpExecArray | null;
    while ((m = re.exec(codigo)) !== null) {
      const corpo = corpoEntreChaves(codigo, m.index + m[0].length - 1);
      const parametros = m[2].trim() === "" ? [] : m[2].split(",").map((p) => {
        const [decl, padrao] = p.split("=").map((s) => s.trim());
        const [nome, tipo] = decl.split(":").map((s) => s.trim());
        return { nome: nome.replace("?", ""), tipo: tipo ?? inferir(padrao), padrao };
      });
      const comparacoes: Funcao["comparacoes"] = [];
      const reComp = /(\w+)\s*(>=|<=|>|<|===|!==)\s*(-?\d+(?:\.\d+)?)/g;
      let c: RegExpExecArray | null;
      while ((c = reComp.exec(corpo)) !== null) {
        if (parametros.some((p) => p.nome === c![1])) {
          comparacoes.push({ parametro: c[1], operador: c[2], limite: Number(c[3]) });
        }
      }
      const erros = [...corpo.matchAll(/throw\s+new\s+Error\(\s*["'`]([^"'`]*)["'`]/g)].map((e) => e[1]);
      const ramos = (corpo.match(/\bif\s*\(/g) ?? []).length +
        (corpo.match(/\?[^:]+:/g) ?? []).length +
        (corpo.match(/\bcase\b/g) ?? []).length;
      funcoes.push({ nome: m[1], parametros, retorno: (m[3] ?? "unknown").trim(), comparacoes, erros, ramos });
    }
  }
  return funcoes.sort((a, b) => a.nome.localeCompare(b.nome));
}

function inferir(padrao?: string): string {
  if (!padrao) return "unknown";
  if (/^-?\d/.test(padrao)) return "number";
  if (/^["'`]/.test(padrao)) return "string";
  if (/^(true|false)$/.test(padrao)) return "boolean";
  if (padrao.startsWith("[")) return "array";
  return "unknown";
}

export function valorExemplo(p: Parametro): string {
  if (p.padrao) return p.padrao;
  const nome = p.nome.toLowerCase();
  if (p.tipo === "number" || /idade|preco|valor|qtd|quantidade|total|ano|nota/.test(nome)) {
    if (nome.includes("idade")) return "30";
    if (/preco|valor|total/.test(nome)) return "200";
    return "10";
  }
  if (p.tipo === "boolean" || /^(is|tem|ativo|vip)/.test(nome)) return "true";
  if (p.tipo.endsWith("[]") || p.tipo === "array") return "[1, 2, 3]";
  if (p.tipo === "string" || /nome|titulo|texto|email/.test(nome)) return '"exemplo"';
  return "undefined";
}

export function gerarCasos(funcoes: Funcao[]): Caso[] {
  const casos: Caso[] = [];
  for (const f of funcoes) {
    const base = f.parametros.map(valorExemplo);
    casos.push({ funcao: f.nome, titulo: "caminho feliz", tipo: "feliz", argumentos: base, esperaErro: false });
    const vistos = new Set<string>();
    for (const comp of f.comparacoes) {
      const idx = f.parametros.findIndex((p) => p.nome === comp.parametro);
      for (const delta of [-1, 0, 1]) {
        const v = comp.limite + delta;
        const chave = `${comp.parametro}=${v}`;
        if (vistos.has(chave)) continue;
        vistos.add(chave);
        const args = [...base]; args[idx] = String(v);
        casos.push({
          funcao: f.nome, tipo: "limite", esperaErro: false, argumentos: args,
          titulo: `${comp.parametro} ${comp.operador} ${comp.limite}: fronteira ${v}`,
        });
      }
    }
    f.parametros.forEach((p, i) => {
      const vazio = p.tipo === "string" ? '""' : p.tipo.endsWith("[]") || p.tipo === "array" ? "[]" : null;
      if (vazio !== null) {
        const args = [...base]; args[i] = vazio;
        casos.push({ funcao: f.nome, titulo: `${p.nome} vazio`, tipo: "vazio", argumentos: args, esperaErro: f.erros.length > 0 });
        if (f.erros.length > 0) vistos.add(`erro:${args.join(",")}`);
      }
    });
    for (const erro of f.erros) {
      // Reproduz o ramo de erro: número negativo / string vazia conforme o 1º parâmetro.
      const args = [...base];
      const p0 = f.parametros[0];
      if (p0) args[0] = p0.tipo === "string" ? '""' : "-1";
      const chave = `erro:${args.join(",")}`;
      if (vistos.has(chave)) continue;
      vistos.add(chave);
      casos.push({ funcao: f.nome, titulo: `lança "${erro}"`, tipo: "erro", argumentos: args, esperaErro: true });
    }
  }
  return casos;
}

export function gerarCodigoTeste(funcoes: Funcao[], casos: Caso[], modulo = "./modulo.ts"): string {
  const nomes = funcoes.map((f) => f.nome).join(", ");
  const linhas = [
    "// Gerado pelo ARA 704 a partir do comportamento real — revise os valores esperados.",
    'import { test } from "node:test";',
    'import assert from "node:assert/strict";',
    `import { ${nomes} } from "${modulo}";`,
    "",
  ];
  for (const caso of casos) {
    const chamada = `${caso.funcao}(${caso.argumentos.join(", ")})`;
    linhas.push(`test("${caso.funcao}: ${caso.titulo}", () => {`);
    if (caso.esperaErro) {
      linhas.push(`  assert.throws(() => ${chamada});`);
    } else {
      linhas.push(`  const resultado = ${chamada};`);
      linhas.push("  assert.notEqual(resultado, undefined); // TODO: fixe o valor esperado");
    }
    linhas.push("});", "");
  }
  return linhas.join("\n");
}

export function gerarRelatorio(codigo: string, modulo = "./modulo.ts"): Relatorio {
  const funcoes = analisarCodigo(codigo);
  const casos = gerarCasos(funcoes);
  const porTipo: Record<string, number> = { feliz: 0, limite: 0, vazio: 0, erro: 0 };
  for (const c of casos) porTipo[c.tipo]++;
  return { funcoes, casos, porTipo, codigoTeste: gerarCodigoTeste(funcoes, casos, modulo) };
}
