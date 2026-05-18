import api from './axios';
import type { Transaction, TransactionStatus } from '../types';

export const getMyTransactions = (status?: TransactionStatus) =>
  api.get<Transaction[]>('/transactions/me', { params: status ? { status } : undefined });
export const getAllTransactions = (status?: TransactionStatus) =>
  api.get<Transaction[]>('/transactions/admin', { params: status ? { status } : undefined });
