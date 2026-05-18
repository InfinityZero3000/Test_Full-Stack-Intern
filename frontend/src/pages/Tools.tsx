import { useEffect, useState } from 'react';
import { Check, LockKeyhole, Play, Sparkles, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getToolCatalog, runTool } from '../api/tools';
import { getCurrentUserFeatures } from '../api/users';
import type { Feature } from '../types';
import { getApiErrorMessage } from '../lib/errors';

const Tools = () => {
  const [catalog, setCatalog] = useState<Feature[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const unlocked = new Set(features.map((feature) => feature.code));

  useEffect(() => {
    void Promise.all([getToolCatalog(), getCurrentUserFeatures()])
      .then(([catalogResponse, featuresResponse]) => {
        setCatalog(catalogResponse.data);
        setFeatures(featuresResponse.data.features);
      })
      .catch(() => setError('Unable to load your feature access. Please refresh.'))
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

  const unlockedTools = catalog.filter((tool) => unlocked.has(tool.code));
  const lockedTools = catalog.filter((tool) => !unlocked.has(tool.code));
  const unlockedCount = unlockedTools.length;

  return (
    <div className="page-stack">
      {/* Header */}
      <div className="page-header">
        <div>
          <p className="eyebrow">Feature Access</p>
          <h1 className="page-title">Tools</h1>
          <p className="page-copy">
            {loading
              ? 'Loading your feature access...'
              : `${unlockedCount} of ${catalog.length} tools unlocked. Unlocked tools are verified server-side.`}
          </p>
        </div>
        {!loading && unlockedCount < catalog.length && (
          <div className="header-actions">
            <Link to="/pricing" className="primary-button" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={14} />
              Unlock more tools
            </Link>
          </div>
        )}
      </div>

      {/* Summary strip */}
      {!loading && catalog.length > 0 && (
        <div className="tl-summary">
          <div className="tl-summary-item tl-summary-unlocked">
            <Check size={14} />
            <span><strong>{unlockedCount}</strong> Unlocked</span>
          </div>
          <div className="tl-summary-sep" />
          <div className="tl-summary-item">
            <LockKeyhole size={14} />
            <span><strong>{lockedTools.length}</strong> Locked</span>
          </div>
          <div className="tl-summary-sep" />
          <div className="tl-summary-item">
            <Zap size={14} />
            <span><strong>{catalog.length}</strong> Total</span>
          </div>
        </div>
      )}

      {error && (
        <section className="card" style={{ color: 'var(--danger)', padding: '16px 20px', fontSize: 14 }}>
          {error}
        </section>
      )}

      {/* Unlocked tools */}
      {!loading && unlockedTools.length > 0 && (
        <section>
          <div className="tl-section-label">
            <Check size={12} />
            Unlocked Tools
          </div>
          <div className="tl-grid">
            {unlockedTools.map((tool) => (
              <div key={tool.code} className="tl-card tl-card-unlocked">
                <div className="tl-card-accent" />
                <div className="tl-card-body">
                  <div className="tl-card-top">
                    <div className="tl-avatar tl-avatar-unlocked">
                      <Zap size={16} />
                    </div>
                    <span className="badge badge-success tl-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Check size={10} /> Active
                    </span>
                  </div>
                  <div className="tl-card-name">{tool.name}</div>
                  {tool.description && (
                    <div className="tl-card-desc">{tool.description}</div>
                  )}
                  <div className="tl-card-code">{tool.code}</div>
                  <button
                    className="primary-button tl-run-btn"
                    onClick={() => handleRun(tool.code)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6 }}
                  >
                    <Play size={13} />
                    Run Tool
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Locked tools */}
      {!loading && lockedTools.length > 0 && (
        <section>
          <div className="tl-section-label tl-section-label-locked">
            <LockKeyhole size={12} />
            Locked Tools
            <span className="tl-section-hint">Upgrade your plan to unlock these capabilities</span>
          </div>
          <div className="tl-grid">
            {lockedTools.map((tool) => (
              <div key={tool.code} className="tl-card tl-card-locked">
                <div className="tl-card-body">
                  <div className="tl-card-top">
                    <div className="tl-avatar tl-avatar-locked">
                      <LockKeyhole size={16} />
                    </div>
                    <span className="badge badge-neutral tl-badge">Locked</span>
                  </div>
                  <div className="tl-card-name tl-card-name-locked">{tool.name}</div>
                  {tool.description && (
                    <div className="tl-card-desc">{tool.description}</div>
                  )}
                  <div className="tl-card-code">{tool.code}</div>
                  <Link
                    to="/pricing"
                    className="secondary-button tl-upgrade-btn"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                  >
                    <Sparkles size={13} />
                    Upgrade to Unlock
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {!loading && catalog.length === 0 && !error && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <Zap size={32} style={{ color: 'var(--border)', marginBottom: 12 }} />
          <div style={{ fontWeight: 600, marginBottom: 6 }}>No tools available</div>
          <div style={{ fontSize: 14, color: 'var(--muted)' }}>Check back after packages are configured.</div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="tl-grid">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="tl-card tl-card-skeleton" />
          ))}
        </div>
      )}
    </div>
  );
};

export default Tools;
