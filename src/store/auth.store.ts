import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';


export type UserRole = 'LESSOR' | 'LESSEE';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface AuthState {
  user: User | null;
  token: string | null;
  login: (user: User, token: string) => void;
  lessorSignup: (payload: any) => Promise<void>;
  logout: () => void;

  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: (user, token) => set({ user, token }),
      lessorSignup: async (payload) => {
        const response = await api.post('/auth/lessor/signup', payload);
        const { user, token } = response.data.data;
        set({ user, token });
      },
      logout: () => {

        set({ user: null, token: null });
        localStorage.removeItem('auth-storage');
      },
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
