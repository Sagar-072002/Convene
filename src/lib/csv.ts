const FORMULA_PREFIXES = ["=", "+", "-", "@", "\t", "\r"];

/**
 * Makes one value safe for a CSV cell. Values starting with a formula character get a leading
 * apostrophe so spreadsheet apps show them as text instead of running them as formulas
 * (a registrant could otherwise type "=HYPERLINK(...)" into the form).
 */
export function toCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text = Array.isArray(value) ? value.join("; ") : String(value);
  if (FORMULA_PREFIXES.some((prefix) => text.startsWith(prefix))) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: unknown[][]): string {
  return rows.map((row) => row.map(toCsvCell).join(",")).join("\r\n");
}
