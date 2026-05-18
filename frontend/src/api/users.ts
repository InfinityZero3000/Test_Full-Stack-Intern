import api from './axios';
import type { Feature, User } from '../types';

export const getCurrentUser = () => api.get<User>('/users/me');
export const getCurrentUserFeatures = () => api.get<{ features: Feature[] }>('/users/me/features');
