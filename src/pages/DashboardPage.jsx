import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, Boxes, CreditCard, Wrench } from 'lucide-react';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import PageHeader from '@/components/ui/PageHeader';
import StatCard from '@/components/ui/StatCard';
import { StatCardSkeleton, TableSkeleton } from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import { useAppData } from '@/app/data-provider';
import { quickActions } from '@/data/navigation';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';

const pieColors = ['#10B58C', '#3CCFAA', '#FB9725', '#4D6182', '#879DBD'];

export default function DashboardPage() {
  const { analytics, dataLoading } = useAppData();
  const {
    dashboardStats,
    weeklySales,
    categorySales,
    monthlyProfit,
    recentSales,
    pendingRepairs,
    lowStockAlerts,
  } = analytics;

  if (dataLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <StatCardSkeleton key={index} />
          ))}
        </div>
        <TableSkeleton rows={4} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A clear daily view of sales, repairs, stock pressure, and service performance across your mobile shop."
        actionLabel="Create Invoice"
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {dashboardStats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Weekly Sales Trend</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Revenue and order activity during the last 7 days</p>
            </div>
            <Badge tone="info">This Week</Badge>
          </div>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklySales}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,123,159,0.18)" />
                <XAxis dataKey="day" stroke="#879dbd" />
                <YAxis stroke="#879dbd" tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Sales"
                  stroke="#10B58C"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Quick Actions</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Common shop operations at a glance</p>
            </div>
            <ArrowRight className="h-5 w-5 text-[var(--text-soft)]" />
          </div>

          <div className="mt-6 space-y-3">
            {quickActions.map((action, index) => {
              const Icon = [CreditCard, Wrench, Boxes][index];
              return (
                <div
                  key={action.title}
                  className="rounded-3xl border border-ink-200/70 bg-white/60 p-4 transition hover:-translate-y-0.5 hover:shadow-soft dark:border-ink-800 dark:bg-ink-900/50"
                >
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-brand-500/10 p-3 text-brand-700 dark:text-brand-200">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-ink-900 dark:text-white">{action.title}</h3>
                      <p className="mt-1 text-sm text-[var(--text-soft)]">{action.description}</p>
                      <Button variant="ghost" className="mt-3 h-9 px-0 text-brand-700 dark:text-brand-200">
                        Open action
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Category Sales Mix</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Contribution by service and product category</p>
            </div>
          </div>
          <div className="mt-5 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categorySales}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={64}
                  outerRadius={108}
                  paddingAngle={4}
                >
                  {categorySales.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="section-title">Monthly Profit</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Profit performance over the last six months</p>
            </div>
          </div>
          <div className="mt-6 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyProfit}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,123,159,0.18)" />
                <XAxis dataKey="month" stroke="#879dbd" />
                <YAxis stroke="#879dbd" tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="profit" fill="#0C5B49" radius={[12, 12, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Recent Sales</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Latest POS and retail transactions</p>
            </div>
          </div>
          <Table
            columns={[
              { key: 'id', label: 'Invoice' },
              { key: 'customer', label: 'Customer' },
              {
                key: 'items',
                label: 'Items',
                render: (row) =>
                  row.items ||
                  (Array.isArray(row.lineItems)
                    ? row.lineItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
                    : 0),
              },
              { key: 'amount', label: 'Amount', render: (row) => formatCurrency(row.amount) },
              { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
              { key: 'time', label: 'Time', render: (row) => row.time || formatTime(row.createdAt || row.date) },
            ]}
            rows={recentSales}
          />
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="section-title">Pending Repairs</h2>
              <p className="mt-1 text-sm text-[var(--text-soft)]">Service jobs waiting for action</p>
            </div>
          </div>
          <Table
            columns={[
              { key: 'customer', label: 'Customer' },
              { key: 'phone', label: 'Mobile Model' },
              { key: 'problem', label: 'Problem' },
              { key: 'charges', label: 'Charges', render: (row) => formatCurrency(row.charges) },
              { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
              {
                key: 'date',
                label: 'Date',
                render: (row) => formatDate(row.date),
              },
            ]}
            rows={pendingRepairs}
          />
        </Card>
      </div>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="section-title">Low Stock Alerts</h2>
            <p className="mt-1 text-sm text-[var(--text-soft)]">Products reaching reorder threshold</p>
          </div>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Product' },
            { key: 'category', label: 'Category' },
            { key: 'stock', label: 'Stock Qty' },
            { key: 'reorderLevel', label: 'Reorder Level' },
            { key: 'supplier', label: 'Supplier' },
          ]}
          rows={lowStockAlerts}
        />
      </Card>
    </div>
  );
}
