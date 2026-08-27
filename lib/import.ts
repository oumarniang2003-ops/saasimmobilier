import * as XLSX from "xlsx";
import { PDFParse } from "pdf-parse";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

/**
 * Lit un fichier .xlsx, .xls, .csv ou .pdf et renvoie ses lignes comme un
 * tableau d'objets, avec les en-têtes de colonnes comme clés.
 */
export async function parseSpreadsheetFile(file: File): Promise<Record<string, any>[]> {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (isPdf) return parsePdfFile(file);

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const firstSheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[firstSheetName];
  return XLSX.utils.sheet_to_json(sheet, { defval: "" });
}

/**
 * Extrait un tableau depuis un PDF (pas un scan/image).
 * Deux stratégies, de la plus fiable à la plus permissive :
 *  1. Détection d'un vrai tableau via ses lignes de quadrillage (ex: export
 *     Excel avec bordures) — fiable, colonnes déjà bien délimitées.
 *  2. À défaut, reconstitution à partir des positions x/y réelles de chaque
 *     mot dans la page : les mots d'une même ligne sont regroupés, puis
 *     rattachés à la colonne d'en-tête la plus proche horizontalement.
 *     Marche pour un PDF "texte" avec des colonnes visuellement séparées,
 *     mais pas pour un document scanné (image sans texte réel).
 */
async function parsePdfFile(file: File): Promise<Record<string, any>[]> {
  const buffer = Buffer.from(await file.arrayBuffer());

  const lattice = await tryExtractLatticeTable(buffer);
  if (lattice) return lattice;

  return extractRowsFromTextPositions(buffer);
}

async function tryExtractLatticeTable(buffer: Buffer): Promise<Record<string, any>[] | null> {
  const parser = new PDFParse({ data: buffer });
  try {
    const { mergedTables } = await parser.getTable();
    const table = mergedTables.find((t) => t.length >= 2);
    return table ? tableArrayToRows(table) : null;
  } catch {
    // Le PDF n'a pas de quadrillage exploitable ou n'a pas pu être lu ainsi ;
    // extractRowsFromTextPositions prendra le relais (ou remontera l'erreur
    // définitive si le fichier est réellement illisible).
    return null;
  } finally {
    await parser.destroy();
  }
}

function tableArrayToRows(table: string[][]): Record<string, any>[] {
  const [headerRow, ...dataRows] = table;
  const headers = headerRow.map((h) => h.trim());

  return dataRows
    .filter((r) => r.some((c) => c.trim().length > 0))
    .map((r) => {
      const row: Record<string, any> = {};
      headers.forEach((h, i) => (row[h] = (r[i] ?? "").trim()));
      return row;
    });
}

type TextCell = { text: string; x: number };
type TextLine = { y: number; cells: TextCell[] };

async function extractRowsFromTextPositions(buffer: Buffer): Promise<Record<string, any>[]> {
  let doc;
  try {
    doc = await pdfjsLib.getDocument({ data: new Uint8Array(buffer), verbosity: 0 }).promise;
  } catch {
    throw new Error("Impossible de lire ce PDF (fichier corrompu ou protégé).");
  }

  const lines: TextLine[] = [];
  try {
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const content = await page.getTextContent();

      const items = (content.items as any[])
        .filter((it) => typeof it.str === "string" && it.str.trim().length > 0)
        .map((it) => ({ text: it.str.trim() as string, x: it.transform[4] as number, y: it.transform[5] as number }))
        .sort((a, b) => b.y - a.y || a.x - b.x);

      let current: TextLine | null = null;
      for (const it of items) {
        // Deux mots à moins de 3pt d'écart vertical sont considérés comme
        // appartenant à la même ligne (tolère les petits décalages de rendu).
        if (!current || Math.abs(it.y - current.y) > 3) {
          current = { y: it.y, cells: [] };
          lines.push(current);
        }
        current.cells.push({ text: it.text, x: it.x });
      }
    }
  } finally {
    await doc.destroy();
  }

  const headerLine = lines.find((l) => l.cells.length >= 2);
  if (!headerLine) {
    throw new Error(
      "Aucun tableau détecté dans ce PDF. Ce format ne marche que pour un PDF \"texte\" avec des colonnes bien séparées (pas un document scanné) — préférez un fichier .xlsx ou .csv si possible."
    );
  }

  const headers = headerLine.cells.map((c) => c.text);
  const isHeaderRepeat = (l: TextLine) =>
    l.cells.length === headers.length &&
    l.cells.every((c, i) => c.text.toLowerCase() === headers[i].toLowerCase());

  const rows: Record<string, any>[] = [];
  for (const line of lines) {
    if (line === headerLine || line.cells.length === 0 || isHeaderRepeat(line)) continue;

    const row: Record<string, any> = {};
    headers.forEach((h) => (row[h] = ""));

    for (const cell of line.cells) {
      // Rattache chaque mot à la colonne d'en-tête dont le début est le plus
      // proche horizontalement (tolère les colonnes vides ou mal alignées).
      let bestIndex = 0;
      let bestDistance = Infinity;
      headerLine.cells.forEach((h, i) => {
        const distance = Math.abs(h.x - cell.x);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = i;
        }
      });
      const key = headers[bestIndex];
      row[key] = row[key] ? `${row[key]} ${cell.text}` : cell.text;
    }
    rows.push(row);
  }

  return rows;
}

/**
 * Cherche la valeur d'une colonne parmi plusieurs noms possibles (les gens
 * nomment rarement leurs colonnes exactement pareil : "Nom", "nom", "Name"...)
 */
export function pick(row: Record<string, any>, ...keys: string[]): string {
  for (const key of keys) {
    for (const rowKey of Object.keys(row)) {
      if (rowKey.trim().toLowerCase() === key.toLowerCase()) {
        return String(row[rowKey] ?? "").trim();
      }
    }
  }
  return "";
}
