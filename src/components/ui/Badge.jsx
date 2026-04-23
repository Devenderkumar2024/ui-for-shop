import { cn, getStatusTone } from '@/lib/utils';

const toneClasses = {
  success: 'bg-brand-500/10 text-brand-700 dark:bg-brand-500/15 dark:text-brand-200',
  warning: 'bg-accent-500/10 text-accent-700 dark:bg-accent-500/15 dark:text-accent-200',
  info: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200',
  danger: 'bg-red-500/10 text-red-700 dark:bg-red-500/15 dark:text-red-200',
};

export default function Badge({ children, tone }) {
  const resolvedTone = tone || getStatusTone(children);

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold',
        toneClasses[resolvedTone],
      )}
    >
      {children}
    </span>
  );
}
