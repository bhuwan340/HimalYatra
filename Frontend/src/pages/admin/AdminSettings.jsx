import { useCallback, useEffect, useState } from 'react';
import { Plus, Save, Trash2, Settings2 } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { Modal, ConfirmDialog } from '../../components/ui/overlays.jsx';
import { Button, Field, Input, Textarea } from '../../components/ui/primitives.jsx';
import { PageHeader, ErrorState } from '../../components/ui/feedback.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { osrmBaseUrl } from '../../services/osrmService.js';

/**
 * Admin Settings — backend v2 added the Settings API backed by the new
 * `settings` table (see database_changes.sql):
 * GET /admin/settings · PUT /admin/settings/:key · DELETE /admin/settings/:key
 */
export default function AdminSettings() {
  const toast = useToast();
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(null);

  const [editOpen, setEditOpen] = useState(false);
  const [editingKey, setEditingKey] = useState(null);
  const [form, setForm] = useState({ key: '', value: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await adminService.getSettings();
      setSettings(res?.settings || []);
      setError(null);
    } catch (err) {
      setError(err?.message || 'Failed to load settings');
      setSettings([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingKey(null);
    setForm({ key: '', value: '', description: '' });
    setEditOpen(true);
  };

  const openEdit = (s) => {
    setEditingKey(s.setting_key);
    setForm({ key: s.setting_key, value: s.setting_value ?? '', description: s.description ?? '' });
    setEditOpen(true);
  };

  const save = async () => {
    if (!form.key.trim()) return toast.error('Key is required');
    if (editingKey && form.key.trim() !== editingKey) return toast.error('Key cannot be changed after creation');
    setSaving(true);
    try {
      await adminService.updateSetting(form.key.trim(), form.value, form.description || undefined);
      toast.success('Setting saved');
      setEditOpen(false);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not save setting');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await adminService.deleteSetting(deleting.setting_key);
      toast.success('Setting deleted');
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(err?.message || 'Could not delete setting');
    }
  };

  const env = {
    'API base URL': import.meta.env.VITE_API_URL || 'http://localhost:5000',
    'Routing server (fallback)': osrmBaseUrl(),
    'Build mode': import.meta.env.MODE || 'development',
    'App version': '2.0.0',
  };

  return (
    <div className="fade-in">
      <PageHeader
        title="Settings"
        subtitle="Key/value store persisted in the settings table (v2)"
        actions={<Button onClick={openCreate}><Plus size={15} /> Add setting</Button>}
      />

      <div className="notice info" style={{ marginBottom: 18 }}>
        <Settings2 size={16} className="n-icon" />
        <div>
          Backed by <code>GET /admin/settings</code>, <code>PUT /admin/settings/:key</code> and{' '}
          <code>DELETE /admin/settings/:key</code>. Run <code>database_changes.sql</code> to create the table
          and seed the defaults.
        </div>
      </div>

      {error ? <ErrorState message={error} onRetry={load} /> : null}
      {settings ? (
        settings.length === 0 ? (
          <div className="card card-pad text-muted">No settings yet — add one below.</div>
        ) : (
          <div className="card" style={{ maxWidth: 760 }}>
            {settings.map((s, i) => (
              <div key={s.setting_key} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 18px', borderBottom: i < settings.length - 1 ? '1px solid var(--line)' : 'none' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ fontSize: 13.5 }}>{s.setting_key}</b>
                  <div className="text-small text-muted" style={{ wordBreak: 'break-all' }}>{s.setting_value || '—'}</div>
                  {s.description ? <div className="text-small" style={{ color: 'var(--ink-faint)' }}>{s.description}</div> : null}
                </div>
                <Button variant="ghost" size="sm" title="Edit" onClick={() => openEdit(s)}><Settings2 size={14} /></Button>
                <Button variant="danger" size="sm" title="Delete" onClick={() => setDeleting(s)}><Trash2 size={14} /></Button>
              </div>
            ))}
          </div>
        )
      ) : null}

      <div className="card card-pad mt-2" style={{ maxWidth: 760 }}>
        <h4>Environment (read-only)</h4>
        {Object.entries(env).map(([k, v]) => (
          <div className="info-row" key={k}>
            <span style={{ width: 200, flexShrink: 0 }}><b>{k}</b></span>
            <code style={{ wordBreak: 'break-all' }}>{v}</code>
          </div>
        ))}
      </div>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={editingKey ? `Edit setting: ${editingKey}` : 'Add setting'} size="sm">
        <Field label="Key" required hint="Snake-case identifier, e.g. site_name">
          <Input value={form.key} onChange={(e) => setForm((f) => ({ ...f, key: e.target.value }))} disabled={Boolean(editingKey)} />
        </Field>
        <Field label="Value" required>
          <Textarea rows={2} value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} />
        </Field>
        <Field label="Description">
          <Input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        </Field>
        <div className="flex justify-between mt-3">
          <Button variant="ghost" onClick={() => setEditOpen(false)}>Cancel</Button>
          <Button onClick={save} loading={saving}><Save size={15} /> Save</Button>
        </div>
      </Modal>

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={confirmDelete} title="Delete setting?" message={`"${deleting?.setting_key}" will be permanently removed.`} />
    </div>
  );
}
