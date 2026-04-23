import Button from '@/components/ui/Button';

export default function PageHeader({ title, description, actionLabel, onAction, actions }) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-ink-900 dark:text-white sm:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--text-soft)] sm:text-base">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {actions}
        {actionLabel ? (
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
