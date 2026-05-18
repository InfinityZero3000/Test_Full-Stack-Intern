import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { getPackages } from '../api/packages';
import { purchasePackage } from '../api/credits';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/ui';
import { useAuth } from '../hooks/useAuth';
import type { Package } from '../types';
import { formatCurrency, formatNumber } from '../lib/format';
import { getApiErrorMessage } from '../lib/errors';

const Pricing = () => {
  const { user, refetchUser } = useAuth();
  const navigate = useNavigate();
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    void getPackages()
      .then((response) => setPackages(response.data))
      .finally(() => setLoading(false));
  }, []);

  const handlePurchase = async () => {
    if (!selectedPackage) return;
    setPurchasing(true);
    try {
      const response = await purchasePackage(selectedPackage.id, crypto.randomUUID());
      await refetchUser();
      toast.success(`Purchased ${response.data.creditsAdded} credits`);
      setSelectedPackage(null);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, 'Purchase failed'));
    } finally {
      setPurchasing(false);
    }
  };

  return (
    <div className="page-stack">
      <section className="pricing-hero card">
        <PageHeader
          eyebrow="Pricing"
          title="Choose the credit package that matches your workload"
          description="Every purchase uses backend package data, creates a real transaction, and unlocks the attached features."
        />
        <div className="pricing-facts">
          <span>No hidden fees</span>
          <span>Mock payment only</span>
          <span>Instant unlocks</span>
        </div>
      </section>

      {loading ? (
        <section className="card">Loading packages...</section>
      ) : packages.length === 0 ? (
        <EmptyState title="No active packages" description="An admin can publish a package from the admin workspace." />
      ) : (
        <div className="grid-3 pricing-grid">
          {packages.map((item) => (
            <section className={`card package-card ${item.credits === Math.max(...packages.map((entry) => entry.credits)) ? 'package-card-featured' : ''}`} key={item.id}>
              <div>
                <p className="eyebrow">{formatNumber(item.credits)} credits</p>
                <h2>{item.name}</h2>
                <p className="page-copy">{item.description}</p>
              </div>
              <div className="package-price">{formatCurrency(item.price)}</div>
              <div className="feature-list">
                {item.features.map((feature) => (
                  <span className="badge badge-neutral" key={feature.id}>{feature.name}</span>
                ))}
              </div>
              <div className="package-divider" />
              <p className="page-copy">{item.features.length} unlocked feature{item.features.length === 1 ? '' : 's'} included</p>
              <button
                className="primary-button"
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  setSelectedPackage(item);
                }}
              >
                {user ? 'Buy package' : 'Sign in to buy'}
              </button>
            </section>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(selectedPackage)}
        title="Confirm purchase"
        description="Review the package before the backend creates the transaction."
        confirmLabel="Confirm purchase"
        busy={purchasing}
        onCancel={() => setSelectedPackage(null)}
        onConfirm={handlePurchase}
      >
        {selectedPackage && (
          <div className="purchase-summary">
            <div>
              <span className="muted">Selected package</span>
              <strong>{selectedPackage.name}</strong>
            </div>
            <div>
              <span className="muted">Price</span>
              <strong>{formatCurrency(selectedPackage.price)}</strong>
            </div>
            <div>
              <span className="muted">Credits</span>
              <strong>{formatNumber(selectedPackage.credits)}</strong>
            </div>
            <div className="payment-method-row">
              <span className="badge badge-neutral">Mock payment</span>
              <span className="page-copy">Sandbox environment</span>
            </div>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
};

export default Pricing;
