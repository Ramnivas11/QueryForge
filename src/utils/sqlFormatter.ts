// Professional SQL query formatter with placeholder protection for string literals, quoted identifiers, and comments
export function formatSql(sql: string): string {
  if (!sql) return '';

  const placeholders: Array<{ text: string; isLineComment: boolean }> = [];

  // Mask comments (-- and /* */), string literals ('...'), and quoted identifiers ("...", `...`, [...])
  const tokenMaskRegex =
    /(--[^\r\n]*|\/\*[\s\S]*?\*\/|'[^']*(?:''[^']*)*'|"[^"]*(?:""[^"]*)*"|`[^`]*(?:``[^`]*)*`|\[[^\]]*\])/g;

  let code = sql.replace(tokenMaskRegex, (match) => {
    const idx = placeholders.length;
    const isLineComment = match.startsWith('--');
    placeholders.push({ text: match, isLineComment });
    // Ensure line comments force a newline boundary before and after so they stay intact on their own line
    return isLineComment ? `\n__QF_TOKEN_${idx}__\n` : `__QF_TOKEN_${idx}__`;
  });

  const keywords = [
    'WITH RECURSIVE',
    'LEFT OUTER JOIN',
    'RIGHT OUTER JOIN',
    'FULL OUTER JOIN',
    'IS NOT NULL',
    'PARTITION BY',
    'NULLS FIRST',
    'NULLS LAST',
    'INNER JOIN',
    'CROSS JOIN',
    'LEFT JOIN',
    'RIGHT JOIN',
    'FULL JOIN',
    'GROUP BY',
    'ORDER BY',
    'UNION ALL',
    'DISTINCT',
    'IS NULL',
    'BETWEEN',
    'INTERSECT',
    'SELECT',
    'HAVING',
    'OFFSET',
    'EXCEPT',
    'WHERE',
    'LIMIT',
    'UNION',
    'FROM',
    'JOIN',
    'WITH',
    'CASE',
    'WHEN',
    'THEN',
    'ELSE',
    'OVER',
    'LIKE',
    'DESC',
    'END',
    'AND',
    'NOT',
    'ASC',
    'ON',
    'OR',
    'IN',
    'AS',
  ];

  const majorClauses = [
    'WITH RECURSIVE',
    'WITH',
    'SELECT',
    'FROM',
    'WHERE',
    'GROUP BY',
    'HAVING',
    'ORDER BY',
    'LIMIT',
    'OFFSET',
    'LEFT OUTER JOIN',
    'RIGHT OUTER JOIN',
    'FULL OUTER JOIN',
    'INNER JOIN',
    'LEFT JOIN',
    'RIGHT JOIN',
    'CROSS JOIN',
    'JOIN',
    'UNION ALL',
    'UNION',
    'EXCEPT',
    'INTERSECT',
  ];

  // Uppercase all SQL keywords outside protected placeholders
  for (const kw of keywords) {
    const pattern = kw.replace(/\s+/g, '\\s+');
    const regex = new RegExp(`\\b${pattern}\\b`, 'gi');
    code = code.replace(regex, kw.toUpperCase());
  }

  // Break major clauses onto new lines when preceded by other SQL tokens
  for (const clause of majorClauses) {
    const regex = new RegExp(`(^|\\s+)${clause}(?=\\s|$)`, 'g');
    code = code.replace(regex, (fullMatch, leadingWs: string, offset: number) => {
      if (offset === 0) return clause;
      return `\n${clause}`;
    });
  }

  // Indent subordinate clauses and normalize lines
  const formattedLines = code
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0)
    .map((line, index, allLines) => {
      if (
        index > 0 &&
        allLines.length > 1 &&
        (line.startsWith('JOIN ') ||
          line.startsWith('INNER JOIN ') ||
          line.startsWith('LEFT JOIN ') ||
          line.startsWith('RIGHT JOIN ') ||
          line.startsWith('CROSS JOIN ') ||
          line.startsWith('LEFT OUTER JOIN ') ||
          line.startsWith('RIGHT OUTER JOIN ') ||
          line.startsWith('FULL OUTER JOIN ') ||
          line.startsWith('AND ') ||
          line.startsWith('OR '))
      ) {
        return '  ' + line;
      }
      return line;
    });

  const joined = formattedLines.join('\n');

  // Restore placeholders verbatim
  return joined.replace(/__QF_TOKEN_(\d+)__/g, (_, idxStr: string) => {
    const idx = Number(idxStr);
    return placeholders[idx]?.text ?? '';
  });
}
