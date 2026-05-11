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
      <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-200 border-t-black"></div>
    </div>
  );

  if (user?.role === 'LESSEE') {
    const activeContract = contracts.find(c => c.status === 'ACTIVE');
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Welcome, {user.name}</h1>
            <p className="text-gray-500 mt-1 font-medium">Here's an overview of your current rental status.</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          <div className="md:col-span-3 card p-8 flex flex-col justify-between min-h-[300px]">
            <div>
              <div className="flex items-center gap-2 mb-6">
                <span className="p-2 bg-gray-100 rounded-lg text-lg">🏠</span>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Current Lease</p>
              </div>
              {activeContract ? (
                <>
                  <h3 className="text-3xl font-black text-gray-900 leading-tight">{activeContract.property?.title}</h3>
                  <div className="flex items-center gap-2 text-gray-500 mt-3 font-medium">
                    <span className="text-sm">📍 {activeContract.property?.location}</span>
                  </div>
                  <div className="mt-8 p-6 bg-gray-50 rounded-2xl border border-gray-100/50">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Next Payment</p>
                        <p className="text-xl font-black text-black">
                          Day {activeContract.reminderDay}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Amount Due</p>
                        <p className="text-xl font-black text-black">${activeContract.rentAmount.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-10 text-center">
                  <p className="text-gray-400 italic font-medium">No active lease found at this time.</p>
                </div>
              )}
            </div>
            {activeContract && (
              <Link to="/my-contract" className="btn-primary mt-8 text-center flex items-center justify-center gap-2">
                View Contract Details <span>→</span>
              </Link>
            )}
          </div>

          <div className="md:col-span-2 bg-black text-white p-8 rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden relative group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            </div>
            <div className="relative z-10">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-8">Quick Actions</p>
              <div className="space-y-4">
                <Link to="/payments" className="block w-full py-4 px-6 bg-white/10 hover:bg-white/20 rounded-2xl transition-all font-bold border border-white/5 text-sm flex items-center justify-between group/link">
                  <span>View Payment History</span>
                  <span className="group-hover/link:translate-x-1 transition-transform">→</span>
                </Link>
                <button className="block w-full py-4 px-6 bg-white/5 hover:bg-white/10 rounded-2xl transition-all font-bold border border-white/5 text-sm text-left opacity-50 cursor-not-allowed">
                  Submit Maintenance Request
                </button>
              </div>
            </div>
            <div className="mt-12 pt-8 border-t border-white/10 relative z-10">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3">Status</p>
              <div className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full animate-pulse ${activeContract ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                <span className="text-sm font-bold tracking-tight">
                  {activeContract ? 'Active & Verified' : 'Awaiting Contract'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Welcome back, {user?.name?.split(' ')[0]}</h1>

          <p className="text-gray-500 mt-2 font-medium flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            System is operational • {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/properties" className="btn-secondary text-sm">Manage Properties</Link>
          <button className="btn-primary text-sm">+ Add Tenant</button>
        </div>
      </header>
      
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
          <div className="card p-6 border-l-4 border-l-red-500 group">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Overdue Payments</p>
            <p className={`text-4xl font-black transition-transform group-hover:scale-105 duration-300 ${analytics.overdueCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>{analytics.overdueCount}</p>
          </div>
          <div className="card p-6 border-l-4 border-l-black group">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Active Contracts</p>
            <p className="text-4xl font-black group-hover:scale-105 duration-300 text-gray-900">{analytics.totalActiveContracts}</p>
          </div>
          <div className="card p-6 group">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Properties</p>
            <p className="text-4xl font-black group-hover:scale-105 duration-300 text-gray-900">{analytics.totalProperties}</p>
          </div>
          <div className="card p-6 group">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Total Tenants</p>
            <p className="text-4xl font-black group-hover:scale-105 duration-300 text-gray-900">{analytics.totalTenants}</p>
          </div>
          <div className="card p-6 group bg-gray-50/50">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Upcoming (30d)</p>
            <p className="text-4xl font-black group-hover:scale-105 duration-300 text-gray-900">{analytics.upcomingNextMonthDues}</p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="px-8 py-6 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-black text-gray-900">Recent Contracts</h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Latest 5 active or pending lease agreements</p>
          </div>
          <Link to="/contracts" className="text-xs font-bold text-gray-400 hover:text-black uppercase tracking-widest transition-colors">View All Contracts →</Link>
        </div>
        <div className="overflow-x-auto">
          {contracts.length === 0 ? (
            <div className="p-16 text-center">
              <div className="text-4xl mb-4">📄</div>
              <p className="text-gray-400 font-medium">No contracts found in the system.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                  <th className="px-8 py-4">Property</th>
                  <th className="px-8 py-4">Tenant</th>
                  <th className="px-8 py-4">Rent</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4 text-right">Start Date</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {contracts.slice(0, 5).map((c) => (
                  <tr key={c.id} className="group hover:bg-gray-50/80 transition-colors border-t border-gray-50">
                    <td className="px-8 py-5">
                      <p className="font-bold text-gray-900 group-hover:text-black transition-colors">{c.property?.title}</p>
                      <p className="text-[11px] text-gray-500 mt-0.5">{c.property?.location}</p>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500">
                          {c.lessee?.name.charAt(0)}
                        </div>
                        <span className="font-medium text-gray-700">{c.lessee?.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="font-black text-gray-900">${c.rentAmount.toLocaleString()}</span>
                      <span className="text-[10px] text-gray-400 font-bold ml-1 uppercase">/mo</span>
                    </td>
                    <td className="px-8 py-5">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${
                        c.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-right font-medium text-gray-500">
                      {new Date(c.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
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
