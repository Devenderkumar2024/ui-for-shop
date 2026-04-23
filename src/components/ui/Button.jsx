import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const variants = {
  primary:
    'bg-ink-900 text-white hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100',
  secondary:
    'bg-brand-500 text-white hover:bg-brand-600 dark:bg-brand-500 dark:hover:bg-brand-400',
  outline:
    'border border-ink-200 bg-white/80 text-ink-800 hover:bg-ink-50 dark:border-ink-700 dark:bg-ink-900/60 dark:text-ink-100 dark:hover:bg-ink-800',
  ghost:
    'bg-transparent text-ink-700 hover:bg-ink-100 dark:text-ink-100 dark:hover:bg-ink-800/80',
  danger:
    'bg-red-500 text-white hover:bg-red-600 dark:bg-red-500 dark:hover:bg-red-400',
};

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  className,
  loading = false,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        size === 'sm' ? 'h-10 px-3.5 text-sm' : 'h-11 px-4 text-sm',
        variants[variant],
        className,
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
