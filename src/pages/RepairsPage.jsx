import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import SearchInput from '@/components/ui/SearchInput';
import Modal from '@/components/ui/Modal';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { filterCollection, formatCurrency, formatDate, isoDateString } from '@/lib/utils';

const emptyRepair = {
  customer: '',
  phone: '',
  problem: '',
  charges: '',
  status: 'Pending',
  date: '2026-04-21',
};

export default function RepairsPage() {
  const { pushToast } = useToast();
  const { repairJobs: jobs, createItem, updateItem } = useAppData();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyRepair);
  const [errors, setErrors] = useState({});

  const filteredJobs = useMemo(() => {
    const searched = filterCollection(jobs, query, ['customer', 'phone', 'problem', 'status']);
    return searched.filter((job) => (statusFilter === 'All' ? true : job.status === statusFilter));
  }, [jobs, query, statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await updateItem('repairs', id, { status });
      pushToast({
        title: 'Repair status updated',
        description: `Job ${id} is now marked as ${status}.`,
        tone: 'info',
      });
    } catch (error) {
      pushToast({
        title: 'Update failed',
        description: error.message || 'Unable to update the repair status.',
        tone: 'error',
      });
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.customer.trim()) nextErrors.customer = 'Customer name is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Mobile model is required.';
    if (!form.problem.trim()) nextErrors.problem = 'Problem details are required.';
    if (!form.charges) nextErrors.charges = 'Charges are required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      customer: form.customer.trim(),
      phone: form.phone.trim(),
      problem: form.problem.trim(),
      charges: Number(form.charges),
      status: form.status,
      date: form.date || isoDateString(),
      priority: 'Medium',
    };

    try {
      await createItem('repairs', payload);
      setForm(emptyRepair);
      setModalOpen(false);
      pushToast({
        title: 'Repair job added',
        description: `${payload.phone} service task has been queued.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the repair job.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Repairs"
        description="Track service intake, technician progress, estimated charges, and completed repair jobs from one screen."
        actionLabel="Add Repair Job"
        onAction={() => setModalOpen(true)}
      />

      <Card className="space-y-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px_auto]">
          <SearchInput value={query} onChange={setQuery} placeholder="Search by customer, model, or issue" />
          <select
            className="input-base"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
          <Button variant="secondary" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Repair Job
          </Button>
        </div>

        <Table
          columns={[
            { key: 'customer', label: 'Customer Name' },
            { key: 'phone', label: 'Mobile Model' },
            { key: 'problem', label: 'Problem' },
            { key: 'charges', label: 'Charges', render: (row) => formatCurrency(row.charges) },
            {
              key: 'status',
              label: 'Status',
              render: (row) => (
                <select
                  className="rounded-2xl border border-ink-200 bg-white px-3 py-2 text-sm dark:border-ink-700 dark:bg-ink-900"
                  value={row.status}
                  onChange={(event) => updateStatus(row.id, event.target.value)}
                >
                  <option>Pending</option>
                  <option>In Progress</option>
                  <option>Completed</option>
                </select>
              ),
            },
            { key: 'date', label: 'Date', render: (row) => formatDate(row.date) },
            { key: 'priority', label: 'Priority', render: (row) => <Badge>{row.priority}</Badge> },
          ]}
          rows={filteredJobs}
          emptyTitle="No repair jobs found"
          emptyDescription="There are no jobs matching this search or status filter."
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Repair Job"
        description="Capture the intake details now and connect this form to your repair API later."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <FormField label="Customer name" error={errors.customer}>
            <input
              className="input-base"
              value={form.customer}
              onChange={(event) => setForm((current) => ({ ...current, customer: event.target.value }))}
            />
          </FormField>

          <FormField label="Mobile model" error={errors.phone}>
            <input
              className="input-base"
              value={form.phone}
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
            />
          </FormField>

          <FormField label="Problem" error={errors.problem}>
            <input
              className="input-base"
              value={form.problem}
              onChange={(event) => setForm((current) => ({ ...current, problem: event.target.value }))}
            />
          </FormField>

          <FormField label="Charges" error={errors.charges}>
            <input
              type="number"
              className="input-base"
              value={form.charges}
              onChange={(event) => setForm((current) => ({ ...current, charges: event.target.value }))}
            />
          </FormField>

          <FormField label="Status">
            <select
              className="input-base"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            >
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </FormField>

          <FormField label="Date">
            <input
              type="date"
              className="input-base"
              value={form.date}
              onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            />
          </FormField>

          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Repair Job
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
