// Tabela de dados única: cabeçalho, linhas, estado vazio e rodapé opcionais.
// `columns`: [{ key, label, size?: 's' | 'm' | 'l', className?, render?(row) }].
// Com `stack`, em telas estreitas cada linha vira um cartão.
import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  label: ReactNode;
  size?: 's' | 'm' | 'l';
  className?: string;
  render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty?: ReactNode;
  // `<caption>` da tabela (nome acessível e título visível).
  caption?: ReactNode;
  footer?: ReactNode;
  stack?: boolean;
  className?: string;
}

export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  caption,
  footer,
  stack = false,
  className = '',
}: DataTableProps<T>) {
  const span = columns.length;

  return (
    <div className="data-table-wrap">
      <table
        className={['data-table', stack && 'data-table--stack', className]
          .filter(Boolean)
          .join(' ')}
      >
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th scope="col" key={col.key} className={col.size ? `col-${col.size}` : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && empty && (
            <tr className="data-table-empty">
              <td colSpan={span}>{empty}</td>
            </tr>
          )}
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => (
                <td key={col.key} className={col.className}>
                  {col.render ? col.render(row) : (row as Record<string, ReactNode>)[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr>
              <td colSpan={span}>{footer}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
