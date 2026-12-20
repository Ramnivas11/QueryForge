import { ColumnDef, DatabaseId, SqlPrimitive, TableDef } from '../types/sql';

export interface PlaygroundSharePayload {
  db: DatabaseId;
  sql: string;
}

const VALID_DB_IDS: ReadonlySet<string> = new Set<DatabaseId>([
  'company_hr',
  'ecommerce',
  'university',
  'fintech_banking',
  'cinema_streaming',
  'library_system',
  'saas_analytics',
  'logistics_supply',
]);

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function base64UrlToBytes(base64url: string): Uint8Array<ArrayBuffer> {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (base64.length % 4)) % 4;
  const padded = base64 + '='.repeat(padLen);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Compresses playground state { db, sql } using CompressionStream('deflate-raw' or 'gzip')
 * and encodes as base64url for URL-hash sharing (#pg=...).
 */
export async function encodePlaygroundHash(
  payload: PlaygroundSharePayload
): Promise<string> {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(payload));

  if (typeof CompressionStream !== 'undefined') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      void writer.write(jsonBytes);
      void writer.close();
      const compressedBuf = await new Response(cs.readable).arrayBuffer();
      return `#pg=z.${bytesToBase64Url(new Uint8Array(compressedBuf))}`;
    } catch {
      // Fallback to uncompressed base64url if deflate-raw is unsupported
    }
  }

  return `#pg=u.${bytesToBase64Url(jsonBytes)}`;
}

/**
 * Decompresses and validates a #pg=... URL hash into a PlaygroundSharePayload.
 */
export async function decodePlaygroundHash(
  hash: string
): Promise<PlaygroundSharePayload | null> {
  const cleaned = hash.startsWith('#') ? hash.slice(1) : hash;
  if (!cleaned.startsWith('pg=')) return null;

  const rawToken = cleaned.slice(3);
  if (!rawToken) return null;

  try {
    let jsonText = '';

    if (rawToken.startsWith('z.')) {
      const encoded = rawToken.slice(2);
      const compressedBytes = base64UrlToBytes(encoded);
      if (typeof DecompressionStream === 'undefined') return null;
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      void writer.write(compressedBytes);
      void writer.close();
      const decompressedBuf = await new Response(ds.readable).arrayBuffer();
      jsonText = new TextDecoder().decode(decompressedBuf);
    } else if (rawToken.startsWith('u.')) {
      const encoded = rawToken.slice(2);
      const bytes = base64UrlToBytes(encoded);
      jsonText = new TextDecoder().decode(bytes);
    } else {
      // Try deflate-raw directly if no prefix
      const compressedBytes = base64UrlToBytes(rawToken);
      if (typeof DecompressionStream !== 'undefined') {
        const ds = new DecompressionStream('deflate-raw');
        const writer = ds.writable.getWriter();
        void writer.write(compressedBytes);
        void writer.close();
        const decompressedBuf = await new Response(ds.readable).arrayBuffer();
        jsonText = new TextDecoder().decode(decompressedBuf);
      }
    }

    const parsed: unknown = JSON.parse(jsonText);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'db' in parsed &&
      'sql' in parsed
    ) {
      const obj = parsed as { db: unknown; sql: unknown };
      if (
        typeof obj.db === 'string' &&
        VALID_DB_IDS.has(obj.db) &&
        typeof obj.sql === 'string'
      ) {
        return {
          db: obj.db as DatabaseId,
          sql: obj.sql,
        };
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Sanitizes a filename or user string into a valid SQLite identifier for a scratch table.
 */
export function sanitizeTableName(rawName: string): string {
  const withoutExt = rawName.replace(/\.[^/.]+$/, '');
  const cleaned = withoutExt
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!cleaned) return 'scratch_table';
  if (/^\d/.test(cleaned)) return `t_${cleaned}`;
  return cleaned;
}

export function sanitizeColumnName(rawCol: string, index: number): string {
  const cleaned = rawCol
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!cleaned) return `col_${index + 1}`;
  if (/^\d/.test(cleaned)) return `c_${cleaned}`;
  return cleaned;
}

/**
 * Built-in RFC-4180 compliant CSV parser supporting quoted fields, escaped quotes (""),
 * commas inside quotes, and CRLF / LF line breaks.
 */
export function parseCsvText(csvText: string): {
  headers: string[];
  rows: string[][];
} {
  const text = csvText.replace(/^\uFEFF/, '').trim();
  if (!text) return { headers: [], rows: [] };

  const allRows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        currentRow.push(currentField.trim());
        currentField = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && text[i + 1] === '\n') {
          i++;
        }
        currentRow.push(currentField.trim());
        if (currentRow.some((cell) => cell.length > 0)) {
          allRows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
      } else {
        currentField += ch;
      }
    }
  }

  currentRow.push(currentField.trim());
  if (currentRow.some((cell) => cell.length > 0)) {
    allRows.push(currentRow);
  }

  if (allRows.length === 0) return { headers: [], rows: [] };

  const rawHeaders = allRows[0];
  const usedNames = new Set<string>();
  const headers = rawHeaders.map((h, idx) => {
    let base = sanitizeColumnName(h, idx);
    let candidate = base;
    let suffix = 2;
    while (usedNames.has(candidate)) {
      candidate = `${base}_${suffix++}`;
    }
    usedNames.add(candidate);
    return candidate;
  });

  const dataRows = allRows.slice(1).map((r) => {
    const normalized: string[] = [];
    for (let i = 0; i < headers.length; i++) {
      normalized.push(r[i] ?? '');
    }
    return normalized;
  });

  return { headers, rows: dataRows };
}

export type InferredSqlType = 'INTEGER' | 'REAL' | 'TEXT';

/**
 * Infers SQLite column types (INTEGER, REAL, TEXT) from parsed CSV rows.
 */
export function inferCsvColumnTypes(
  headers: string[],
  rows: string[][]
): InferredSqlType[] {
  return headers.map((_, colIdx) => {
    let hasNonEmpty = false;
    let allIntegers = true;
    let allNumbers = true;

    for (const row of rows) {
      const raw = (row[colIdx] ?? '').trim();
      if (raw === '' || raw.toUpperCase() === 'NULL') continue;

      hasNonEmpty = true;
      if (!/^-?\d+$/.test(raw)) {
        allIntegers = false;
      }
      if (!/^-?\d+(?:\.\d+)?$/.test(raw)) {
        allNumbers = false;
        break;
      }
    }

    if (!hasNonEmpty) return 'TEXT';
    if (allIntegers) return 'INTEGER';
    if (allNumbers) return 'REAL';
    return 'TEXT';
  });
}

/**
 * Builds CREATE TABLE + INSERT SQL statements and a TableDef preview for a CSV scratch table.
 */
export function buildCsvScratchTable(
  tableName: string,
  headers: string[],
  rows: string[][]
): {
  sanitizedTable: string;
  sql: string;
  tableDef: TableDef;
} {
  const sanitizedTable = sanitizeTableName(tableName);
  const colTypes = inferCsvColumnTypes(headers, rows);

  const colDefsSql = headers
    .map((col, idx) => `"${col}" ${colTypes[idx]}`)
    .join(', ');

  const statements: string[] = [
    `DROP TABLE IF EXISTS "${sanitizedTable}";`,
    `CREATE TABLE "${sanitizedTable}" (${colDefsSql});`,
  ];

  const sampleDataPreview: Record<string, SqlPrimitive>[] = [];

  rows.forEach((row, rIdx) => {
    const formattedValues = headers.map((col, cIdx) => {
      const raw = (row[cIdx] ?? '').trim();
      const colType = colTypes[cIdx];

      if (raw === '' || raw.toUpperCase() === 'NULL') {
        if (rIdx < 5) {
          if (!sampleDataPreview[rIdx]) sampleDataPreview[rIdx] = {};
          sampleDataPreview[rIdx][col] = null;
        }
        return 'NULL';
      }

      if (colType === 'INTEGER' || colType === 'REAL') {
        const num = Number(raw);
        if (Number.isFinite(num)) {
          if (rIdx < 5) {
            if (!sampleDataPreview[rIdx]) sampleDataPreview[rIdx] = {};
            sampleDataPreview[rIdx][col] = num;
          }
          return String(num);
        }
      }

      if (rIdx < 5) {
        if (!sampleDataPreview[rIdx]) sampleDataPreview[rIdx] = {};
        sampleDataPreview[rIdx][col] = raw;
      }
      return `'${raw.replace(/'/g, "''")}'`;
    });

    statements.push(
      `INSERT INTO "${sanitizedTable}" VALUES (${formattedValues.join(', ')});`
    );
  });

  const columns: ColumnDef[] = headers.map((name, idx) => ({
    name,
    type: colTypes[idx],
    description: `Imported CSV column (${colTypes[idx]})`,
  }));

  return {
    sanitizedTable,
    sql: statements.join('\n'),
    tableDef: {
      name: sanitizedTable,
      description: `Imported CSV scratch table (${rows.length} rows)`,
      columns,
      sampleDataPreview,
    },
  };
}
