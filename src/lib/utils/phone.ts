export function formatBrazilianPhoneInput(value: string): string {
  const digits = value.replace(/\D/g, "");

  if (digits.length > 11) {
    return value;
  }

  if (digits.length === 0) {
    return "";
  }

  if (digits.length === 1) {
    return `(${digits}`;
  }

  const areaCode = digits.slice(0, 2);

  if (digits.length === 2) {
    return `(${areaCode})`;
  }

  const subscriber = digits.slice(2);
  const prefixLength = digits.length > 10 ? 5 : 4;
  const prefix = subscriber.slice(0, prefixLength);
  const suffix = subscriber.slice(prefixLength);

  return suffix
    ? `(${areaCode}) ${prefix}-${suffix}`
    : `(${areaCode}) ${prefix}`;
}
