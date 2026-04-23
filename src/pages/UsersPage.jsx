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

const emptyUser = {
  name: '',
  role: 'Staff',
  email: '',
  phone: '',
  status: 'Active',
};

export default function UsersPage() {
  const { pushToast } = useToast();
  const { users, createItem, updateItem, deleteItem } = useAppData();
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(emptyUser);
  const [errors, setErrors] = useState({});

  const filteredUsers = useMemo(
    () => filterCollection(users, query, ['name', 'email', 'role', 'status']),
    [users, query],
  );

  const openAdd = () => {
    setEditingUser(null);
    setForm(emptyUser);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (user) => {
    setEditingUser(user);
    setForm(user);
    setErrors({});
    setModalOpen(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required.';
    if (!form.email.trim()) nextErrors.email = 'Email is required.';
    if (!form.phone.trim()) nextErrors.phone = 'Phone is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      name: form.name.trim(),
      role: form.role,
      email: form.email.trim(),
      phone: form.phone.trim(),
      status: form.status,
    };

    try {
      if (editingUser) {
        await updateItem('users', editingUser.id, payload);
      } else {
        await createItem('users', payload);
      }

      setModalOpen(false);
      pushToast({
        title: editingUser ? 'User updated' : 'User added',
        description: `${payload.name} has been saved as ${payload.role}.`,
        tone: 'success',
      });
    } catch (error) {
      pushToast({
        title: 'Save failed',
        description: error.message || 'Unable to save the user.',
        tone: 'error',
      });
    }
  };

  const handleDelete = async () => {
    try {
      await deleteItem('users', deleteTarget.id);
      setDeleteTarget(null);
      pushToast({
        title: 'User removed',
        description: 'The staff profile was removed from the list.',
        tone: 'warning',
      });
    } catch (error) {
      pushToast({
        title: 'Delete failed',
        description: error.message || 'Unable to delete the user.',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users / Staff"
        description="Manage staff roles, contact information, access labels, and employment status."
        actionLabel="Add User"
        onAction={openAdd}
      />

      <Card className="space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <SearchInput value={query} onChange={setQuery} placeholder="Search users..." />
          </div>
          <Button variant="secondary" onClick={openAdd}>
            <Plus className="h-4 w-4" />
            Add User
          </Button>
        </div>

        <Table
          columns={[
            { key: 'name', label: 'User Name' },
            {
              key: 'role',
              label: 'Role',
              render: (row) => <Badge tone={row.role === 'Admin' ? 'info' : 'success'}>{row.role}</Badge>,
            },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone' },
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
          rows={filteredUsers}
          emptyTitle="No staff members found"
          emptyDescription="Use the add user action to create a new staff profile."
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit User' : 'Add User'}
        description="Assign a role and save staff metadata for the admin panel."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <FormField label="Full name" error={errors.name}>
            <input
              className="input-base"
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
            />
          </FormField>
          <FormField label="Role">
            <select
              className="input-base"
              value={form.role}
              onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
            >
              <option>Admin</option>
              <option>Staff</option>
            </select>
          </FormField>
          <FormField label="Email" error={errors.email}>
            <input
              className="input-base"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            />
          </FormField>
          <FormField label="Phone" error={errors.phone}>
            <input
              className="input-base"
              value={form.phone}
              onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
            />
          </FormField>
          <FormField label="Status">
            <select
              className="input-base"
              value={form.status}
              onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}
            >
              <option>Active</option>
              <option>Inactive</option>
            </select>
          </FormField>
          <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save User
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete this user?"
        description="This removes the staff member from the demo access list."
        confirmLabel="Delete user"
      />
    </div>
  );
}
