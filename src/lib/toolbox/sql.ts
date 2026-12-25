import { bigquery, formatDialect, mysql, postgresql, sql, sqlite, transactsql, type DialectOptions } from 'sql-formatter';
import { ToolboxError } from './errors.ts';
import { LIMITS } from './limits.ts';

/**
 * SQL formatter (D22 batch 9), on sql-formatter (MIT). Only six dialects are bundled, so the page stays small. It
 * only lays the text out: it never runs the query, and words inside strings and comments are left as written.
 */

export const SQL_DIALECTS = [
  { id: 'sql', label: 'Standard SQL', dialect: sql },
  { id: 'postgresql', label: 'PostgreSQL', dialect: postgresql },
  { id: 'mysql', label: 'MySQL and MariaDB', dialect: mysql },
  { id: 'sqlite', label: 'SQLite', dialect: sqlite },
  { id: 'transactsql', label: 'SQL Server (T-SQL)', dialect: transactsql },
  { id: 'bigquery', label: 'BigQuery', dialect: bigquery },
] as const satisfies readonly { id: string; label: string; dialect: DialectOptions }[];
export type SqlDialect = (typeof SQL_DIALECTS)[number]['id'];

export interface SqlOptions {
  dialect: SqlDialect;
  indent: 2 | 4 | 'tab';
  keywordCase: 'upper' | 'lower' | 'preserve';
}

/** Lays out one or more SQL statements. A statement the dialect cannot read gets a plain message with its place. */
export function formatSql(text: string, o: SqlOptions): string {
  if (!text.trim()) throw new ToolboxError('empty', 'Paste some SQL first.');
  if (text.length > LIMITS.dev.maxChars) throw new ToolboxError('too-large', `That is more than ${LIMITS.dev.maxChars.toLocaleString('en')} characters.`);
  const d = SQL_DIALECTS.find((x) => x.id === o.dialect) ?? SQL_DIALECTS[0];
  try {
    return (
      formatDialect(text, {
        dialect: d.dialect,
        tabWidth: o.indent === 'tab' ? 4 : o.indent,
        useTabs: o.indent === 'tab',
        keywordCase: o.keywordCase,
        linesBetweenQueries: 1,
      }).trimEnd() + '\n'
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const at = /line (\d+) column (\d+)/i.exec(msg);
    throw new ToolboxError(
      'unreadable',
      at ? `${d.label} could not read this near line ${at[1]}, column ${at[2]}. Check that part, or try another dialect.` : `${d.label} could not read this. Check the SQL, or try another dialect.`,
    );
  }
}
