import { useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import SearchInput from '@/components/ui/SearchInput';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { networks } from '@/data/mockData';
import { filterCollection, formatCurrency, formatDate, isoDateString } from '@/lib/utils';

const emptyPackage = {
  mobile: '',
  network: 'Jazz',
  packageName: 'Jazz Weekly Max',
  amount: 530,
  commission: 24,
};

export default function InternetPackagesPage() {
  const { pushToast } = useToast();
  const { packageCatalog, packageHistory: history, createItem } = useAppData();
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(emptyPackage);
  const [errors, setErrors] = useState({});

  const filteredHistory = useMemo(
    () => filterCollection(history, query, ['mobile', 'network', 'packageName']),
    [history, query],
  );

  const availablePackages = useMemo(
    () => packageCatalog.filter((item) => item.network === form.network),
    [form.network],
  );

  const handlePackageSelect = (packageName) => {
    const selected = packageCatalog.find((item) => item.name === packageName);
    if (!selected) return;

    setForm((current) => ({
      ...current,
      network: selected.network,
      packageName: selected.name,
      amount: selected.amount,
      commission: selected.commission,
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.mobile.trim()) nextErrors.mobile = 'Mobile number is required.';
    if (!form.packageName.trim()) nextErrors.packageName = 'Package selection is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      mobile: form.mobile.trim(),
      network: form.network,
      packageName: form.packageName,
      amount: Number(form.amount),
      commission: Number(form.commission),
      date: isoDateString(),
    };

    try {
      await createItem('packageHistory', payload);
      setForm(emptyPackage);
      pushToast({
        title: 'Internet package activated',
        description: `${payload.packageName} added for ${payload.mobile}.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the package activation.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Internet Packages"
        description="Activate bundled data packages with network-aware pricing and a running package sales history."
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <div className="mb-5">
            <h2 className="section-title">Package Activation</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Pick a network, select a package, and issue it instantly.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Mobile number" error={errors.mobile}>
              <input
                className="input-base"
                value={form.mobile}
                onChange={(event) => setForm((current) => ({ ...current, mobile: event.target.value }))}
                placeholder="03095554444"
              />
            </FormField>

            <FormField label="Network">
              <select
                className="input-base"
                value={form.network}
                onChange={(event) => {
                  const network = event.target.value;
                  const firstPackage = packageCatalog.find((item) => item.network === network);
                  setForm((current) => ({
                    ...current,
                    network,
                    packageName: firstPackage?.name || '',
                    amount: firstPackage?.amount || '',
                    commission: firstPackage?.commission || '',
                  }));
                }}
              >
                {networks.map((network) => (
                  <option key={network}>{network}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Package name" error={errors.packageName}>
              <select
                className="input-base"
                value={form.packageName}
                onChange={(event) => handlePackageSelect(event.target.value)}
              >
                {availablePackages.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name} ({item.validity})
                  </option>
                ))}
              </select>
            </FormField>

            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Amount">
                <input className="input-base" value={form.amount} readOnly />
              </FormField>
              <FormField label="Commission">
                <input className="input-base" value={form.commission} readOnly />
              </FormField>
            </div>

            <Button type="submit" variant="secondary" className="w-full">
              Activate Package
            </Button>
          </form>
        </Card>

        <Card className="space-y-5">
          <div>
            <h2 className="section-title">Package History</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Filterable history of all internet package activations</p>
          </div>

          <div className="max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search number or package..." />
          </div>

          <Table
            columns={[
              { key: 'mobile', label: 'Mobile' },
              { key: 'network', label: 'Network' },
              { key: 'packageName', label: 'Package' },
              { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
              { key: 'commission', label: 'Commission', render: (row) => formatCurrency(row.commission) },
              { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
            ]}
            rows={filteredHistory}
            emptyTitle="No packages found"
            emptyDescription="Try a different search query to locate package activity."
          />
        </Card>
      </div>
    </div>
  );
}
