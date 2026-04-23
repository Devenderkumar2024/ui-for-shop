import { useMemo, useState } from 'react';
import { Eye, PencilLine, Plus, Trash2 } from 'lucide-react';
import PageHeader from '@/components/ui/PageHeader';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import SearchInput from '@/components/ui/SearchInput';
import Table from '@/components/ui/Table';
import Badge from '@/components/ui/Badge';
import Pagination from '@/components/ui/Pagination';
import Modal from '@/components/ui/Modal';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import FormField from '@/components/forms/FormField';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAppData } from '@/app/data-provider';
import { useToast } from '@/app/providers';
import { createDeviceImage } from '@/data/mockData';
import { filterCollection, formatCurrency, getStatusFromStock, makeId } from '@/lib/utils';

const emptyProduct = {
  name: '',
  category: 'Smartphones',
  brand: '',
  purchasePrice: '',
  salePrice: '',
  stock: '',
  sku: '',
};

export default function ProductsPage() {
  const { pushToast } = useToast();
  const { products, categories, createItem, updateItem, deleteItem, dataLoading } = useAppData();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState(emptyProduct);

  const filteredProducts = useMemo(() => {
    const searched = filterCollection(products, query, ['name', 'category', 'brand', 'sku']);
    return searched.filter((product) =>
      categoryFilter === 'All' ? true : product.category === categoryFilter,
    );
  }, [products, query, categoryFilter]);

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const visibleProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm({
      ...emptyProduct,
      category: categories[0]?.name || emptyProduct.category,
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name,
      category: product.category,
      brand: product.brand,
      purchasePrice: product.purchasePrice,
      salePrice: product.salePrice,
      stock: product.stock,
      sku: product.sku,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Product name is required.';
    if (!form.category.trim()) nextErrors.category = 'Category is required.';
    if (!form.purchasePrice) nextErrors.purchasePrice = 'Purchase price is required.';
    if (!form.salePrice) nextErrors.salePrice = 'Sale price is required.';
    if (form.stock === '') nextErrors.stock = 'Stock quantity is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      category: form.category,
      brand: form.brand.trim() || 'Generic',
      purchasePrice: Number(form.purchasePrice),
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      sku: form.sku.trim() || makeId('SKU').toUpperCase(),
      image:
        editingProduct?.image || createDeviceImage(form.name.slice(0, 10), '#13233B', '#10B58C'),
      status: getStatusFromStock(Number(form.stock)),
      reorderLevel: Number(editingProduct?.reorderLevel || (form.category === 'Smartphones' ? 3 : 10)),
      supplier: editingProduct?.supplier || 'General Supplier',
    };

    try {
      if (editingProduct) {
        await updateItem('products', editingProduct.id, payload);
      } else {
        await createItem('products', payload);
      }

      setModalOpen(false);
      pushToast({
        title: editingProduct ? 'Product updated' : 'Product added',
        description: `${payload.name} has been saved to Firestore.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the product.',
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem('products', deleteTarget.id);
      setDeleteTarget(null);
      pushToast({
        title: 'Product removed',
        description: `${deleteTarget.name} was deleted from Firestore.`,
        tone: 'warning',
      });
    } catch (error) {
      pushToast({
        title: 'Delete failed',
        description: error.message || 'Unable to delete the product.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage device inventory, accessories, pricing, stock levels, and product records from one responsive catalog."
        actionLabel="Add Product"
        onAction={openAddModal}
      />

      <Card className="space-y-5">
        {dataLoading ? <TableSkeleton rows={5} /> : null}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px] lg:w-[70%]">
            <SearchInput value={query} onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Search by product name, SKU, or brand" />
            <select
              value={categoryFilter}
              onChange={(event) => {
                setCategoryFilter(event.target.value);
                setPage(1);
              }}
              className="input-base"
            >
              <option value="All">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline">
              Export
            </Button>
            <Button variant="secondary" onClick={openAddModal}>
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
        </div>

        <Table
          columns={[
            {
              key: 'name',
              label: 'Product',
              render: (row) => (
                <div className="flex items-center gap-3">
                  <img src={row.image} alt={row.name} className="h-12 w-12 rounded-2xl object-cover" />
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">{row.name}</p>
                    <p className="text-xs text-[var(--text-soft)]">{row.sku}</p>
                  </div>
                </div>
              ),
            },
            { key: 'category', label: 'Category' },
            { key: 'purchasePrice', label: 'Purchase', render: (row) => formatCurrency(row.purchasePrice) },
            { key: 'salePrice', label: 'Sale', render: (row) => formatCurrency(row.salePrice) },
            { key: 'stock', label: 'Stock Qty' },
            { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
            {
              key: 'actions',
              label: 'Actions',
              render: (row) => (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      pushToast({
                        title: row.name,
                        description: `Retail: ${formatCurrency(row.salePrice)} | Stock: ${row.stock}`,
                        tone: 'info',
                      })
                    }
                    className="rounded-xl p-2 text-ink-500 transition hover:bg-ink-100 hover:text-ink-900 dark:hover:bg-ink-800 dark:hover:text-white"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(row)}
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
          rows={visibleProducts}
          emptyTitle="No products matched"
          emptyDescription="Try a different search or add a fresh product to the catalog."
        />

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add Product'}
        description="Fill in the product details below. This dummy data is ready to map to your future API."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <FormField label="Product name" error={errors.name}>
            <input
              className="input-base"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              placeholder="Samsung Galaxy S24"
            />
          </FormField>

          <FormField label="Brand">
            <input
              className="input-base"
              value={form.brand}
              onChange={(event) => setForm((current) => ({ ...current, brand: event.target.value }))}
              placeholder="Samsung"
            />
          </FormField>

          <FormField label="Category" error={errors.category}>
            <select
              className="input-base"
              value={form.category}
              onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="SKU">
            <input
              className="input-base"
              value={form.sku}
              onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
              placeholder="SMS-S24-256"
            />
          </FormField>

          <FormField label="Purchase price" error={errors.purchasePrice}>
            <input
              type="number"
              className="input-base"
              value={form.purchasePrice}
              onChange={(event) =>
                setForm((current) => ({ ...current, purchasePrice: event.target.value }))
              }
              placeholder="214000"
            />
          </FormField>

          <FormField label="Sale price" error={errors.salePrice}>
            <input
              type="number"
              className="input-base"
              value={form.salePrice}
              onChange={(event) => setForm((current) => ({ ...current, salePrice: event.target.value }))}
              placeholder="239500"
            />
          </FormField>

          <FormField label="Stock quantity" error={errors.stock}>
            <input
              type="number"
              className="input-base"
              value={form.stock}
              onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))}
              placeholder="10"
            />
          </FormField>

          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              {editingProduct ? 'Save Changes' : 'Add Product'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this product?"
        description="This removes the product from the demo inventory table."
        confirmLabel="Delete product"
      />
    </div>
  );
}
