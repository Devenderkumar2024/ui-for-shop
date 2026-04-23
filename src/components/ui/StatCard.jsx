import { ArrowUpRight } from 'lucide-react';
import Card from '@/components/ui/Card';
import { cn, formatCompactCurrency, formatNumber } from '@/lib/utils';

const toneClasses = {
  brand: 'from-brand-500/20 to-brand-500/5 text-brand-700 dark:text-brand-200',
  accent: 'from-accent-500/20 to-accent-500/5 text-accent-700 dark:text-accent-200',
  warning: 'from-amber-500/20 to-amber-500/5 text-amber-700 dark:text-amber-200',
  danger: 'from-red-500/20 to-red-500/5 text-red-700 dark:text-red-200',
  info: 'from-sky-500/20 to-sky-500/5 text-sky-700 dark:text-sky-200',
};

export default function StatCard({ title, value, change, tone = 'brand' }) {
  const displayValue = Number(value) >= 1000 ? formatCompactCurrency(value) : formatNumber(value);

  return (
    <Card className="relative overflow-hidden">
      <div className={cn('absolute inset-0 bg-gradient-to-br opacity-80', toneClasses[tone])} />
      <div className="relative">
        <div className="flex items-start justify-between gap-4">
          <p className="text-sm font-medium text-[var(--text-soft)]">{title}</p>
          <div className="rounded-2xl bg-white/70 p-2 text-ink-900 dark:bg-ink-900/60 dark:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </div>
        </div>
        <p className="mt-5 text-3xl font-semibold text-ink-900 dark:text-white">{displayValue}</p>
        <p className="mt-3 text-sm text-[var(--text-soft)]">{change}</p>
      </div>
    </Card>
  );
}
