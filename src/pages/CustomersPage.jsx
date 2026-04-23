import { useMemo, useState } from 'react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import SearchInput from '@/components/ui/SearchInput';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import { useAppData } from '@/app/data-provider';
import { filterCollection, formatCurrency, formatDate } from '@/lib/utils';

export default function CustomersPage() {
  const { customers } = useAppData();
  const [query, setQuery] = useState('');

  const filteredCustomers = useMemo(
    () => filterCollection(customers, query, ['name', 'mobile', 'purchases', 'repairs']),
    [query],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Review customer contact details, purchase history, repair activity, and spending patterns."
      />

      <Card className="space-y-5">
        <div className="max-w-md">
          <SearchInput value={query} onChange={setQuery} placeholder="Search customers..." />
        </div>

        <Table
          columns={[
            { key: 'name', label: 'Customer Name' },
            { key: 'mobile', label: 'Mobile' },
            { key: 'visits', label: 'Visits' },
            { key: 'totalSpent', label: 'Total Spent', render: (row) => formatCurrency(row.totalSpent) },
            { key: 'purchases', label: 'Purchase History' },
            { key: 'repairs', label: 'Repair History', render: (row) => <Badge>{row.repairs}</Badge> },
            { key: 'lastVisit', label: 'Last Visit', render: (row) => formatDate(row.lastVisit) },
          ]}
          rows={filteredCustomers}
          emptyTitle="No customers found"
          emptyDescription="Adjust the search term to locate customer records."
        />
      </Card>
    </div>
  );
}
