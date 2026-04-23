import { cn } from '@/lib/utils';
import EmptyState from '@/components/ui/EmptyState';

export default function Table({
  columns,
  rows,
  rowKey = 'id',
  emptyTitle,
  emptyDescription,
  className,
}) {
  if (!rows.length) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="min-w-full divide-y divide-ink-200/60 dark:divide-ink-800">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className="px-3 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-soft)] first:pl-0 last:pr-0"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-200/60 dark:divide-ink-800">
          {rows.map((row) => (
            <tr key={row[rowKey]} className="transition hover:bg-ink-50/60 dark:hover:bg-ink-900/30">
              {columns.map((column) => (
                <td
                  key={column.key}
                  className="px-3 py-4 align-middle text-sm text-ink-700 first:pl-0 last:pr-0 dark:text-ink-200"
                >
                  {column.render ? column.render(row) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
