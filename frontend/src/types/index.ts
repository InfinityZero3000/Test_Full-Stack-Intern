export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'USER' | 'ADMIN';
  current_credits: number;
}

export interface Package {
  id: string;
  name: string;
  description: string;
  price: number;
  credits: number;
  is_active: boolean;
  features: Feature[];
}

export interface Feature {
  id: string;
  code: string;
  name: string;
}

export interface Transaction {
  id: string;
  package_id: string;
  amount: number;
  credits: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  created_at: string;
}
