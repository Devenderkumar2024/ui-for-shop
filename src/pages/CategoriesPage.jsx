import { useMemo, useState } from 'react';
import { PencilLine, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import SearchInput from '@/components/ui/SearchInput';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import FormField from '@/components/forms/FormField';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { filterCollection } from '@/lib/utils';

const emptyCategory = { name: '', items: '', margin: '', status: 'Active' };

export default function CategoriesPage() {
  const { pushToast } = useToast();
  const { categories, createItem, updateItem, deleteItem } = useAppData();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyCategory);
  const [errors, setErrors] = useState({});

  const filteredCategories = useMemo(
    () => filterCollection(categories, query, ['name', 'status']),
    [categories, query],
  );

  const openAdd = () => {
    setEditingCategory(null);
    setForm(emptyCategory);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditingCategory(category);
    setForm(category);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Category name is required.';
    if (!form.margin.trim()) nextErrors.margin = 'Margin is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      items: Number(form.items || 0),
      margin: form.margin.trim(),
      status: form.status,
    };

    try {
      if (editingCategory) {
        await updateItem('categories', editingCategory.id, payload);
      } else {
        await createItem('categories', payload);
      }

      setModalOpen(false);
      pushToast({
        title: editingCategory ? 'Category updated' : 'Category added',
        description: `${payload.name} is ready for product mapping.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the category.',
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem('categories', deleteTarget.id);
      setDeleteTarget(null);
      pushToast({
        title: 'Category deleted',
        description: 'The record has been removed from Firestore.',
        tone: 'warning',
      });
    } catch (error) {
      pushToast({
        title: 'Delete failed',
        description: error.message || 'Unable to delete the category.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categories"
        description="Group inventory into clean merchandising categories to organize devices, accessories, repair parts, and digital services."
        actionLabel="Add Category"
        onAction={openAdd}
      />

      <Card className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search categories..." />
          </div>
          <Button variant="secondary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add Category
          </Button>
        </div>

        {filteredCategories.length ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="rounded-[28px] border border-ink-200/70 bg-white/75 p-5 transition hover:-translate-y-1 hover:shadow-soft dark:border-ink-800 dark:bg-ink-900/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-ink-900 dark:text-white">{category.name}</h3>
                    <p className="mt-2 text-sm text-[var(--text-soft)]">{category.items} mapped items</p>
                  </div>
                  <Badge>{category.status}</Badge>
                </div>
                <div className="mt-6 flex items-center justify-between rounded-2xl surface-muted px-4 py-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-soft)]">Margin</p>
                    <p className="mt-1 font-semibold text-ink-900 dark:text-white">{category.margin}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="rounded-xl p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
                    >
                      <PencilLine className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(category)}
                      className="rounded-xl p-2 text-red-500 transition hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No categories found"
            description="Clear the search or create a fresh category for the product catalog."
            actionLabel="Add Category"
            onAction={openAdd}
          />
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add Category'}
        description="Use simple category records now and attach them to real API resources later."
        className="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <FormField label="Category name" error={errors.name}>
            <input
              className="input-base"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </FormField>

          <FormField label="Items count">
            <input
              type="number"
              className="input-base"
              value={form.items}
              onChange={(event) => setForm((current) => ({ ...current, items: event.target.value }))}
            />
          </FormField>

          <FormField label="Margin" error={errors.margin}>
            <input
              className="input-base"
              value={form.margin}
              onChange={(event) => setForm((current) => ({ ...current, margin: event.target.value }))}
              placeholder="18%"
            />
          </FormField>

          <FormField label="Status">
            <select
              className="input-base"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            >
              <option>Active</option>
              <option>Limited</option>
              <option>Inactive</option>
            </select>
          </FormField>

          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              {editingCategory ? 'Save Category' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this category?"
        description="Products assigned here would need to be remapped when you connect a real backend."
        confirmLabel="Delete category"
      />
    </div>
  );
}
