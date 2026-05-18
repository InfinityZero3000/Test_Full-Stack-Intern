import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import { Edit2, FileCode2, Plus, RotateCcw, Tag, Zap } from 'lucide-react';
import { createFeature, getFeatures, updateFeature } from '../../api/features';
import { EmptyState } from '../../components/EmptyState';
import type { Feature } from '../../types';
import { getApiErrorMessage } from '../../lib/errors';

const emptyForm = { code: '', name: '', description: '' };

const ManageFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [editing, setEditing] = useState<Feature | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setLoading(true);
      const response = await getFeatures();
      setFeatures(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const startEdit = (feature: Feature) => {
    setEditing(feature);
    setForm({ code: feature.code, name: feature.name, description: feature.description || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditing(null); setForm(emptyForm); };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updateFeature(editing.id, form);
        toast.success('Feature updated');
      } else {
        await createFeature(form);
        toast.success('Feature created');
      }
      setEditing(null);
      setForm(emptyForm);
      await load();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to save feature'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">Feature Flags</p>
          <h1 className="page-title">Manage Features</h1>
          <p className="page-copy">Define unlockable capabilities that packages can grant to users.</p>
        </div>
      </div>

      <div className="mf-layout">
        {/* Left: Form panel */}
        <div className="mf-form-panel">
          <div className="mf-form-header">
            <div className="mf-form-header-icon">
              {editing ? <Edit2 size={16} /> : <Plus size={16} />}
            </div>
            <div>
              <div className="mf-form-title">{editing ? 'Edit Feature' : 'New Feature'}</div>
              <div className="mf-form-subtitle">
                {editing ? `Editing "${editing.name}"` : 'Add a new capability to the platform.'}
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="mf-form-body">
            <label className="form-label">
              Feature Code *
              <div className="mf-code-wrap">
                <FileCode2 size={14} className="mf-code-icon" />
                <input
                  className="field mf-code-input"
                  placeholder="IMAGE_GENERATION"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  disabled={Boolean(editing)}
                  required
                />
              </div>
              <span className="mf-field-hint">Unique identifier used in backend guards. Cannot be changed after creation.</span>
            </label>

            <label className="form-label">
              Display Name *
              <input
                className="field"
                placeholder="e.g. Image Generation, AI Chat"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <label className="form-label">
              Description
              <textarea
                className="textarea"
                rows={3}
                placeholder="What does this feature allow users to do?"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            <div className="mf-form-actions">
              <button className="primary-button" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Feature'}
              </button>
              {editing && (
                <button type="button" className="secondary-button" onClick={cancelEdit}
                  style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <RotateCcw size={13} /> Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Feature list */}
        <div className="mf-list-panel">
          <div className="mf-list-header">
            <Zap size={14} style={{ color: 'var(--primary)' }} />
            <span className="mf-list-title">Platform Features</span>
            <span className="mf-list-count">{features.length}</span>
          </div>

          {loading && (
            <div className="mf-loading">Loading features…</div>
          )}

          {!loading && features.length === 0 && (
            <div style={{ padding: 32 }}>
              <EmptyState title="No features yet" description="Create a feature before attaching it to packages." />
            </div>
          )}

          {!loading && features.length > 0 && (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 160 }}>Code</th>
                    <th>Name &amp; Description</th>
                    <th style={{ textAlign: 'right', width: 80 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature) => (
                    <tr key={feature.id}>
                      <td>
                        <span className="mf-code-badge">
                          <Tag size={10} />
                          {feature.code}
                        </span>
                      </td>
                      <td>
                        <div className="mf-name">{feature.name}</div>
                        {feature.description && (
                          <div className="mf-desc">{feature.description}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <button
                            className="mp-action-btn"
                            title="Edit"
                            onClick={() => startEdit(feature)}
                          >
                            <Edit2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageFeatures;
