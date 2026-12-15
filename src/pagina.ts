import { relatorioDemo } from "./demo.ts";

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Laboratório de bancada: tubos de ensaio etiquetados por tipo de caso,
// prateleira escura, etiquetas de papel coladas à mão.
export function paginaHTML(): string {
  const r = relatorioDemo();
  const cores: Record<string, string> = { feliz: "#2e7d5b", limite: "#2563eb", vazio: "#d97706", erro: "#b3261e" };
  const tubos = Object.entries(r.porTipo).map(([tipo, n]) => {
    const altura = 30 + Math.round((n / Math.max(...Object.values(r.porTipo))) * 120);
    return `<figure class="tubo"><div class="vidro"><div class="liquido" style="height:${altura}px;background:${cores[tipo]}"></div></div>
<figcaption><span class="etiqueta">${tipo}</span><b>${n}</b></figcaption></figure>`;
  }).join("");
  const fichas = r.casos.map((c) =>
    `<li><span class="selo" style="background:${cores[c.tipo]}">${c.tipo}</span> ${esc(c.funcao)}: ${esc(c.titulo)} <code>${esc(c.funcao)}(${esc(c.argumentos.join(", "))})</code>${c.esperaErro ? " — espera erro" : ""}</li>`).join("");
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>ARA 704 — Gerador de Testes</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#10181f;color:#e8f0f2;font-family:Verdana,Geneva,sans-serif}
.bancada{max-width:1020px;margin:0 auto;padding:26px 16px 44px}
h1{font-family:'Courier New',monospace;letter-spacing:1px;margin:0}.sub{color:#9fb6c3}
.prateleira{display:flex;gap:26px;justify-content:center;background:linear-gradient(#22313d,#18242e);border-bottom:10px solid #3a2c1e;border-radius:8px;padding:22px 10px 12px;margin:22px 0}
.tubo{margin:0;text-align:center}.vidro{width:58px;height:172px;margin:0 auto;border:3px solid #b9d2de;border-top:0;border-radius:0 0 29px 29px;display:flex;align-items:flex-end;overflow:hidden;background:#ffffff10}
.liquido{width:100%}.etiqueta{display:block;background:#f3e9c8;color:#333;font-family:'Courier New',monospace;padding:2px 6px;transform:rotate(-2deg);margin:8px 0 2px}
.painel{background:#18242e;border:1px solid #2c3f4e;border-radius:8px;padding:18px 22px;margin:18px 0}
ul{line-height:1.9;padding-left:18px}.selo{color:#fff;border-radius:3px;padding:1px 7px;font-size:12px;font-family:'Courier New',monospace}
code{color:#ffd479}textarea{width:100%;min-height:150px;background:#0c1218;color:#e8f0f2;border:1px solid #2c3f4e;font-family:monospace;padding:10px}
button{background:#2e7d5b;color:#fff;border:0;padding:10px 20px;font-size:15px;border-radius:4px;cursor:pointer}
pre{background:#0c1218;padding:14px;overflow-x:auto;border-radius:6px;font-size:13px}
footer{text-align:center;color:#9fb6c3;font-size:13px}
</style></head><body><div class="bancada">
<h1>ARA 704 · Gerador de Testes</h1>
<p class="sub">Testes a partir do comportamento real: ramos, limites e erros lidos do seu código — bancada local, nada sai da máquina.</p>
<div class="prateleira">${tubos}</div>
<section class="painel"><h2>Amostra da demo</h2>
<p>${r.funcoes.length} funções (${r.funcoes.map((f) => esc(f.nome)).join(", ")}) → <b>${r.casos.length} casos</b> etiquetados:</p>
<ul id="casos">${fichas}</ul></section>
<section class="painel"><h2>Coloque seu código no tubo</h2>
<textarea id="codigo" placeholder="export function soma(a: number, b: number) { ... }"></textarea>
<p><button id="btn">Gerar casos</button> <span id="resumo"></span></p>
<pre id="saida">O código de teste (node:test) aparece aqui.</pre></section>
<footer>ARA 704 · porta 7040 · só 127.0.0.1</footer></div>
<script>
document.getElementById('btn').onclick=async()=>{
 const r=await fetch('/api/gerar',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({codigo:document.getElementById('codigo').value})});
 const d=await r.json();
 document.getElementById('resumo').textContent=d.funcoes.length+' funções → '+d.casos.length+' casos';
 document.getElementById('saida').textContent=d.codigoTeste;
 document.getElementById('casos').innerHTML=d.casos.map(c=>'<li>'+c.tipo+' · '+c.funcao+': '+c.titulo+'</li>').join('');
};
</script></body></html>`;
}
