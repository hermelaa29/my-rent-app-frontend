import { create } from 'zustand';
import api from '../utils/api';

export interface Payment {
  id: string;
  amount: number;
  method: 'CASH' | 'CHAPA' | 'OTHER';
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'LATE' | 'PAID';

  month: number;
  year: number;
  contractId: string;
  userId: string;
  createdAt: string;
  payer: any;
  contract: any;
  proofImageURL?: string;
}

export interface PaymentSummary {
  totalPaid: number;
  totalUnpaid: number;
  overdueCount: number;
  upcomingDueCount: number;
}

interface PaymentState {
  payments: Payment[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  } | null;
  contractPayments: Payment[];
  summary: PaymentSummary | null;
  loading: boolean;
  error: string | null;
  fetchPaymentsForContract: (contractId: string) => Promise<void>;
  fetchLessorPayments: (page?: number, limit?: number) => Promise<void>;
  fetchSummary: () => Promise<void>;
  createPayment: (payload: any) => Promise<void>;
  initChapaPayment: (payload: any) => Promise<string>;
  approvePayment: (paymentId: string) => Promise<void>;

  rejectPayment: (paymentId: string) => Promise<void>;
}

export const usePaymentStore = create<PaymentState>((set) => ({
  payments: [],
  pagination: null,
  contractPayments: [],
  summary: null,
  loading: false,
  error: null,
  fetchPaymentsForContract: async (contractId: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/payments/contract/${contractId}`);
      set({ contractPayments: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch contract payments', loading: false });
    }
  },
  fetchLessorPayments: async (page = 1, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/payments?page=${page}&limit=${limit}`);
      const { items, ...pagination } = response.data.data;
      set({ payments: items, pagination, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch payments', loading: false });
    }
  },
  fetchSummary: async () => {
    try {
      const response = await api.get('/payments/summary');
      set({ summary: response.data.data });
    } catch (err) {
      console.error('Failed to fetch summary', err);
    }
  },
  createPayment: async (payload: any) => {
    set({ loading: true, error: null });
    try {
      await api.post('/payments', payload);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to create payment', loading: false });
      throw err;
    }
  },
  initChapaPayment: async (payload: any) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/payments/chapa/init', payload);
      set({ loading: false });
      return response.data.data.checkoutUrl;
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'Failed to initialize Chapa payment';
      set({ error: message, loading: false });
      throw err;
    }
  },

  approvePayment: async (paymentId: string) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/payments/${paymentId}/approve`);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to approve payment', loading: false });
      throw err;
    }
  },
  rejectPayment: async (paymentId: string) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/payments/${paymentId}/reject`);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to reject payment', loading: false });
      throw err;
    }
  }
}));
