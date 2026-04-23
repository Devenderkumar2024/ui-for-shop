import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileSpreadsheet } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Tabs from '@/components/ui/Tabs';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { reportTabs } from '@/data/navigation';
import { formatCurrency } from '@/lib/utils';

const tabDescriptions = {
  'Daily report': 'End-of-day revenue snapshot with expenses and service activity.',
  'Monthly report': 'Month-wide operating health and revenue momentum overview.',
  'Sales report': 'Invoice and POS volume trends by reporting cycle.',
  'Profit report': 'Profitability movement across weekly reporting windows.',
  'Recharge report': 'Recharge and package service contribution over time.',
  'Repairs report': 'Repair workload and service income performance.',
};

export default function ReportsPage() {
  const { pushToast } = useToast();
  const { analytics } = useAppData();
  const [activeTab, setActiveTab] = useState(reportTabs[0]);
  const { reportSeries, reportSummary } = analytics;

  const summary = activeTab === 'Daily report' ? reportSummary.daily : reportSummary.monthly;

  const exportRows = reportSeries.map((item) => ({
    period: item.name,
    sales: item.sales,
    profit: item.profit,
    recharge: item.recharge,
    repairs: item.repairs,
  }));

  const handleCsvExport = () => {
    const headers = ['Period', 'Sales', 'Profit', 'Recharge', 'Repairs'];
    const csv = [
      headers.join(','),
      ...exportRows.map((row) =>
        [row.period, row.sales, row.profit, row.recharge, row.repairs].join(','),
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mobile-shop-report-${activeTab.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    pushToast({
      title: 'CSV exported',
      description: `${activeTab} data was downloaded for spreadsheet use.`,
      tone: 'success',
    });
  };

  const handlePdfExport = () => {
    window.print();
    pushToast({
      title: 'Print dialog opened',
      description: 'Use your browser print target to save this report as PDF.',
      tone: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Review operational reports with export-ready layouts for sales, profit, recharge services, and repairs."
        actions={
          <>
            <Button
              variant="outline"
              onClick={handlePdfExport}
            >
              <Download className="h-4 w-4" />
              Export PDF
            </Button>
            <Button variant="secondary" onClick={handleCsvExport}>
              <FileSpreadsheet className="h-4 w-4" />
              Export Excel
            </Button>
          </>
        }
      />

      <Card className="space-y-5">
        <Tabs tabs={reportTabs} activeTab={activeTab} onChange={setActiveTab} />
        <p className="text-sm text-[var(--text-soft)]">{tabDescriptions[activeTab]}</p>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Sales', value: summary.sales },
          { label: 'Profit', value: summary.profit },
          { label: 'Repairs', value: summary.repairs },
          { label: 'Recharge', value: summary.recharge },
          { label: 'Expenses', value: summary.expenses },
        ].map((item) => (
          <Card key={item.label}>
            <p className="text-sm text-[var(--text-soft)]">{item.label}</p>
            <p className="mt-4 text-2xl font-semibold text-ink-900 dark:text-white">
              {typeof item.value === 'number' && item.value > 1000
                ? formatCurrency(item.value)
                : item.value}
            </p>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="section-title">Performance Trend</h2>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Compare sales and profit movement across reporting weeks</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={reportSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,123,159,0.18)" />
                <XAxis dataKey="name" stroke="#879dbd" />
                <YAxis stroke="#879dbd" tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Area type="monotone" dataKey="sales" stroke="#10B58C" fill="#10B58C33" strokeWidth={3} />
                <Area type="monotone" dataKey="profit" stroke="#FB9725" fill="#FB972522" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="section-title">Service Mix</h2>
          <p className="mt-1 text-sm text-[var(--text-soft)]">Recharge and repair revenue contribution by week</p>
          <div className="mt-6 h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={reportSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,123,159,0.18)" />
                <XAxis dataKey="name" stroke="#879dbd" />
                <YAxis stroke="#879dbd" tickFormatter={(value) => `${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="recharge" fill="#0C5B49" radius={[10, 10, 0, 0]} />
                <Bar dataKey="repairs" fill="#FB9725" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
