import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import { createFeature, getFeatures, updateFeature } from '../../api/features';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/ui';
import type { Feature } from '../../types';
import { getApiErrorMessage } from '../../lib/errors';

const emptyForm = { code: '', name: '', description: '' };

const ManageFeatures = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [editing, setEditing] = useState<Feature | null>(null);
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    const response = await getFeatures();
    setFeatures(response.data);
  };

  useEffect(() => {
    const loadFeatures = async () => {
      await load();
    };

    void loadFeatures();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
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
    }
  };

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Feature flags" title="Manage features" description="Maintain unlockable capabilities exposed by the backend." />
      <div className="grid-2">
        <section className="card page-stack">
          <h2>{editing ? 'Edit feature' : 'Create feature'}</h2>
          <form className="form-grid" onSubmit={submit}>
            <label className="form-label">Code<input className="field" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} required /></label>
            <label className="form-label">Name<input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label className="form-label">Description<textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="primary-button">{editing ? 'Save changes' : 'Create feature'}</button>
              {editing && <button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(emptyForm); }}>Cancel</button>}
            </div>
          </form>
        </section>
        <section className="page-stack">
          {features.length === 0 ? (
            <EmptyState title="No features yet" description="Create a feature before attaching it to packages." />
          ) : (
            features.map((feature) => (
              <section className="card page-stack" key={feature.id}>
                <div>
                  <span className="badge badge-neutral">{feature.code}</span>
                  <h2>{feature.name}</h2>
                  <p className="page-copy">{feature.description}</p>
                </div>
                <button className="secondary-button" onClick={() => {
                  setEditing(feature);
                  setForm({
                    code: feature.code,
                    name: feature.name,
                    description: feature.description || '',
                  });
                }}>
                  Edit
                </button>
              </section>
            ))
          )}
        </section>
      </div>
    </div>
  );
};

export default ManageFeatures;
