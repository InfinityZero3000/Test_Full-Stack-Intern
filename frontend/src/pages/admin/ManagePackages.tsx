import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import { getFeatures } from '../../api/features';
import { createPackage, disablePackage, getAdminPackages, updatePackage } from '../../api/packages';
import ConfirmDialog from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/ui';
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

const ManagePackages = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [editing, setEditing] = useState<Package | null>(null);
  const [pendingDisable, setPendingDisable] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [packagesResponse, featuresResponse] = await Promise.all([getAdminPackages(), getFeatures()]);
      setPackages(packagesResponse.data);
      setFeatures(featuresResponse.data);
    } catch {
      setError('Unable to load package management data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadPackages = async () => {
      await load();
    };

    void loadPackages();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      if (editing) {
        await updatePackage(editing.id, form);
        toast.success('Package updated');
      } else {
        await createPackage(form);
        toast.success('Package created');
      }
      setEditing(null);
      setForm(emptyForm);
      await load();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to save package'));
    }
  };

  const startEdit = (item: Package) => {
    setEditing(item);
    setForm({
      name: item.name,
      description: item.description || '',
      price: Number(item.price),
      credits: item.credits,
      is_active: item.is_active,
      feature_ids: item.features.map((feature) => feature.id),
    });
  };

  const toggleFeature = (id: string) =>
    setForm((current) => ({
      ...current,
      feature_ids: current.feature_ids.includes(id)
        ? current.feature_ids.filter((item) => item !== id)
        : [...current.feature_ids, id],
    }));

  const handleDisable = async () => {
    if (!pendingDisable) return;
    try {
      await disablePackage(pendingDisable.id);
      toast.success('Package disabled');
      setPendingDisable(null);
      await load();
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Unable to disable package'));
    }
  };

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Catalog" title="Manage packages" description="Create, edit, and disable packages backed by real admin APIs." />
      {loading && <section className="card">Loading packages...</section>}
      {error && <section className="card error-panel">{error}</section>}
      <div className="grid-2">
        <section className="card page-stack">
          <h2>{editing ? 'Edit package' : 'Create package'}</h2>
          <form className="form-grid" onSubmit={submit}>
            <label className="form-label">Name<input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label className="form-label">Description<textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div className="grid-2">
              <label className="form-label">Price<input className="field" type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></label>
              <label className="form-label">Credits<input className="field" type="number" min="1" value={form.credits} onChange={(e) => setForm({ ...form, credits: Number(e.target.value) })} /></label>
            </div>
            <label className="form-label">
              Status
              <select className="select" value={String(form.is_active)} onChange={(e) => setForm({ ...form, is_active: e.target.value === 'true' })}>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </label>
            <div className="form-label">
              Features
              <div className="feature-list">
                {features.map((feature) => (
                  <button
                    type="button"
                    key={feature.id}
                    className={`badge ${form.feature_ids.includes(feature.id) ? 'badge-success' : 'badge-neutral'}`}
                    onClick={() => toggleFeature(feature.id)}
                  >
                    {feature.name}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="primary-button">{editing ? 'Save changes' : 'Create package'}</button>
              {editing && (
                <button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(emptyForm); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="page-stack">
          {packages.length === 0 ? (
            <EmptyState title="No packages yet" description="Create the first package to populate pricing." />
          ) : (
            packages.map((item) => (
              <section className="card page-stack" key={item.id}>
                <div>
                  <span className={`badge ${item.is_active ? 'badge-success' : 'badge-neutral'}`}>
                    {item.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <h2>{item.name}</h2>
                  <p className="page-copy">{item.description}</p>
                </div>
                <div>{formatCurrency(item.price)} · {formatNumber(item.credits)} credits</div>
                <div className="feature-list">
                  {item.features.map((feature) => <span className="badge badge-neutral" key={feature.id}>{feature.name}</span>)}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="secondary-button" onClick={() => startEdit(item)}>Edit</button>
                  {item.is_active && <button className="ghost-button" onClick={() => setPendingDisable(item)}>Disable</button>}
                </div>
              </section>
            ))
          )}
        </section>
      </div>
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
