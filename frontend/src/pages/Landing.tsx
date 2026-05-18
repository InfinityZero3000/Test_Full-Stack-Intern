import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, WalletCards } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPackages } from '../api/packages';
import { EmptyState } from '../components/EmptyState';
import { PanelSkeleton } from '../components/Skeleton';
import type { Package } from '../types';
import { formatCurrency, formatNumber } from '../lib/format';

const Landing = () => {
  const [packages, setPackages] = useState<Package[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void getPackages()
      .then((response) => setPackages(response.data))
      .finally(() => setLoading(false));
  }, []);

  const featuredPackage = useMemo(
    () => packages.reduce<Package | null>((best, item) => (!best || item.credits > best.credits ? item : best), null),
    [packages],
  );

  return (
    <div className="landing-stack">
      <section className="landing-hero">
        <div className="landing-copy">
          <p className="eyebrow">Credit management for SaaS teams</p>
          <h1>Buy credits. Unlock useful features. Keep billing legible.</h1>
          <p>
            CreditFlow connects package purchases, unlocked tools, and transaction history in one calm workspace backed by real APIs.
          </p>
          <div className="landing-actions">
            <Link to="/pricing" className="primary-button">
              View pricing
              <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="secondary-button">
              Create account
            </Link>
          </div>
        </div>

        <div className="landing-spotlight card">
          <span className="badge badge-success">Live package catalog</span>
          {featuredPackage ? (
            <>
              <div>
                <p className="eyebrow">{featuredPackage.name}</p>
                <div className="spotlight-credits">{formatNumber(featuredPackage.credits)}</div>
                <p className="page-copy">credits available in the highest active package</p>
              </div>
              <div className="spotlight-price">{formatCurrency(featuredPackage.price)}</div>
              <div className="feature-list">
                {featuredPackage.features.map((feature) => (
                  <span className="badge badge-neutral" key={feature.id}>{feature.name}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="page-copy">Packages will appear here once an admin publishes them.</p>
          )}
        </div>
      </section>

      <section className="grid-3">
        <article className="card benefit-card">
          <WalletCards size={22} />
          <h2>Transparent pricing</h2>
          <p className="page-copy">Package data comes straight from the backend catalog, so pricing stays consistent everywhere.</p>
        </article>
        <article className="card benefit-card">
          <Sparkles size={22} />
          <h2>Feature unlocks</h2>
          <p className="page-copy">Each purchase unlocks only the tools assigned to that package.</p>
        </article>
        <article className="card benefit-card">
          <ShieldCheck size={22} />
          <h2>Auditable history</h2>
          <p className="page-copy">Transactions and credit logs stay visible after every purchase.</p>
        </article>
      </section>

      <section className="page-stack">
        <div className="page-header">
          <div>
            <p className="eyebrow">Pricing preview</p>
            <h2 className="section-title">Choose from active packages</h2>
          </div>
          <Link to="/pricing" className="text-link">Compare packages</Link>
        </div>

        {loading ? (
          <div className="grid-3">
            <PanelSkeleton rows={4} />
            <PanelSkeleton rows={4} />
            <PanelSkeleton rows={4} />
          </div>
        ) : packages.length === 0 ? (
          <EmptyState title="No active packages yet" description="An admin can publish packages from the admin workspace." />
        ) : (
          <div className="grid-3">
            {packages.slice(0, 3).map((item) => (
              <article className="card package-preview-card" key={item.id}>
                <div>
                  <p className="eyebrow">{formatNumber(item.credits)} credits</p>
                  <h2>{item.name}</h2>
                  <p className="page-copy">{item.description}</p>
                </div>
                <strong>{formatCurrency(item.price)}</strong>
                <ul className="landing-checklist">
                  {item.features.slice(0, 3).map((feature) => (
                    <li key={feature.id}>
                      <CheckCircle2 size={16} />
                      {feature.name}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Landing;
