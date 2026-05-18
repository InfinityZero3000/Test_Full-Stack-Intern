export interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: 'USER' | 'ADMIN';
  current_credits: number;
  created_at: string;
  updated_at: string;
}

export interface Feature {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category?: string;
  icon?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Package {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  credits: number;
  is_active: boolean;
  features: Feature[];
  created_at: string;
  updated_at: string;
}

export type TransactionStatus = 'PENDING' | 'SUCCESS' | 'FAILED';

export interface Transaction {
  id: string;
  user_id: string;
  package_id: string;
  package_name: string;
  amount: number;
  credits: number;
  status: TransactionStatus;
  payment_method: string;
  payment_ref?: string | null;
  idempotency_key: string;
  created_at: string;
  updated_at: string;
}

export type CreditLogType = 'PURCHASE' | 'USAGE' | 'ADJUSTMENT';

export interface CreditLog {
  id: string;
  transaction_id?: string | null;
  type: CreditLogType;
  amount: number;
  balance_after: number;
  description?: string | null;
  created_at: string;
}

export interface PurchaseResponse {
  transactionId: string;
  status: TransactionStatus;
  creditsAdded: number;
  currentCredits: number;
  unlockedFeatures: string[];
}

export interface DemoAccount {
  label: string;
  email: string;
  password: string;
}
