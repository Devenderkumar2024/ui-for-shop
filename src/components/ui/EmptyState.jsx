import { Inbox } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function EmptyState({
  title = 'No data found',
  description = 'Try changing your filters or add a new record to get started.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink-300/80 px-6 py-12 text-center dark:border-ink-700">
      <div className="rounded-3xl bg-brand-500/10 p-4 text-brand-600 dark:text-brand-300">
        <Inbox className="h-8 w-8" />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink-900 dark:text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-[var(--text-soft)]">{description}</p>
      {actionLabel ? (
        <Button variant="secondary" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
