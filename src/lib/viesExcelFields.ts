// Lettura dei campi dell'Excel VIES: confronto delle intestazioni (anche in piu' lingue, una per riga) e indirizzi
// colonna per colonna. Funzioni pure, usate dalla pagina VIES (src/pages/Vies.tsx) e provate in
// tests/server/vies-excel-address.test.ts.

export const normalizeText = (value: unknown) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

// Column header as the parser compares it: "P.IVA *" or "ZIP (1-20):" read as "p.iva" and "zip".
export const normalizeHeader = (value: unknown) =>
  normalizeText(value)
    .replace(/\([^)]*\)/g, " ")
    .replace(/[*:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// The template's headers carry the column name in Italian, English and Chinese, one
// per line ("Ragione Sociale\nCompany name\n公司名称"): every line names the column.
export const headerNames = (value: unknown) => {
  const names = String(value ?? "")
    .split(/\r?\n/)
    .map(normalizeHeader)
    .filter(Boolean);
  return names.length ? names : [normalizeHeader(value)];
};

// An exact header match wins over a partial one, so "cod" or "indirizzo" never
// resolve to a longer header such as "codice fiscale cn" by accident.
export const getCellByAliases = (row: Record<string, string>, aliases: string[], { exactOnly = false } = {}) => {
  const entries = Object.entries(row).map(([header, value]) => [headerNames(header), value] as const);
  for (const alias of aliases) {
    const exact = entries.find(([names]) => names.includes(alias));
    if (exact) return exact[1];
  }
  if (exactOnly) return "";
  for (const alias of aliases) {
    const partial = entries.find(([names]) => names.some((name) => name.includes(alias)));
    if (partial) return partial[1];
  }
  return "";
};

// Address of the company, column by column as the template asks for it.
export const readCompanyAddress = (raw: Record<string, string>) => {
  const cell = (aliases: string[]) => getCellByAliases(raw, aliases, { exactOnly: true }).trim();
  return {
    // «indirizzo/via-piazza etc etc» e' l'intestazione del modello del portale (public/vies/VIES_modello.xlsx).
    via: cell(["indirizzo", "via", "indirizzo via piazza", "indirizzo/via-piazza etc etc", "indirizzo/via-piazza"]),
    civico: cell(["numero civico", "civico", "n. civico"]),
    cap: cell(["cap"]),
    citta: cell(["citta"]),
    provincia: cell(["provincia"]),
    nazione: cell(["nazione", "paese"]),
  };
};

/** One line for the places that need a single address: "Via Roma 12, 00100 Milano (MI), Italia". */
export const composeCompanyAddress = ({ via, civico, cap, citta, provincia, nazione }: ReturnType<typeof readCompanyAddress>) => {
  if (!civico && !cap && !citta && !provincia && !nazione) return "";
  const line = [via, civico].filter(Boolean).join(" ");
  const place = [cap, citta].filter(Boolean).join(" ") + (provincia ? ` (${provincia})` : "");
  return [line, place.trim(), nazione].filter(Boolean).join(", ");
};
