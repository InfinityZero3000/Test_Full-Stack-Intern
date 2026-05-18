import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import { Edit2, FileCode2, Plus, RotateCcw, Trash2, Zap, LayoutGrid, Star, MessageSquare, Image, BarChart, Settings, ShieldCheck, Mail, Database } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { createFeature, getFeatures, updateFeature, deleteFeature } from '../../api/features';
import { EmptyState } from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import type { Feature } from '../../types';
import { getApiErrorMessage } from '../../lib/errors';

const emptyForm = { code: '', name: '', description: '', category: 'Core', icon: 'Star' };

const ICONS_MAP: Record<string, LucideIcon> = {
  Star, MessageSquare, Image, BarChart, Settings, ShieldCheck, Mail, Database, Zap
};

const CATEGORIES = ['Core', 'AI Generation', 'Analytics', 'Support', 'Advanced'];

const ManageFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [editing, setEditing] = useState<Feature | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Feature | null>(null);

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
    setForm({ 
      code: feature.code, 
      name: feature.name, 
      description: feature.description || '',
      category: feature.category || 'Core',
      icon: feature.icon || 'Star'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditing(null); setForm(emptyForm); };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteFeature(confirmDelete.id);
      toast.success('Feature deleted successfully');
      void load();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to delete feature. It may be attached to existing packages.'));
    } finally {
      setConfirmDelete(null);
    }
  };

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

  const PreviewIcon = ICONS_MAP[form.icon] || Star;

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

      <div className="grid-2">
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

          <form onSubmit={submit} className="mf-form-body" style={{ padding: '24px' }}>
            <div className="mp-form-section">
              <div className="mp-section-title">
                <FileCode2 size={14} /> System Configuration
              </div>
              <label className="form-label">
                Feature Code *
                <div className="mf-code-wrap">
                  <FileCode2 size={14} className="mf-code-icon" />
                  <input
                    className="field mf-code-input"
                    placeholder="IMAGE_GENERATION"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                    disabled={Boolean(editing)}
                    required
                  />
                </div>
                <span className="mf-field-hint">Unique identifier used in backend guards. Cannot be changed after creation.</span>
              </label>
            </div>

            <div className="mp-form-section" style={{ marginTop: 24 }}>
              <div className="mp-section-title">
                <LayoutGrid size={14} /> Display Setup
              </div>
              <div className="grid-2" style={{ gap: 16 }}>
                <label className="form-label">
                  Category *
                  <select
                    className="field"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    required
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="form-label">
                  Display Icon *
                  <select
                    className="field"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    required
                  >
                    {Object.keys(ICONS_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                  </select>
                </label>
              </div>

              <label className="form-label" style={{ marginTop: 16 }}>
                Display Name *
                <input
                  className="field"
                  placeholder="e.g. Image Generation, AI Chat"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>

              <label className="form-label" style={{ marginTop: 16 }}>
                Description
                <textarea
                  className="textarea"
                  rows={2}
                  placeholder="What does this feature allow users to do?"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>
            </div>

            {/* Live Preview Card */}
            <div className="mp-form-section" style={{ marginTop: 24 }}>
              <div className="mp-section-title">
                <Zap size={14} /> Live Preview
              </div>
              <div style={{ 
                padding: '16px', 
                border: '1px solid var(--border)', 
                borderRadius: '8px', 
                background: 'var(--surface)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
              }}>
                <div style={{ 
                  width: 40, height: 40, 
                  borderRadius: 8, 
                  background: 'rgba(255,78,0,0.1)', 
                  color: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <PreviewIcon size={20} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{form.name || 'Feature Name'}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{form.description || 'Description will appear here'}</div>
                </div>
                <div style={{ fontSize: 11, fontWeight: 600, padding: '4px 8px', background: 'var(--surface-under)', borderRadius: 4, color: 'var(--muted)' }}>
                  {form.category}
                </div>
              </div>
            </div>

            <div className="mf-form-actions" style={{ marginTop: 32 }}>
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
                    <th>Feature Details</th>
                    <th style={{ textAlign: 'right', width: 80 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {features.map((feature) => {
                    const FIcon = feature.icon && ICONS_MAP[feature.icon] ? ICONS_MAP[feature.icon] : Star;
                    return (
                      <tr key={feature.id}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ 
                              width: 36, height: 36, 
                              borderRadius: 6, 
                              background: 'var(--surface-soft)', 
                              color: 'var(--text)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>
                              <FIcon size={18} />
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="mf-name" style={{ margin: 0, fontSize: 14 }}>{feature.name}</span>
                                <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', background: 'var(--surface-under)', borderRadius: 4, color: 'var(--muted)' }}>
                                  {feature.category || 'Core'}
                                </span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                                <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--primary)', background: 'rgba(255,78,0,0.06)', padding: '1px 4px', borderRadius: 4 }}>
                                  {feature.code}
                                </span>
                                {feature.description && (
                                  <span className="mf-desc" style={{ margin: 0, fontSize: 12 }}>- {feature.description}</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                              type="button"
                              className="mp-action-btn"
                              title="Edit"
                              aria-label={`Edit ${feature.name}`}
                              onClick={() => startEdit(feature)}
                            >
                              <Edit2 size={14} />
                            </button>
                            <button
                              type="button"
                              className="mp-action-btn mp-action-btn-danger"
                              title="Delete"
                              aria-label={`Delete ${feature.name}`}
                              onClick={() => setConfirmDelete(feature)}
                              style={{ color: 'var(--loss-color, #ef4444)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      {confirmDelete && (
        <ConfirmDialog
          open={true}
          title="Delete Feature?"
          description={`Are you sure you want to delete the feature "${confirmDelete.name}"? This action cannot be undone and may fail if it is assigned to any packages.`}
          confirmLabel="Delete Feature"
          onConfirm={() => void handleDelete()}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
};

export default ManageFeatures;
