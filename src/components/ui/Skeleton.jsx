import { cn } from '@/lib/utils';

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-2xl bg-ink-200/70 dark:bg-ink-800/80', className)} />;
}

export function StatCardSkeleton() {
  return (
    <div className="panel p-5">
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-4 h-8 w-28" />
      <Skeleton className="mt-4 h-4 w-20" />
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="panel overflow-hidden p-5">
      <Skeleton className="mb-5 h-6 w-40" />
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-14 w-full" />
        ))}
      </div>
    </div>
  );
}
