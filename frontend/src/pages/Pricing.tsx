import { Check, FileText, ImageIcon, Star, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { getPackages } from '../api/packages';
import { purchasePackage } from '../api/credits';
import ConfirmDialog from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { PanelSkeleton } from '../components/Skeleton';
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
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('yearly');
  const yearlyDiscountRate = 0.2;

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

  const maxCredits = useMemo(() => Math.max(...packages.map((item) => item.credits), 0), [packages]);
  const middlePackage = packages[Math.floor(packages.length / 2)];
  const getDisplayPrice = (price: number) =>
    billingCycle === 'yearly' ? Math.round(price * 12 * (1 - yearlyDiscountRate)) : price;
  const getDisplayCredits = (credits: number) =>
    billingCycle === 'yearly' ? credits * 12 : credits;
  const billingSuffix = billingCycle === 'yearly' ? 'yr' : 'mo';
  const creditsSuffix = billingCycle === 'yearly' ? 'yr' : 'mo';
  const planBenefits: Record<string, string[]> = {
    starter: [
      'Standard processing',
      'Personal workspace',
      'Email support',
    ],
    creator: [
      'Commercial usage rights',
      'Faster generation queue',
      'Saved prompt history',
      'Export-ready assets',
    ],
    business: [
      'Priority processing',
      'Team collaboration',
      'Brand presets',
      'Advanced exports',
      'Priority support',
    ],
  };

  return (
    <div className="pricing-page">
      <section className="pricing-stage">
        <div className="pricing-stage-copy">
          <h1>
            Buy credits.
            <span>Unlock powerful features.</span>
          </h1>
          <p>
            Transparent pricing for high-performance AI generation. Scale your creative workflows without limits.
          </p>
        </div>
      </section>

      <section className="billing-toggle-wrap" aria-label="Billing cycle">
        <div className={`billing-toggle billing-toggle-${billingCycle}`}>
          <span className="billing-toggle-indicator" aria-hidden="true" />
          <button
            type="button"
            className={billingCycle === 'monthly' ? 'billing-option billing-option-active' : 'billing-option'}
            onClick={() => setBillingCycle('monthly')}
          >
            Monthly
          </button>
          <button
            type="button"
            className={billingCycle === 'yearly' ? 'billing-option billing-option-active' : 'billing-option'}
            onClick={() => setBillingCycle('yearly')}
          >
            Yearly
            <span>Save 20%</span>
          </button>
        </div>
      </section>

      {loading ? (
        <PanelSkeleton rows={4} />
      ) : packages.length === 0 ? (
        <EmptyState title="No active packages" description="An admin can publish a package from the admin workspace." />
      ) : (
        <section id="plans" className="pricing-grid">
          <article className="pricing-plan pricing-plan-free">
            <div>
              <h2>Free</h2>
              <div className="pricing-plan-price">
                <strong>0</strong>
                <span>VND/{billingSuffix}</span>
              </div>
              <p className="pricing-plan-meta">
                {formatNumber(getDisplayCredits(100))} credits / {creditsSuffix}
              </p>
            </div>
            <ul>
              <li><Check size={18} /> Basic generation tools</li>
              <li><Check size={18} /> Standard processing</li>
              <li><Check size={18} /> Personal workspace</li>
              <li><Check size={18} /> Community support</li>
              <li className="pricing-plan-muted">No commercial rights</li>
            </ul>
            <button type="button" className="secondary-button pricing-plan-button" disabled>
              Current plan
            </button>
          </article>

          {packages.map((item) => (
            <article
              className={[
                'pricing-plan',
                item.id === middlePackage?.id ? 'pricing-plan-featured' : '',
                item.credits === maxCredits ? 'pricing-plan-premium' : '',
              ].filter(Boolean).join(' ')}
              key={item.id}
            >
              {item.name.toLowerCase() === 'starter' ? (
                <span className="pricing-plan-tag">Best value</span>
              ) : item.id === middlePackage?.id ? (
                <span className="pricing-plan-ribbon">Most popular</span>
              ) : null}
              <div>
                <h2>{item.name}</h2>
                <div className="pricing-plan-price">
                  <strong>{formatNumber(getDisplayPrice(item.price) / 1000)}k</strong>
                  <span>VND/{billingSuffix}</span>
                </div>
                <p className="pricing-plan-meta">
                  {formatNumber(getDisplayCredits(item.credits))} credits / {creditsSuffix}
                </p>
              </div>
              <ul>
                {item.features.map((feature) => (
                  <li key={feature.id}>
                    {item.id === middlePackage?.id && feature === item.features[0] ? <Star size={18} /> : <Check size={18} />}
                    {feature.name}
                  </li>
                ))}
                {(planBenefits[item.name.toLowerCase()] ?? []).map((benefit) => (
                  <li key={benefit}>
                    <Check size={18} />
                    {benefit}
                  </li>
                ))}
              </ul>
              <button
                className={item.id === middlePackage?.id ? 'primary-button pricing-plan-button' : 'secondary-button pricing-plan-button'}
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
            </article>
          ))}
        </section>
      )}

      <section className="credits-work">
        <h2>How credits work</h2>
        <div className="credits-work-panel">
          <div>
            <ImageIcon size={21} />
            <span>Image generation</span>
            <strong>10 credits</strong>
          </div>
          <div>
            <FileText size={21} />
            <span>Text processing</span>
            <strong>2 credits</strong>
          </div>
          <div>
            <Zap size={21} />
            <span>Upscaling</span>
            <strong>5 credits</strong>
          </div>
        </div>
      </section>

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
              <strong>{formatCurrency(getDisplayPrice(selectedPackage.price))}</strong>
            </div>
            <div>
              <span className="muted">Credits</span>
              <strong>{formatNumber(getDisplayCredits(selectedPackage.credits))}</strong>
            </div>
            <div>
              <span className="muted">Billing cycle</span>
              <strong>{billingCycle === 'yearly' ? 'Yearly (save 20%)' : 'Monthly'}</strong>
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
