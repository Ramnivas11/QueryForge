/** Infer only simple output-column ORDER BY terms that are safe for result grading. */
export function inferOrderByColumns(
  sql: string,
  outputColumns: string[] | undefined
): string[] | undefined {
  if (!outputColumns?.length) return undefined;

  const masked = sql.split('');
  const depthAt = new Array<number>(sql.length);
  let depth = 0;
  let state: 'code' | 'single' | 'double' | 'backtick' | 'bracket' | 'line' | 'block' = 'code';

  for (let i = 0; i < sql.length; i++) {
    const char = sql[i];
    const next = sql[i + 1];
    depthAt[i] = depth;

    if (state === 'line') {
      masked[i] = ' ';
      if (char === '\n' || char === '\r') state = 'code';
      continue;
    }
    if (state === 'block') {
      masked[i] = ' ';
      if (char === '*' && next === '/') {
        masked[i + 1] = ' ';
        i++;
        state = 'code';
      }
      continue;
    }
    if (state !== 'code') {
      masked[i] = ' ';
      const close = state === 'single' ? "'" : state === 'double' ? '"' : state === 'backtick' ? '`' : ']';
      if (char === close) {
        if (next === close && state !== 'bracket') {
          masked[i + 1] = ' ';
          i++;
        } else state = 'code';
      }
      continue;
    }

    if (char === '-' && next === '-') {
      masked[i] = masked[i + 1] = ' ';
      i++;
      state = 'line';
    } else if (char === '/' && next === '*') {
      masked[i] = masked[i + 1] = ' ';
      i++;
      state = 'block';
    } else if (char === "'") {
      masked[i] = ' ';
      state = 'single';
    } else if (char === '"') {
      masked[i] = ' ';
      state = 'double';
    } else if (char === '`') {
      masked[i] = ' ';
      state = 'backtick';
    } else if (char === '[') {
      masked[i] = ' ';
      state = 'bracket';
    } else if (char === '(') {
      depth++;
    } else if (char === ')') {
      depth = Math.max(0, depth - 1);
    }
  }

  const code = masked.join('');
  const orderMatches = [...code.matchAll(/\border\s+by\b/gi)].filter(
    (match) => depthAt[match.index ?? -1] === 0
  );
  const orderMatch = orderMatches.at(-1);
  if (!orderMatch || orderMatch.index === undefined) return undefined;

  const clauseStart = orderMatch.index + orderMatch[0].length;
  let clauseEnd = sql.length;
  for (let i = clauseStart; i < sql.length; i++) {
    if (depthAt[i] !== 0) continue;
    if (sql[i] === ';') { clauseEnd = i; break; }
    const tail = code.slice(i);
    const boundary = /^(?:limit|offset|fetch|for)\b/i.exec(tail);
    if (boundary) { clauseEnd = i; break; }
  }

  const clause = sql.slice(clauseStart, clauseEnd).trim();
  if (!clause) return undefined;
  const terms = clause.split(',').map((term) => term.trim());
  const inferred: string[] = [];

  for (const term of terms) {
    const match = /^(?:(?:[A-Za-z_][\w$]*)\s*\.\s*)?([A-Za-z_][\w$]*)(?:\s+(?:ASC|DESC))?$/i.exec(term);
    if (!match) return undefined;
    const outputColumn = outputColumns.find(
      (column) => column.toLowerCase() === match[1].toLowerCase()
    );
    if (!outputColumn) return undefined;
    inferred.push(outputColumn);
  }
  return inferred.length > 0 ? inferred : undefined;
}
