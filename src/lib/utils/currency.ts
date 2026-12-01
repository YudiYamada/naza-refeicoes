const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCentsToBRL(cents: number): string {
  return brlFormatter.format(cents / 100);
}

export function parseBRLToCents(value: string): number {
  const digitsOnly = value.replace(/\D/g, "");
  return digitsOnly ? Number.parseInt(digitsOnly, 10) : 0;
}

export function maskBRLInput(value: string): string {
  const cents = parseBRLToCents(value);
  return formatCentsToBRL(cents);
}
