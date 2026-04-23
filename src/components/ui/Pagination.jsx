import Button from '@/components/ui/Button';

export default function Pagination({ page, totalPages, onPageChange }) {
  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-ink-200/70 pt-4 text-sm text-[var(--text-soft)] dark:border-ink-800 sm:flex-row">
      <p>
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
