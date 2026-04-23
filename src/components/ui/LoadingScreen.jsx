export default function LoadingScreen({ label = 'Loading your workspace...' }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="panel max-w-md p-8 text-center">
        <div className="mx-auto h-14 w-14 animate-pulse rounded-3xl bg-brand-500/15" />
        <h2 className="mt-5 text-xl font-semibold text-ink-900 dark:text-white">Mobile Shop Management System</h2>
        <p className="mt-2 text-sm text-[var(--text-soft)]">{label}</p>
      </div>
    </div>
  );
}
