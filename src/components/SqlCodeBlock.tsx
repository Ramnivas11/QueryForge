import React, { useMemo } from 'react';
import { DatabaseSchema } from '../types/sql';
import {
  extractSchemaTableSet,
  getSqlTokenClassName,
  resolveSqlSyntaxTheme,
  tokenizeSql,
} from '../utils/sqlSyntaxTheme';

interface SqlCodeBlockProps {
  code: string;
  isDark?: boolean;
  schema?: DatabaseSchema | null;
  className?: string;
}

export const SqlCodeBlock: React.FC<SqlCodeBlockProps> = React.memo(({
  code,
  isDark = false,
  schema = null,
  className = '',
}) => {
  const sqlTheme = resolveSqlSyntaxTheme(isDark);
  const tableNames = useMemo(() => extractSchemaTableSet(schema), [schema]);
  const tokens = useMemo(
    () => tokenizeSql(code, tableNames),
    [code, tableNames]
  );

  return (
    <pre
      data-sql-theme={sqlTheme}
      className={`border border-ide-hairline bg-ide-editor text-ide-primary font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed select-text ${className}`}
    >
      <code>
        {tokens.map((tok, idx) => {
          const cls = getSqlTokenClassName(tok.type);
          if (!cls) return tok.value;
          return (
            <span key={idx} className={cls}>
              {tok.value}
            </span>
          );
        })}
      </code>
    </pre>
  );
});
