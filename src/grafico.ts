import { relatorioDemo } from "./demo.ts";

// Gráfico determinístico: tubos de ensaio por tipo de caso gerado na demo.
export function graficoSVG(): string {
  const r = relatorioDemo();
  const tipos: [string, string][] = [
    ["feliz", "#2e7d5b"], ["limite", "#2563eb"], ["vazio", "#d97706"], ["erro", "#b3261e"],
  ];
  const max = Math.max(...tipos.map(([t]) => r.porTipo[t]));
  const partes = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="360" viewBox="0 0 720 360">`,
    `<rect width="720" height="360" fill="#16202a"/>`,
    `<text x="24" y="36" font-family="monospace" font-size="19" fill="#e8f0f2">ARA 704 — casos gerados por tipo (demo)</text>`,
    `<text x="24" y="60" font-family="monospace" font-size="13" fill="#9fb6c3">${r.funcoes.length} funções · ${r.casos.length} casos · comportamento real do exemplo</text>`,
  ];
  tipos.forEach(([tipo, cor], i) => {
    const x = 90 + i * 160;
    const altura = Math.round((r.porTipo[tipo] / max) * 190);
    const y = 300 - altura;
    partes.push(`<rect x="${x}" y="96" width="64" height="208" rx="30" fill="none" stroke="#9fb6c3" stroke-width="3"/>`);
    partes.push(`<path d="M ${x + 4} ${y} h 56 v ${300 - y - 26} a 28 26 0 0 1 -56 0 z" fill="${cor}"/>`);
    partes.push(`<text x="${x + 32}" y="330" text-anchor="middle" font-family="monospace" font-size="14" fill="#e8f0f2">${tipo}</text>`);
    partes.push(`<text x="${x + 32}" y="86" text-anchor="middle" font-family="monospace" font-size="18" fill="#e8f0f2">${r.porTipo[tipo]}</text>`);
  });
  partes.push("</svg>", "");
  return partes.join("\n");
}
