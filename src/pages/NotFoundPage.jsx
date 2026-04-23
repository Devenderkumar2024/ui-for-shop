import { Link } from 'react-router-dom';
import Button from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="panel max-w-xl p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">404</p>
        <h1 className="mt-3 font-heading text-3xl font-semibold text-ink-900 dark:text-white">
          This page could not be found
        </h1>
        <p className="mt-4 text-[var(--text-soft)]">
          The route may have moved or the page is still waiting to be connected with the backend workflow.
        </p>
        <Link to="/dashboard" className="mt-6 inline-flex">
          <Button variant="secondary">Return to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
