import { create } from 'zustand';
import api from '../utils/api';

export interface Tenant {
  id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  isVerified: boolean;
  address?: string;
  passportInfo?: string;
  photoUrl?: string;
  createdAt: string;
  contractsAsLessee: {
    id: string;
    status: string;
    rentAmount: number;
    startDate: string;
    endDate?: string;
    property?: { id: string; title: string };
  }[];
}

interface TenantState {
  tenants: Tenant[];
  loading: boolean;
  error: string | null;
  fetchTenants: () => Promise<void>;
  getTenantById: (id: string) => Promise<Tenant | null>;
  createTenant: (payload: any) => Promise<any>;
  deleteTenant: (id: string) => Promise<void>;
}

export const useTenantStore = create<TenantState>((set, get) => ({
  tenants: [],
  loading: false,
  error: null,

  fetchTenants: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/users/tenants');
      set({ tenants: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.error?.message || 'Failed to fetch tenants', loading: false });
    }
  },

  getTenantById: async (id: string) => {
    try {
      const response = await api.get(`/users/tenants/${id}`);
      return response.data.data;
    } catch (err: any) {
      console.error('Failed to fetch tenant', err);
      return null;
    }
  },

  createTenant: async (payload: any) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/users/tenants', payload);
      set({ loading: false });
      return response.data.data;
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'Failed to create tenant';
      set({ error: message, loading: false });
      throw err;
    }
  },

  deleteTenant: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/users/tenants/${id}`);
      // Remove from local state immediately
      set((state) => ({
        tenants: state.tenants.filter((t) => t.id !== id),
        loading: false,
      }));
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'Failed to delete tenant';
      set({ error: message, loading: false });
      throw err;
    }
  },
}));
