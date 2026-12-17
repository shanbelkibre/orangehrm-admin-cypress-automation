// Node-side Excel reader (SheetJS). Used by the Cypress tasks in cypress.config.js and by scripts/verify-data.js.
// It runs in Node, NOT in the browser, which is why Cypress reaches it through cy.task().
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'test-data');
const TOKEN = /\{\{([A-Za-z0-9_]+)\}\}/g;

function pad(n) { return String(n).padStart(2, '0'); }
function stamp(d = new Date()) {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function openWorkbook(file) {
  if (typeof file !== 'string' || file !== path.basename(file) || !file.endsWith('.xlsx')) {
    throw new Error(`readExcel: "file" must be a workbook name such as "users.xlsx" (got ${JSON.stringify(file)}).`);
  }
  const full = path.join(DATA_DIR, file);
  if (!fs.existsSync(full)) {
    throw new Error(`readExcel: workbook not found: ${full}. Available: ${fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.xlsx')).join(', ')}`);
  }
  return XLSX.readFile(full);
}

function listSheets(file) {
  return openWorkbook(file).SheetNames;
}

// Replaces <timestamp> and {{NAME}} placeholders in every text cell of one row.
// <timestamp> = yyyyMMddHHmmss + two-digit Excel row number, so each row gets its own unique, repeatable value.
function resolveRow(row, rowNumber, env, strict, unresolved) {
  const unique = stamp() + pad(rowNumber);
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    if (typeof value !== 'string') { out[key] = value; continue; }
    out[key] = value
      .replace(/<timestamp>/gi, unique)
      .replace(TOKEN, (match, name) => {
        const found = env && env[name] !== undefined ? env[name] : process.env[name];
        if (found === undefined || found === '' || found === 'REPLACE_ME') {
          unresolved.add(name);
          return match; // left as-is; readSheet throws afterwards when strict
        }
        return String(found);
      });
  }
  return out;
}

/**
 * readSheet({ file, sheet, requiredColumns?, strict? }, env)
 *  - file:            workbook name inside /test-data (for example "users.xlsx")
 *  - sheet:           worksheet name (for example "ValidUsers")
 *  - requiredColumns: optional list of header names that must exist
 *  - strict:          default true. When true, an unresolved {{PLACEHOLDER}} throws a clear error.
 * Returns an array of plain objects (one per data row) with _row (Excel row number) and _sheet added.
 */
function readSheet(args, env = {}) {
  const { file, sheet, requiredColumns = [], strict = true } = args || {};
  const wb = openWorkbook(file);
  if (!wb.SheetNames.includes(sheet)) {
    throw new Error(`readExcel: worksheet "${sheet}" not found in ${file}. Available worksheets: ${wb.SheetNames.join(', ')}`);
  }
  const ws = wb.Sheets[sheet];
  const raw = XLSX.utils.sheet_to_json(ws, { defval: '', raw: true, blankrows: false });
  if (raw.length === 0) throw new Error(`readExcel: ${file} / ${sheet} contains no data rows.`);

  const headers = Object.keys(raw[0]).map((h) => h.trim());
  const missing = requiredColumns.filter((c) => !headers.includes(c));
  if (missing.length) {
    throw new Error(`readExcel: ${file} / ${sheet} is missing column(s): ${missing.join(', ')}. Found: ${headers.join(', ')}`);
  }

  const unresolved = new Set();
  const rows = raw.map((r, i) => {
    const clean = {};
    for (const [k, v] of Object.entries(r)) clean[k.trim()] = v; // header names are trimmed; cell values are NOT trimmed
    const rowNumber = i + 2; // header is Excel row 1
    const resolved = resolveRow(clean, rowNumber, env, strict, unresolved);
    return { ...resolved, _row: rowNumber, _sheet: `${file}:${sheet}` };
  });

  if (strict && unresolved.size) {
    throw new Error(
      `readExcel: unresolved placeholder(s) in ${file} / ${sheet}: ${[...unresolved].map((n) => `{{${n}}}`).join(', ')}. ` +
      'Set them in cypress.env.json (see cypress.env.example.json) or as environment variables.'
    );
  }
  return rows;
}

module.exports = { readSheet, listSheets, resolveRow, stamp, DATA_DIR };
