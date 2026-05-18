import { useEffect, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { runTool } from '../api/tools';
import { getCurrentUserFeatures } from '../api/users';
import { PageHeader } from '../components/ui';
import type { Feature } from '../types';
import { getApiErrorMessage } from '../lib/errors';

const availableTools = [
  { code: 'BASIC_CHAT', name: 'Basic chat', description: 'Run the basic chat endpoint.' },
  { code: 'IMAGE_GENERATION', name: 'Image generation', description: 'Access image generation.' },
  { code: 'AUTO_POST', name: 'Auto post', description: 'Trigger automated posting.' },
  { code: 'ADVANCED_ANALYTICS', name: 'Advanced analytics', description: 'Open analytics access.' },
];

const Tools = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const unlocked = new Set(features.map((feature) => feature.code));

  useEffect(() => {
    void getCurrentUserFeatures()
      .then((response) => setFeatures(response.data.features))
      .catch(() => setError('Unable to load unlocked features.'))
      .finally(() => setLoading(false));
  }, []);

  const handleRun = async (code: string) => {
    try {
      const response = await runTool(code);
      toast.success(response.data.message);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Tool access denied'));
    }
  };

  return (
    <div className="page-stack">
      <PageHeader eyebrow="Feature access" title="Tools" description="Only unlocked tools can be executed from the backend." />
      {loading && <section className="card">Loading tools...</section>}
      {error && <section className="card error-panel">{error}</section>}
      <div className="grid-2">
        {availableTools.map((tool) => {
          const isUnlocked = unlocked.has(tool.code);
          return (
            <section className="card page-stack" key={tool.code}>
              <div>
                <span className={`badge ${isUnlocked ? 'badge-success' : 'badge-neutral'}`}>
                  {isUnlocked ? 'Unlocked' : 'Locked'}
                </span>
                <h2>{tool.name}</h2>
                <p className="page-copy">{tool.description}</p>
              </div>
              {isUnlocked ? (
                <button className="primary-button" onClick={() => handleRun(tool.code)}>
                  Run tool
                </button>
              ) : (
                <div className="locked-tool-actions">
                  <span className="locked-copy">
                    <LockKeyhole size={16} />
                    Package required
                  </span>
                  <Link className="secondary-button" to="/pricing">Upgrade package</Link>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

export default Tools;
