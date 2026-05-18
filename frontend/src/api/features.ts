import api from './axios';
import type { Feature } from '../types';

export const getFeatures = () => api.get<Feature[]>('/features/');
export const createFeature = (payload: { code: string; name: string; description?: string; category?: string; icon?: string }) =>
  api.post<Feature>('/features/', payload);
export const updateFeature = (id: string, payload: { code: string; name: string; description?: string; category?: string; icon?: string }) =>
  api.patch<Feature>(`/features/${id}`, payload);
export const deleteFeature = (id: string) =>
  api.delete(`/features/${id}`);
