// Módulo de exemplo do ARA 704 — comportamento real para gerar testes.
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
  return titulo.toLowerCase().replace(/\s+/g, "-");
}
