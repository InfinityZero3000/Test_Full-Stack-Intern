import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import { Building2, Check, Coins, Edit2, Flame, Gem, Package2, Palette, Plus, PowerOff, Rocket, Star, Target, X, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { getFeatures } from '../../api/features';
import { createPackage, disablePackage, getAdminPackages, updatePackage } from '../../api/packages';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { TableSkeleton } from '../../components/Skeleton';
import type { Feature, Package } from '../../types';
import { formatCurrency, formatNumber } from '../../lib/format';
import { getApiErrorMessage } from '../../lib/errors';

const emptyForm = {
  name: '',
  description: '',
  price: 0,
  credits: 100,
  is_active: true,
  feature_ids: [] as string[],
};

const PKG_ICONS: LucideIcon[] = [Rocket, Palette, Zap, Building2, Gem, Star, Flame, Target];
const getPkgIcon = (name: string): LucideIcon => PKG_ICONS[name.charCodeAt(0) % PKG_ICONS.length];

const ManagePackages = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [editing, setEditing] = useState<Package | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingDisable, setPendingDisable] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [pkgRes, featRes] = await Promise.all([getAdminPackages(), getFeatures()]);
      setPackages(pkgRes.data);
      setFeatures(featRes.data);
    } catch {
      setError('Unable to load package data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const startEdit = (item: Package) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: Number(item.price),
      credits: item.credits,
      is_active: item.is_active,
      feature_ids: item.features.map((f) => f.id),
    });
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditing(null); setForm(emptyForm); };

  const toggleFeature = (id: string) =>
    setForm((cur) => ({
      ...cur,
      feature_ids: cur.feature_ids.includes(id)
        ? cur.feature_ids.filter((x) => x !== id)
        : [...cur.feature_ids, id],
    }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await updatePackage(editing.id, form);
        toast.success('Package updated');
      } else {
        await createPackage(form);
        toast.success('Package created');
      }
      closeForm();
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Unable to save package'));
    } finally {
      setSaving(false);
    }
  };

  const handleDisable = async () => {
    if (!pendingDisable) return;
    try {
      await disablePackage(pendingDisable.id);
      toast.success('Package disabled');
      setPendingDisable(null);
      await load();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, 'Unable to disable package'));
    }
  };

  const activeCount = packages.filter((p) => p.is_active).length;

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="page-title">Manage Packages</h1>
          <p className="page-copy">Configure and monitor system-wide credit tiers.</p>
        </div>
        <button className="primary-button" style={{ display: 'flex', alignItems: 'center', gap: 6 }} onClick={openCreate}>
          <Plus size={16} /> Create Package
        </button>
      </div>

      {/* Summary strip */}
      {!loading && !error && (
        <div className="mp-summary-strip">
          <div className="mp-summary-item">
            <Package2 size={16} style={{ color: 'var(--primary)' }} />
            <span><strong>{packages.length}</strong> total packages</span>
          </div>
          <div className="mp-summary-sep" />
          <div className="mp-summary-item">
            <Zap size={16} style={{ color: 'var(--success)' }} />
            <span><strong>{activeCount}</strong> active</span>
          </div>
          <div className="mp-summary-sep" />
          <div className="mp-summary-item">
            <PowerOff size={16} style={{ color: 'var(--muted)' }} />
            <span><strong>{packages.length - activeCount}</strong> inactive</span>
          </div>
        </div>
      )}

      {/* Loading / Error */}
      {loading && <TableSkeleton rows={5} />}
      {error && <section className="card error-panel">{error}</section>}

      {/* Table */}
      {!loading && !error && (
        <section className="panel" style={{ overflow: 'hidden' }}>
          {packages.length === 0 ? (
            <div style={{ padding: 48 }}>
              <EmptyState title="No packages yet" description="Create the first package to populate pricing." />
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Credits</th>
                    <th>Price</th>
                    <th>Features</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {packages.map((pkg) => (
                    <tr key={pkg.id} style={{ opacity: pkg.is_active ? 1 : 0.65 }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div className={`mp-pkg-avatar ${pkg.is_active ? '' : 'mp-pkg-avatar-inactive'}`}>
                            {(() => { const Icon = getPkgIcon(pkg.name); return <Icon size={18} />; })()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--text)' }}>{pkg.name}</div>
                            {pkg.description && (
                              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2, maxWidth: 200 }}
                                   className="mp-desc-clip">{pkg.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                          <Coins size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{formatNumber(pkg.credits)}</span>
                          <span style={{ fontSize: 12, color: 'var(--muted)' }}>cr</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--text)' }}>{formatCurrency(pkg.price)}</span>
                      </td>
                      <td>
                        <div className="feature-list" style={{ maxWidth: 260 }}>
                          {pkg.features.length === 0
                            ? <span style={{ fontSize: 12, color: 'var(--muted)' }}>—</span>
                            : pkg.features.slice(0, 3).map((f) => (
                                <span key={f.id} className="mp-feature-chip">{f.name}</span>
                              ))
                          }
                          {pkg.features.length > 3 && (
                            <span className="mp-feature-chip mp-feature-chip-more">+{pkg.features.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${pkg.is_active ? 'badge-success' : 'badge-neutral'}`}>
                          {pkg.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                          <button
                            className="mp-action-btn"
                            title="Edit"
                            onClick={() => startEdit(pkg)}
                          >
                            <Edit2 size={15} />
                          </button>
                          {pkg.is_active && (
                            <button
                              className="mp-action-btn mp-action-btn-danger"
                              title="Disable"
                              onClick={() => setPendingDisable(pkg)}
                            >
                              <PowerOff size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) closeForm(); }}>
          <div className="mp-form-modal">
            {/* Modal header */}
            <div className="mp-form-header">
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                  {editing ? 'Edit Package' : 'Create Package'}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {editing ? `Editing "${editing.name}"` : 'Configure a new credit package for users to purchase.'}
                </p>
              </div>
              <button className="mp-close-btn" onClick={closeForm} aria-label="Close"><X size={14} /></button>
            </div>

            <form onSubmit={submit}>
              <div className="mp-form-body">

                {/* Section: Basic Info */}
                <div className="mp-form-section">
                  <div className="mp-section-title">
                    <Package2 size={14} /> Basic Info
                  </div>
                  <label className="form-label">
                    Package Name *
                    <input
                      className="field"
                      placeholder="e.g. Starter, Creator, Business"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </label>
                  <label className="form-label">
                    Description
                    <textarea
                      className="textarea"
                      rows={2}
                      placeholder="Brief description shown to users on the pricing page…"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                    />
                  </label>
                </div>

                {/* Section: Pricing */}
                <div className="mp-form-section">
                  <div className="mp-section-title">
                    <Coins size={14} /> Pricing
                  </div>
                  <div className="grid-2" style={{ gap: 12 }}>
                    <label className="form-label">
                      Price (VND) *
                      <div className="mp-input-prefix-wrap">
                        <span className="mp-input-prefix">₫</span>
                        <input
                          className="field mp-prefixed-input"
                          type="number"
                          min="0"
                          step="1"
                          placeholder="0"
                          value={form.price}
                          onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                          required
                        />
                      </div>
                    </label>
                    <label className="form-label">
                      Credits *
                      <div className="mp-input-prefix-wrap">
                        <Coins size={14} className="mp-input-prefix-icon" />
                        <input
                          className="field mp-prefixed-input"
                          type="number"
                          min="1"
                          placeholder="100"
                          value={form.credits}
                          onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })}
                          required
                        />
                      </div>
                    </label>
                  </div>
                  {form.price > 0 && form.credits > 0 && (
                    <div className="mp-pricing-preview">
                      <span>≈ {(form.credits / (form.price / 1000)).toFixed(1)} credits per 1,000 ₫</span>
                    </div>
                  )}
                </div>

                {/* Section: Status */}
                <div className="mp-form-section">
                  <div className="mp-section-title">
                    <Zap size={14} /> Visibility
                  </div>
                  <div className="mp-toggle-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>Active</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>Visible on the public pricing page</div>
                    </div>
                    <button
                      type="button"
                      className={`mp-toggle ${form.is_active ? 'mp-toggle-on' : ''}`}
                      onClick={() => setForm({ ...form, is_active: !form.is_active })}
                      aria-pressed={form.is_active}
                    >
                      <span className="mp-toggle-thumb" />
                    </button>
                  </div>
                </div>

                {/* Section: Features */}
                {features.length > 0 && (
                  <div className="mp-form-section" style={{ borderBottom: 'none' }}>
                    <div className="mp-section-title">
                      <Zap size={14} /> Included Features
                      <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--muted)', fontWeight: 400 }}>
                        {form.feature_ids.length} selected
                      </span>
                    </div>
                    <div className="mp-feature-grid">
                      {features.map((f) => {
                        const selected = form.feature_ids.includes(f.id);
                        return (
                          <button
                            type="button"
                            key={f.id}
                            className={`mp-feature-toggle ${selected ? 'mp-feature-toggle-on' : ''}`}
                            onClick={() => toggleFeature(f.id)}
                          >
                            <span className="mp-feature-toggle-check">{selected ? <Check size={10} /> : null}</span>
                            {f.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer actions */}
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={closeForm}>Cancel</button>
                <button className="primary-button" disabled={saving} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {saving ? 'Saving…' : editing ? 'Save Changes' : 'Create Package'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm disable dialog */}
      <ConfirmDialog
        open={Boolean(pendingDisable)}
        title="Disable package"
        description="The package will disappear from public pricing but remain visible to admins."
        confirmLabel="Disable package"
        onCancel={() => setPendingDisable(null)}
        onConfirm={handleDisable}
      >
        {pendingDisable && (
          <div className="purchase-summary">
            <div>
              <span className="muted">Package</span>
              <strong>{pendingDisable.name}</strong>
            </div>
            <div>
              <span className="muted">Credits</span>
              <strong>{formatNumber(pendingDisable.credits)}</strong>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
};

export default ManagePackages;
