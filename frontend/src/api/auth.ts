import api from './axios';
import type { DemoAccount } from '../types';

export const loginRequest = async (email: string, password: string) => {
  const body = new URLSearchParams();
  body.set('username', email);
  body.set('password', password);
  return api.post<{ access_token: string; token_type: string }>('/auth/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
};

export const getDemoAccounts = () => api.get<DemoAccount[]>('/auth/demo-accounts');
