import { readdirSync, readFileSync, writeFileSync } from "node:fs";

// Nested JSON -> dotted-column CSV, Node 22, standard library only.
//
// Grading contract: the single test file sits in /input as <id>.in and
// the answer belongs in /output/<id>.out. Standard input is closed and
// standard output is ignored by the grader, so this program never
// touches either. MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR override the
// two directories for local runs that mirror the grader layout.
//
// Shape of the work: JSON.parse once, one recursive walk per row into
// a prototype-free dictionary keyed by dotted column name (so keys
// like __proto__ or constructor are ordinary columns), the column
// names sorted with the default string sort (UTF-16 code units), then
// each row emitted in that column order. Nested plain objects flatten
// with "." joins; arrays stay compact JSON text; null and missing
// fields are empty cells; a field is quoted exactly when it holds a
// comma, a double quote, LF or CR, with inner quotes doubled. Every
// line, header included, ends with one LF.

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inputDir).find((n) => n.endsWith(".in"));
const rows = JSON.parse(readFileSync(inputDir + "/" + inputName, "utf8"));

const NEEDS_QUOTING = /[",\r\n]/;

function csvField(text) {
  if (!NEEDS_QUOTING.test(text)) return text;
  return text.indexOf('"') === -1
    ? '"' + text + '"'
    : '"' + text.replaceAll('"', '""') + '"';
}

function cellOf(value) {
  if (value === null) return "";
  const kind = typeof value;
  if (kind === "string") return csvField(value);
  if (kind === "object") return csvField(JSON.stringify(value));
  return String(value);
}

const knownColumns = Object.create(null);
const flatRows = new Array(rows.length);

function flatten(obj, prefix, sink) {
  for (const key in obj) {
    const value = obj[key];
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      flatten(value, prefix + key + ".", sink);
    } else {
      const column = prefix + key;
      knownColumns[column] = 1;
      sink[column] = cellOf(value);
    }
  }
}

for (let i = 0; i < rows.length; i++) {
  const sink = Object.create(null);
  flatten(rows[i], "", sink);
  flatRows[i] = sink;
}

const columns = Object.keys(knownColumns).sort();

let out = columns.map(csvField).join(",") + "\n";
if (columns.length > 64) {
  // Wide table: most cells are empty, so place each row's present
  // cells by column index into a pre-filled array and join it,
  // instead of looking up every column name in every row.
  const columnIndex = Object.create(null);
  for (let i = 0; i < columns.length; i++) columnIndex[columns[i]] = i;
  for (let i = 0; i < flatRows.length; i++) {
    const sink = flatRows[i];
    const cells = new Array(columns.length).fill("");
    for (const column in sink) cells[columnIndex[column]] = sink[column];
    out += cells.join(",") + "\n";
  }
} else {
  for (let i = 0; i < flatRows.length; i++) {
    const sink = flatRows[i];
    let line = "";
    for (let j = 0; j < columns.length; j++) {
      if (j) line += ",";
      const cell = sink[columns[j]];
      if (cell !== undefined) line += cell;
    }
    out += line + "\n";
  }
}

writeFileSync(outputDir + "/" + inputName.slice(0, -3) + ".out", out);
