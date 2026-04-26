import { create } from 'zustand';
import api from '../utils/api';

export interface Property {
  id: string;
  title: string;
  description: string | null;
  location: string;
  price: number;
  isAvailable: boolean;
  lessorId: string;
  createdAt: string;
  updatedAt: string;
}

interface PropertyState {
  properties: Property[];
  loading: boolean;
  error: string | null;
  fetchProperties: () => Promise<void>;
  addProperty: (property: { title: string; description?: string | null; location: string; price: number }) => Promise<void>;
  updateProperty: (id: string, property: Partial<{ title: string; description?: string | null; location: string; price: number }>) => Promise<void>;
  toggleAvailability: (id: string) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
}

export const usePropertyStore = create<PropertyState>((set) => ({
  properties: [],
  loading: false,
  error: null,
  fetchProperties: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/properties');
      set({ properties: response.data.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to fetch properties', loading: false });
    }
  },
  addProperty: async (property) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/properties', property);
      set((state) => ({
        properties: [response.data.data, ...state.properties],
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to add property', loading: false });
      throw err;
    }
  },
  updateProperty: async (id, property) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/properties/${id}`, property);
      set((state) => ({
        properties: state.properties.map((p) => (p.id === id ? response.data.data : p)),
        loading: false,
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to update property', loading: false });
      throw err;
    }
  },
  toggleAvailability: async (id) => {
    try {
      const response = await api.patch(`/properties/${id}/toggle`);
      set((state) => ({
        properties: state.properties.map((p) => (p.id === id ? response.data.data : p)),
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to toggle availability' });
    }
  },
  deleteProperty: async (id) => {
    try {
      await api.delete(`/properties/${id}`);
      set((state) => ({
        properties: state.properties.filter((p) => p.id !== id),
      }));
    } catch (err: any) {
      set({ error: err.response?.data?.message || 'Failed to delete property' });
      throw err;
    }
  },
}));
