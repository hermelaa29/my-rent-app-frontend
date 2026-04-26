import { create } from 'zustand';
import api from '../utils/api';

export interface Contract {
  id: string;
  propertyId: string;
  lessorId: string;
  lesseeId: string;
  rentAmount: number;
  startDate: string;
  endDate: string | null;
  reminderDay: number;
  status: 'ACTIVE' | 'ENDED' | 'ARCHIVED';
  property: any;
  lessor: any;
  lessee: any;
  payments: any[];
}

interface ContractState {
  contracts: Contract[];
  activeContracts: Contract[];
  selectedContract: Contract | null;
  loading: boolean;
  error: string | null;
  fetchContracts: () => Promise<void>;
  fetchActiveContracts: () => Promise<void>;
  fetchContractById: (id: string) => Promise<void>;
  endContract: (id: string) => Promise<void>;
  renewContract: (id: string, payload: any) => Promise<void>;
  archiveContract: (id: string) => Promise<void>;
}

export const useContractStore = create<ContractState>((set) => ({
  contracts: [],
  activeContracts: [],
  selectedContract: null,
  loading: false,
  error: null,
  fetchContracts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/contracts');
      set({ contracts: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch contracts', loading: false });
    }
  },
  fetchActiveContracts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/contracts/active');
      set({ activeContracts: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch active contracts', loading: false });
    }
  },
  fetchContractById: async (id: string) => {
    set({ loading: true, error: null, selectedContract: null });
    try {
      const response = await api.get(`/contracts/${id}`);
      set({ selectedContract: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch contract', loading: false });
    }
  },
  endContract: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/contracts/${id}/end`);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to end contract', loading: false });
      throw err;
    }
  },
  renewContract: async (id: string, payload: any) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/contracts/${id}/renew`, payload);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to renew contract', loading: false });
      throw err;
    }
  },
  archiveContract: async (id: string) => {
    set({ loading: true, error: null });
    try {
      await api.patch(`/contracts/${id}/archive`);
      set({ loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to archive contract', loading: false });
      throw err;
    }
  }
}));
