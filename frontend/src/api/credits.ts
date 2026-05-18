import api from './axios';
import type { CreditLog, PurchaseResponse } from '../types';

export const purchasePackage = (packageId: string, idempotencyKey: string) =>
  api.post<PurchaseResponse>('/credits/purchase', { packageId, idempotencyKey });
export const getCreditLogs = () => api.get<CreditLog[]>('/credits/logs');
