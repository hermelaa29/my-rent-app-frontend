import { create } from 'zustand';
import api from '../utils/api';

export interface NotificationItem {
  paymentId: string;
  tenantName: string;
  propertyName: string;
  dueDate?: string;
  daysLate?: number;
  amountDue?: number;
}

interface NotificationState {
  upcoming: NotificationItem[];
  overdue: NotificationItem[];
  loading: boolean;
  fetchNotifications: () => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  upcoming: [],
  overdue: [],
  loading: false,
  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/notifications');
      set({ 
        upcoming: response.data.data.upcoming, 
        overdue: response.data.data.overdue, 
        loading: false 
      });
    } catch (err) {
      console.error('Failed to fetch notifications', err);
      set({ loading: false });
    }
  },
}));
