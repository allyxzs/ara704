import { test } from "node:test";
import assert from "node:assert/strict";
import { criarServidor } from "../src/servidor.ts";

test("health, demo e gerar via API", async () => {
  const srv = criarServidor();
  await new Promise<void>((ok) => srv.listen(0, "127.0.0.1", ok));
  const porta = (srv.address() as { port: number }).port;
  try {
    const health = await (await fetch(`http://127.0.0.1:${porta}/api/health`)).json() as any;
    assert.equal(health.agente, "ara704");
    assert.equal(health.porta, 7040);
    const demo = await (await fetch(`http://127.0.0.1:${porta}/api/demo`)).json() as any;
    assert.equal(demo.casos.length, 21);
    const gerado = await (await fetch(`http://127.0.0.1:${porta}/api/gerar`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codigo: "export function f(x: number) { if (x < 5) throw new Error('pequeno'); return x; }" }),
    })).json() as any;
    assert.equal(gerado.funcoes[0].nome, "f");
    assert.ok(gerado.casos.some((c: any) => c.tipo === "erro"));
    const pagina = await (await fetch(`http://127.0.0.1:${porta}/`)).text();
    assert.match(pagina, /Gerador de Testes/);
  } finally {
    srv.close();
  }
});
