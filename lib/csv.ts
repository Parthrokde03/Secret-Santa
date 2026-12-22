export type EmployeeLink = { name: string; link: string };

// Spreadsheets run cells that start with these (including full-width forms) as formulas.
const FORMULA_START = /^[\s]*[=+\-@\t\r\n＝＋－＠]/;

export function csvCell(value: string): string {
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function toCsv(rows: readonly EmployeeLink[]): string {
  const lines = [["Name", "Private link"], ...rows.map((row) => [row.name, row.link])];
  // The byte order mark makes Excel read accented and non-Latin names correctly.
  return "\uFEFF" + lines.map((cells) => cells.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
