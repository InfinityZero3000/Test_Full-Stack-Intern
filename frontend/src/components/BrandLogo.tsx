import { Wallet } from 'lucide-react';

type BrandLogoProps = {
  subtitle?: string;
  light?: boolean;
};

const BrandLogo = ({ subtitle, light = false }: BrandLogoProps) => (
  <span className={`brand-logo ${light ? 'brand-logo-light' : ''}`}>
    <span className="brand-icon" aria-hidden="true">
      <Wallet size={20} />
    </span>
    <span className="brand-copy">
      <strong>CreditFlow</strong>
      {subtitle && <small>{subtitle}</small>}
    </span>
  </span>
);

export default BrandLogo;
