import { useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import SearchInput from '@/components/ui/SearchInput';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { filterCollection, formatCurrency, formatDate, isoDateString } from '@/lib/utils';

const emptyExpense = {
  title: '',
  amount: '',
  notes: '',
  date: '2026-04-21',
};

export default function ExpensesPage() {
  const { pushToast } = useToast();
  const { expenses, createItem } = useAppData();
  const [form, setForm] = useState(emptyExpense);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState({});

  const filteredExpenses = useMemo(
    () => filterCollection(expenses, query, ['title', 'notes', 'category']),
    [expenses, query],
  );

  const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Title is required.';
    if (!form.amount) nextErrors.amount = 'Amount is required.';
    if (!form.date) nextErrors.date = 'Date is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      amount: Number(form.amount),
      notes: form.notes.trim() || 'Manual entry',
      date: form.date || isoDateString(),
      category: 'General',
    };

    try {
      await createItem('expenses', payload);
      setForm(emptyExpense);
      pushToast({
        title: 'Expense saved',
        description: `${payload.title} has been added to the ledger.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the expense.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Track daily spending across utilities, supplies, staffing, and operational costs."
      />

      <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <div className="mb-5">
            <h2 className="section-title">Record Expense</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Keep shop overhead and operating cost data current</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Title" error={errors.title}>
              <input
                className="input-base"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
              />
            </FormField>
            <FormField label="Amount" error={errors.amount}>
              <input
                type="number"
                className="input-base"
                value={form.amount}
                onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
              />
            </FormField>
            <FormField label="Notes">
              <textarea
                className="min-h-[120px] w-full rounded-2xl border border-ink-200/70 bg-white/80 px-4 py-3 text-sm dark:border-ink-700 dark:bg-ink-900/70"
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
              />
            </FormField>
            <FormField label="Date" error={errors.date}>
              <input
                type="date"
                className="input-base"
                value={form.date}
                onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
              />
            </FormField>

            <div className="rounded-3xl bg-gradient-to-r from-accent-500/15 to-brand-500/15 p-4">
              <p className="text-sm text-[var(--text-soft)]">Total logged expenses</p>
              <p className="mt-2 text-3xl font-semibold text-ink-900 dark:text-white">
                {formatCurrency(totalExpenses)}
              </p>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              Save Expense
            </Button>
          </form>
        </Card>

        <Card className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="section-title">Expense Ledger</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Searchable table with totals and notes</p>
            </div>
            <div className="max-w-md">
              <SearchInput value={query} onChange={setQuery} placeholder="Search title or note" />
            </div>
          </div>

          <Table
            columns={[
              { key: 'title', label: 'Title' },
              { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
              { key: 'notes', label: 'Notes' },
              { key: 'category', label: 'Category' },
              { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
            ]}
            rows={filteredExpenses}
            emptyTitle="No expenses found"
            emptyDescription="Add an expense to start building the ledger."
          />
        </Card>
      </div>
    </div>
  );
}
