import { create } from 'zustand';
import api from '../utils/api';

export interface AnalyticsOverview {
  revenueThisMonth: number;
  revenueLastMonth: number;
  revenueGrowthPercent: number;
  totalActiveContracts: number;
  totalProperties: number;
  totalTenants: number;
  overdueCount: number;
  upcomingNextMonthDues: number;
  occupancyRatePercent: number;
  monthlyRevenue: Array<{ month: string, total: number }>;
  arrearsByMonth: Array<{ month: string, count: number }>;
  topPayingTenants: Array<{ tenantName: string, totalPaid: number }>;
  methodBreakdown: Array<{ method: string, count: number }>;
}

interface AnalyticsState {
  data: AnalyticsOverview | null;
  loading: boolean;
  fetchAnalytics: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set) => ({
  data: null,
  loading: false,
  fetchAnalytics: async () => {
    set({ loading: true });
    try {
      const response = await api.get('/analytics/overview');
      set({ data: response.data.data, loading: false });
    } catch (err) {
      console.error('Failed to fetch analytics', err);
      set({ loading: false });
    }
  },
}));
