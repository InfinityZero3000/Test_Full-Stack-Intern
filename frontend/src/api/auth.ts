import api from './axios';

export const loginRequest = async (email: string, password: string) => {
  const body = new URLSearchParams();
  body.set('username', email);
  body.set('password', password);
  return api.post<{ access_token: string; token_type: string }>('/auth/login', body, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
};
