import { useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import SearchInput from '@/components/ui/SearchInput';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { networks } from '@/data/mockData';
import { filterCollection, formatCurrency, formatDate, isoDateString } from '@/lib/utils';

const emptyRecharge = {
  mobile: '',
  network: 'Jazz',
  amount: '',
  commission: '',
};

export default function RechargePage() {
  const { pushToast } = useToast();
  const { rechargeHistory: history, createItem } = useAppData();
  const [form, setForm] = useState(emptyRecharge);
  const [query, setQuery] = useState('');
  const [networkFilter, setNetworkFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [errors, setErrors] = useState({});

  const filteredHistory = useMemo(() => {
    const searched = filterCollection(history, query, ['mobile', 'network', 'status']);
    return searched.filter((item) => {
      const networkMatch = networkFilter === 'All' ? true : item.network === networkFilter;
      const dateMatch = dateFilter ? item.date === dateFilter : true;
      return networkMatch && dateMatch;
    });
  }, [history, query, networkFilter, dateFilter]);

  const validate = () => {
    const nextErrors = {};
    if (!form.mobile.trim()) nextErrors.mobile = 'Customer mobile number is required.';
    if (!form.amount) nextErrors.amount = 'Recharge amount is required.';
    if (!form.commission) nextErrors.commission = 'Commission is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      mobile: form.mobile.trim(),
      network: form.network,
      amount: Number(form.amount),
      commission: Number(form.commission),
      date: isoDateString(),
      status: 'Successful',
    };

    try {
      await createItem('recharges', payload);
      setForm(emptyRecharge);
      pushToast({
        title: 'Recharge submitted',
        description: `${payload.network} recharge for ${payload.mobile} has been added.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the recharge record.',
        tone: 'error',
      });
    }
  };

  const todayEarnings = history.reduce((sum, item) => sum + Number(item.commission || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recharge"
        description="Handle balance top-ups for all major networks with commission tracking and searchable recharge history."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <div className="mb-5">
            <h2 className="section-title">Submit Recharge</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Fast operator-based top-up workflow for counter staff</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Customer mobile number" error={errors.mobile}>
              <input
                className="input-base"
                value={form.mobile}
                onChange={(event) => setForm((current) => ({ ...current, mobile: event.target.value }))}
                placeholder="03001234567"
              />
            </FormField>

            <FormField label="Select network">
              <select
                className="input-base"
                value={form.network}
                onChange={(event) => setForm((current) => ({ ...current, network: event.target.value }))}
              >
                {networks.map((network) => (
                  <option key={network}>{network}</option>
                ))}
              </select>
            </FormField>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Amount" error={errors.amount}>
                <input
                  type="number"
                  className="input-base"
                  value={form.amount}
                  onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))}
                  placeholder="500"
                />
              </FormField>

              <FormField label="Commission" error={errors.commission}>
                <input
                  type="number"
                  className="input-base"
                  value={form.commission}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, commission: event.target.value }))
                  }
                  placeholder="18"
                />
              </FormField>
            </div>

            <div className="rounded-3xl bg-gradient-to-r from-brand-500/10 to-accent-500/10 p-4">
              <p className="text-sm text-[var(--text-soft)]">Recharge earnings today</p>
              <p className="mt-2 text-3xl font-semibold text-ink-900 dark:text-white">
                {formatCurrency(todayEarnings)}
              </p>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              Submit Recharge
            </Button>
          </form>
        </Card>

        <Card className="space-y-5">
          <div>
            <h2 className="section-title">Recharge History</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Searchable top-up log for staff review and audit</p>
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_180px_180px]">
            <SearchInput value={query} onChange={setQuery} placeholder="Search mobile or network" />
            <select
              className="input-base"
              value={networkFilter}
              onChange={(event) => setNetworkFilter(event.target.value)}
            >
              <option value="All">All networks</option>
              {networks.map((network) => (
                <option key={network}>{network}</option>
              ))}
            </select>
            <input
              type="date"
              className="input-base"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
            />
          </div>

          <Table
            columns={[
              { key: 'mobile', label: 'Mobile' },
              { key: 'network', label: 'Network' },
              { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
              { key: 'commission', label: 'Commission', render: (row) => formatCurrency(row.commission) },
              { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
              { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
            ]}
            rows={filteredHistory}
            emptyTitle="No recharge records"
            emptyDescription="Try a different network or date filter."
          />
        </Card>
      </div>
    </div>
  );
}
