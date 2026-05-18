import api from './axios';
import type { Package } from '../types';

export const getPackages = () => api.get<Package[]>('/packages/');
export const getAdminPackages = () => api.get<Package[]>('/packages/admin');
export const createPackage = (payload: {
  name: string;
  description?: string;
  price: number;
  credits: number;
  is_active: boolean;
  feature_ids: string[];
}) => api.post<Package>('/packages/', payload);
export const updatePackage = (id: string, payload: Partial<{
  name: string;
  description?: string;
  price: number;
  credits: number;
  is_active: boolean;
  feature_ids: string[];
}>) => api.patch<Package>(`/packages/${id}`, payload);
export const disablePackage = (id: string) => api.delete(`/packages/${id}`);
