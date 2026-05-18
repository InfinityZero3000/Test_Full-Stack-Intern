import api from './axios';
import type { Feature } from '../types';

export const getToolCatalog = () => api.get<Feature[]>('/tools/catalog');

export const runTool = (code: string) => {
  switch (code) {
    case 'BASIC_CHAT':
      return api.post<{ message: string }>('/tools/basic-chat');
    case 'IMAGE_GENERATION':
      return api.post<{ message: string }>('/tools/generate-image');
    case 'AUTO_POST':
      return api.post<{ message: string }>('/tools/auto-post');
    case 'ADVANCED_ANALYTICS':
      return api.get<{ message: string }>('/tools/analytics');
    default:
      throw new Error('Unsupported tool');
  }
};
