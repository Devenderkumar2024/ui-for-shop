import { useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import SearchInput from '@/components/ui/SearchInput';
import EmptyState from '@/components/ui/EmptyState';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { filterCollection, formatCurrency, formatDate, isoDateString } from '@/lib/utils';

const walletOptions = ['Easypaisa', 'JazzCash'];

const emptyTransfer = {
  customer: '',
  mobile: '',
  wallet: walletOptions[0],
  type: 'Send',
  amount: '',
  fee: '',
};

export default function MoneyTransferPage() {
  const { pushToast } = useToast();
  const { moneyTransfers: transfers, createItem } = useAppData();
  const [form, setForm] = useState(emptyTransfer);
  const [query, setQuery] = useState('');
  const [errors, setErrors] = useState({});

  const filteredTransfers = useMemo(
    () => filterCollection(transfers, query, ['customer', 'mobile', 'wallet', 'type', 'status']),
    [transfers, query],
  );

  const validate = () => {
    const nextErrors = {};
    if (!form.customer.trim()) nextErrors.customer = 'Customer name is required.';
    if (!form.mobile.trim()) nextErrors.mobile = 'Mobile number is required.';
    if (!form.amount) nextErrors.amount = 'Transfer amount is required.';
    if (!form.fee) nextErrors.fee = 'Service fee is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      customer: form.customer.trim(),
      mobile: form.mobile.trim(),
      wallet: form.wallet,
      type: form.type,
      amount: Number(form.amount),
      fee: Number(form.fee),
      status: 'Completed',
      date: isoDateString(),
    };

    try {
      await createItem('moneyTransfers', payload);
      setForm(emptyTransfer);
      pushToast({
        title: 'Money transfer recorded',
        description: `${payload.type} transaction for ${payload.customer} has been logged.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the money transfer.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Money Transfer"
        description="Record send and receive transactions with wallet selection, service fees, and customer tracking."
      />

      <div className="grid gap-6 2xl:grid-cols-[0.82fr_1.18fr]">
        <Card className="h-fit">
          <div className="mb-5">
            <h2 className="section-title">Transfer Form</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Capture transfer details for fast counter service
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <FormField label="Customer name" error={errors.customer}>
                <input
                  className="input-base"
                  value={form.customer}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, customer: event.target.value }))
                  }
                />
              </FormField>
              <FormField label="Mobile number" error={errors.mobile}>
                <input
                  className="input-base"
                  value={form.mobile}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, mobile: event.target.value }))
                  }
                />
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Transfer type">
                <select
                  className="input-base"
                  value={form.type}
                  onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}
                >
                  <option>Send</option>
                  <option>Receive</option>
                </select>
              </FormField>
              <FormField label="Wallet">
                <select
                  className="input-base"
                  value={form.wallet}
                  onChange={(event) => setForm((current) => ({ ...current, wallet: event.target.value }))}
                >
                  {walletOptions.map((wallet) => (
                    <option key={wallet}>{wallet}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Amount" error={errors.amount}>
                <input
                  type="number"
                  className="input-base"
                  value={form.amount}
                  onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
                />
              </FormField>
              <FormField label="Service fee" error={errors.fee}>
                <input
                  type="number"
                  className="input-base"
                  value={form.fee}
                  onChange={(event) => setForm((current) => ({ ...current, fee: event.target.value }))}
                />
              </FormField>
            </div>
            <Button type="submit" variant="secondary" className="w-full">
              Save Transaction
            </Button>
          </form>
        </Card>

        <Card className="space-y-5">
          <div>
            <h2 className="section-title">Transfer History</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">
              Recent send and receive records with wallet and service fee details
            </p>
          </div>

          <div className="w-full max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search customer, mobile, or wallet" />
          </div>

          {filteredTransfers.length ? (
            <>
              <div className="space-y-4 md:hidden">
                {filteredTransfers.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-[28px] border border-ink-200/70 bg-white/70 p-4 dark:border-ink-800 dark:bg-ink-900/50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-ink-900 dark:text-white">
                          {row.customer}
                        </p>
                        <p className="mt-1 text-sm text-[var(--text-soft)]">{row.mobile}</p>
                      </div>
                      <Badge>{row.status}</Badge>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge tone="warning">{row.wallet}</Badge>
                      <Badge tone={row.type === 'Receive' ? 'success' : 'info'}>{row.type}</Badge>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl surface-muted p-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-soft)]">Amount</p>
                        <p className="mt-1 font-semibold text-ink-900 dark:text-white">
                          {formatCurrency(row.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-soft)]">Fee</p>
                        <p className="mt-1 font-semibold text-ink-900 dark:text-white">
                          {formatCurrency(row.fee)}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-[var(--text-soft)]">{formatDate(row.date)}</p>
                  </div>
                ))}
              </div>

              <Table
                className="hidden md:block"
                columns={[
                  { key: 'customer', label: 'Customer' },
                  { key: 'mobile', label: 'Mobile' },
                  {
                    key: 'wallet',
                    label: 'Wallet',
                    render: (row) => <Badge tone="warning">{row.wallet}</Badge>,
                  },
                  {
                    key: 'type',
                    label: 'Type',
                    render: (row) => (
                      <Badge tone={row.type === 'Receive' ? 'success' : 'info'}>{row.type}</Badge>
                    ),
                  },
                  { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
                  { key: 'fee', label: 'Service Fee', render: (row) => formatCurrency(row.fee) },
                  { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
                  { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
                ]}
                rows={filteredTransfers}
              />
            </>
          ) : (
            <EmptyState
              title="No transfer history found"
              description="Add a send or receive transaction to populate this section."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
