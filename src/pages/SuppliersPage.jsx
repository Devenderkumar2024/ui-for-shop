import { useMemo, useState } from 'react';
import { PencilLine, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { filterCollection } from '@/lib/utils';

const emptySupplier = {
  name: '',
  contact: '',
  location: '',
  products: '',
  purchases: '',
  status: 'Active',
};

export default function SuppliersPage() {
  const { pushToast } = useToast();
  const { suppliers, createItem, updateItem, deleteItem } = useAppData();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptySupplier);
  const [errors, setErrors] = useState({});

  const filteredSuppliers = useMemo(
    () => filterCollection(suppliers, query, ['name', 'location', 'products', 'status']),
    [suppliers, query],
  );

  const openAdd = () => {
    setEditingSupplier(null);
    setForm(emptySupplier);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (supplier) => {
    setEditingSupplier(supplier);
    setForm(supplier);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Supplier name is required.';
    if (!form.contact.trim()) nextErrors.contact = 'Contact number is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      contact: form.contact.trim(),
      location: form.location.trim(),
      products: form.products.trim(),
      purchases: Number(form.purchases || 0),
      status: form.status,
    };

    try {
      if (editingSupplier) {
        await updateItem('suppliers', editingSupplier.id, payload);
      } else {
        await createItem('suppliers', payload);
      }

      setModalOpen(false);
      pushToast({
        title: editingSupplier ? 'Supplier updated' : 'Supplier added',
        description: `${payload.name} is now available in the supplier directory.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the supplier.',
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem('suppliers', deleteTarget.id);
      setDeleteTarget(null);
      pushToast({
        title: 'Supplier deleted',
        description: 'The supplier entry has been removed.',
        tone: 'warning',
      });
    } catch (error) {
      pushToast({
        title: 'Delete failed',
        description: error.message || 'Unable to delete the supplier.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers"
        description="Manage supplier records, contact details, product sourcing lines, and purchase relationships."
        actionLabel="Add Supplier"
        onAction={openAdd}
      />

      <Card className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search suppliers..." />
          </div>
          <Button variant="secondary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Supplier
          </Button>
        </div>

        <Table
          columns={[
            { key: 'name', label: 'Supplier Name' },
            { key: 'contact', label: 'Contact' },
            { key: 'location', label: 'Location' },
            { key: 'products', label: 'Product Line' },
            { key: 'purchases', label: 'Purchase Records' },
            { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    className="rounded-xl p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
                  >
                    <PencilLine className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(row)}
                    className="rounded-xl p-2 text-red-500 transition hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
          rows={filteredSuppliers}
          emptyTitle="No suppliers matched"
          emptyDescription="Try a different search or add a new supplier."
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSupplier ? 'Edit Supplier' : 'Add Supplier'}
        description="Store reliable vendor details and purchase relationships."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <FormField label="Supplier name" error={errors.name}>
            <input
              className="input-base"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </FormField>
          <FormField label="Contact" error={errors.contact}>
            <input
              className="input-base"
              value={form.contact}
              onChange={(event) => setForm((current) => ({ ...current, contact: event.target.value }))}
            />
          </FormField>
          <FormField label="Location">
            <input
              className="input-base"
              value={form.location}
              onChange={(event) => setForm((current) => ({ ...current, location: event.target.value }))}
            />
          </FormField>
          <FormField label="Product line">
            <input
              className="input-base"
              value={form.products}
              onChange={(event) => setForm((current) => ({ ...current, products: event.target.value }))}
            />
          </FormField>
          <FormField label="Purchase records">
            <input
              type="number"
              className="input-base"
              value={form.purchases}
              onChange={(event) => setForm((current) => ({ ...current, purchases: event.target.value }))}
            />
          </FormField>
          <FormField label="Status">
            <select
              className="input-base"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            >
              <option>Active</option>
              <option>Preferred</option>
              <option>Inactive</option>
            </select>
          </FormField>
          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Supplier
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this supplier?"
        description="This removes the supplier row from the demo purchase records."
        confirmLabel="Delete supplier"
      />
    </div>
  );
}
