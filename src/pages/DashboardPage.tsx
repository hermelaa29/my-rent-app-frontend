import React, { useEffect } from 'react';
import { useAuthStore } from '../store/auth.store';
import { useAnalyticsStore } from '../store/analytics.store';
import { useContractStore } from '../store/contract.store';
import { Link } from 'react-router-dom';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const { data: analytics, loading: analyticsLoading, fetchAnalytics } = useAnalyticsStore();
  const { contracts, loading: contractsLoading, fetchContracts } = useContractStore();

  useEffect(() => {
    if (user?.role === 'LESSOR') {
      fetchAnalytics();
    }
    fetchContracts();
  }, [user?.role, fetchAnalytics, fetchContracts]);

  const loading = analyticsLoading || contractsLoading;

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
    </div>
  );

  if (user?.role === 'LESSEE') {
    const activeContract = contracts.find(c => c.status === 'ACTIVE');
    return (
      <div className="space-y-8 p-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome, {user.name}</h2>
          <p className="text-gray-600">Here's an overview of your current rental status.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Current Lease</p>
              {activeContract ? (
                <>
                  <h3 className="text-2xl font-bold text-gray-900">{activeContract.property?.title}</h3>
                  <p className="text-gray-500 mt-1">{activeContract.property?.location}</p>
                  <div className="mt-6 p-4 bg-gray-50 rounded-xl">
                    <p className="text-sm font-medium text-gray-600">Next Due Date</p>
                    <p className="text-lg font-bold text-black">
                      Day {activeContract.reminderDay} of {new Date().toLocaleString('default', { month: 'long' })}
                    </p>
                  </div>
                </>
              ) : (
                <p className="text-gray-500 italic">No active lease found.</p>
              )}
            </div>
            {activeContract && (
              <Link to="/my-contract" className="mt-8 block text-center py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all">
                View Contract Details
              </Link>
            )}
          </div>

          <div className="bg-black text-white p-8 rounded-2xl shadow-xl flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Quick Actions</p>
              <div className="space-y-3">
                <Link to="/payments" className="block w-full py-3 px-4 bg-white/10 hover:bg-white/20 rounded-xl transition-all font-medium border border-white/5 text-sm">
                  View Payment History
                </Link>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-white/10">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${activeContract ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                {activeContract ? 'Active Lease' : 'No Active Lease'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600">Welcome back, Daniel. Here is your business overview.</p>
      </div>
      
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-500 mb-1">Overdue Payments</p>
            <p className={`text-3xl font-bold ${analytics.overdueCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>{analytics.overdueCount}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-500 mb-1">Active Contracts</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.totalActiveContracts}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-500 mb-1">Total Properties</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.totalProperties}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-500 mb-1">Total Tenants</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.totalTenants}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-sm font-medium text-gray-500 mb-1">Upcoming Payments (Next Month)</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.upcomingNextMonthDues}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-900">Recent Contracts</h3>
          <Link to="/contracts" className="text-sm text-gray-500 hover:text-black font-medium">View all</Link>
        </div>
        <div className="overflow-x-auto">
          {contracts.length === 0 ? (
            <div className="p-10 text-center text-gray-500">No contracts found.</div>
          ) : (
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Property</th>
                  <th className="px-6 py-3">Tenant</th>
                  <th className="px-6 py-3">Rent</th>
                  <th className="px-6 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {contracts.slice(0, 5).map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{c.property?.title}</td>
                    <td className="px-6 py-4 text-gray-600">{c.lessee?.name}</td>
                    <td className="px-6 py-4 font-bold">${c.rentAmount.toLocaleString()}</td>
                    <td className="px-6 py-4 text-gray-500">{new Date(c.startDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
