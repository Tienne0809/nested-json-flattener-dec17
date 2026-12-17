import { readFileSync, writeSync } from "node:fs";

// Flatten a JSON array of nested objects into dotted-column CSV.
// Plain objects recurse with "."-joined keys; arrays stay compact JSON;
// null and missing values are empty. Columns sort lexicographically
// (UTF-16 code-unit order, i.e. the default string sort), rows keep
// input order, and fields follow RFC 4180 quoting.

const rows = JSON.parse(readFileSync(0, "utf8"));
const NEEDS_QUOTES = /[",\r\n]/;

function escapeField(text) {
  return NEEDS_QUOTES.test(text)
    ? '"' + text.replaceAll('"', '""') + '"'
    : text;
}

function cellText(value) {
  if (value === null) return "";
  const kind = typeof value;
  if (kind === "string") return escapeField(value);
  if (kind === "object") return escapeField(JSON.stringify(value));
  return String(value);
}

const columns = new Set();
const flattened = new Array(rows.length);

for (let r = 0; r < rows.length; r++) {
  const out = Object.create(null);
  // Explicit stack of [object, keyPrefix, keys, nextIndex] frames so
  // deep nesting cannot overflow the call stack, while leaves are
  // still visited in exact document (depth-first) order. That order
  // decides collisions: a literal "a.b" key and a nested a.b land in
  // the same column, and the later one in the document wins.
  const root = rows[r];
  const stack = [[root, "", Object.keys(root), 0]];
  while (stack.length > 0) {
    const frame = stack[stack.length - 1];
    const keys = frame[2];
    if (frame[3] >= keys.length) {
      stack.pop();
      continue;
    }
    const key = keys[frame[3]++];
    const value = frame[0][key];
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      stack.push([value, frame[1] + key + ".", Object.keys(value), 0]);
    } else {
      const name = frame[1] + key;
      columns.add(name);
      out[name] = cellText(value);
    }
  }
  flattened[r] = out;
}

const names = [...columns].sort();
const columnIndex = new Map();
for (let i = 0; i < names.length; i++) columnIndex.set(names[i], i);

const lines = new Array(rows.length + 1);
lines[0] = names.map(escapeField).join(",");
for (let r = 0; r < rows.length; r++) {
  const cells = new Array(names.length).fill("");
  const out = flattened[r];
  for (const name in out) cells[columnIndex.get(name)] = out[name];
  lines[r + 1] = cells.join(",");
}

writeSync(1, lines.join("\n") + "\n");
