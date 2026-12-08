import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { DataTable, Pagination } from '../../components/ui/table.jsx';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Button, Field, Input, Select, Badge } from '../../components/ui/primitives.jsx';
import { SearchBar } from '../../components/SearchBar.jsx';
import { PageHeader, ErrorState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { usePage } from '../../hooks/usePage.js';
import { formatDateTime } from '../../utils/format.js';

const EMPTY = { name: '', country: '', email: '', password: '', role: 'user' };

/**
 * Admin Users — backend v2 added full CRUD:
 * POST /admin/users · PUT /admin/users/:id · DELETE /admin/users/:id
 * (self-deletion is rejected by the backend).
 */
export default function AdminUsers() {
  const toast = useToast();
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(10);

  const [users, setUsers] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      const rows = await adminService.getUsers(1000, 0);
      setUsers(rows);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load users');
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    if (!users) return [];
    return users.filter(
      (u) =>
        (!roleFilter || u.role === roleFilter) &&
        (!query ||
          u.name?.toLowerCase().includes(query.toLowerCase()) ||
          u.email?.toLowerCase().includes(query.toLowerCase()) ||
          u.country?.toLowerCase().includes(query.toLowerCase()))
    );
  }, [users, query, roleFilter]);

  const paged = useMemo(() => filtered.slice(offset, offset + limit), [filtered, offset, limit]);
  useEffect(() => setHasMore(offset + limit < filtered.length), [filtered, offset, limit, setHasMore]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEdit = (u) => {
    setEditing(u);
    setForm({ name: u.name, country: u.country, email: u.email, password: '', role: u.role || 'user' });
    setFormErrors({});
    setFormOpen(true);
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!editing && !form.password) errs.password = 'Password is required';
    else if (form.password && form.password.length < 6) errs.password = 'At least 6 characters';
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      if (editing) {
        const payload = { name: form.name.trim(), country: form.country.trim(), email: form.email.trim(), role: form.role };
        if (form.password) payload.password = form.password;
        await adminService.updateUser(editing.id, payload);
        toast.success('User updated');
      } else {
        await adminService.createUser({
          name: form.name.trim(),
          country: form.country.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });
        toast.success('User created');
      }
      setFormOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not save user');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminService.deleteUser(deleting.id);
      toast.success('User deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete user');
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Name', render: (u) => <b>{u.name}</b> },
    { key: 'email', label: 'Email' },
    { key: 'country', label: 'Country', render: (u) => u.country || '—' },
    { key: 'role', label: 'Role', render: (u) => <Badge tone={u.role === 'admin' ? 'marigold' : 'green'}>{u.role}</Badge> },
    { key: 'created_at', label: 'Joined', render: (u) => formatDateTime(u.created_at) },
    {
      key: 'actions',
      label: 'Actions',
      render: (u) => (
        <div className="actions">
          <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(u)}><Pencil size={14} /></Button>
          <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(u)}><Trash2 size={14} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div className="fade-in">
      <PageHeader title="Users" subtitle={`${filtered.length} account(s) — full admin CRUD`} actions={<Button onClick={openCreate}><Plus size={15} /> Add user</Button>} />

      <div className="toolbar">
        <div className="toolbar-search"><SearchBar placeholder="Search by name, email or country…" onSearch={setQuery} /></div>
        <div className="toolbar-actions">
          <select className="select" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); reset(); }} style={{ width: 130 }}>
            <option value="">All roles</option>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <select className="select" value={limit} onChange={(e) => changeLimit(Number(e.target.value))} style={{ width: 110 }}>
            {[10, 20, 50].map((s) => <option key={s} value={s}>{s} / page</option>)}
          </select>
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {users ? <DataTable columns={columns} rows={paged} rowKey={(u) => u.id} /> : null}
      <Pagination page={page} hasMore={hasMore} onPrev={prev} onNext={() => next(paged.length)} info={`${filtered.length} total · page ${page}`} />

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? `Edit user #${editing.id}` : 'Add user'}>
        <Field label="Full name" required error={formErrors.name}>
          <Input value={form.name} onChange={set('name')} error={formErrors.name} />
        </Field>
        <div className="input-group">
          <Field label="Email" required error={formErrors.email}>
            <Input type="email" value={form.email} onChange={set('email')} error={formErrors.email} />
          </Field>
          <Field label="Country" required>
            <Input value={form.country} onChange={set('country')} />
          </Field>
        </div>
        <div className="input-group">
          <Field label={editing ? 'Password (blank = keep)' : 'Password'} required={!editing} error={formErrors.password} hint="At least 6 characters">
            <Input type="password" value={form.password} onChange={set('password')} error={formErrors.password} autoComplete="new-password" />
          </Field>
          <Field label="Role">
            <Select value={form.role} onChange={set('role')}>
              <option value="user">user</option>
              <option value="admin">admin</option>
            </Select>
          </Field>
        </div>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button onClick={save} loading={saving}>{editing ? 'Save changes' : 'Create user'}</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete user?" message={`${deleting?.name} (${deleting?.email}) and all their trips and reviews will be permanently deleted.`} />
    </div>
  );
}
