export interface ClientAddressParts {
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
}

export function formatClientAddress({
  street,
  number,
  neighborhood,
  complement,
}: ClientAddressParts): string {
  const formattedNumber = number.trim() || "S/N";
  const formattedNeighborhood = neighborhood.trim();
  const formattedComplement = complement.trim();

  return `${street.trim()}, ${formattedNumber}${
    formattedNeighborhood ? ` - ${formattedNeighborhood}` : ""
  }${formattedComplement ? `. ${formattedComplement}` : ""}`;
}

export function parseClientAddress(address: string): ClientAddressParts {
  const match = address.match(
    /^(.*),\s*(\d+|S\/N)\s+-\s+([^.]+?)(?:\.\s+(.*))?$/i,
  );

  if (!match) {
    return {
      street: address,
      number: "",
      neighborhood: "",
      complement: "",
    };
  }

  return {
    street: match[1].trim(),
    number: match[2].toUpperCase() === "S/N" ? "" : match[2],
    neighborhood: match[3].trim(),
    complement: match[4]?.trim() ?? "",
  };
}

export function getClientAddresses({
  address,
  additionalAddresses = [],
}: {
  address: string;
  additionalAddresses?: string[];
}): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const candidate of [address, ...additionalAddresses]) {
    const trimmed = candidate.trim();
    if (!trimmed) {
      continue;
    }

    const key = trimmed.toLocaleLowerCase("pt-BR");
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }

  return result;
}
