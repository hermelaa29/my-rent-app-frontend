import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTenantStore } from '../store/tenant.store';

const TenantsListPage: React.FC = () => {
  const { tenants, loading, error, fetchTenants, deleteTenant } = useTenantStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    fetchTenants();
  }, [fetchTenants]);

  const filteredTenants = tenants.filter(t =>
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string, name: string) => {
    const confirmed = window.confirm(`Are you sure you want to delete tenant "${name}"?\n\nThis cannot be undone.`);
    if (!confirmed) return;

    setDeletingId(id);
    setDeleteError(null);
    try {
      await deleteTenant(id);
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'Failed to delete tenant';
      setDeleteError(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Tenants Directory</h1>
          <p className="text-gray-500 mt-1 font-medium">Manage and monitor all registered tenants.</p>
        </div>
        <Link to="/tenants/new" className="btn-primary flex items-center gap-2">
          <span>+</span> Add New Tenant
        </Link>
      </header>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full max-w-md">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-11"
          />
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-2xl border border-red-100 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          {error}
        </div>
      )}
      {deleteError && (
        <div className="bg-orange-50 text-orange-700 p-4 rounded-2xl border border-orange-100 text-sm font-medium animate-in fade-in slide-in-from-top-2">
          ⚠️ {deleteError}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="card p-6 h-48 animate-pulse bg-gray-50" />
          ))}
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden lg:block card">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                    <th className="px-8 py-4">Name & Contact</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4">Verification</th>
                    <th className="px-8 py-4">Leases</th>
                    <th className="px-8 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {filteredTenants.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-8 py-20 text-center">
                        <p className="text-gray-400 font-medium italic">No tenants found matching your search.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredTenants.map((tenant) => {
                      const hasActiveContract = tenant.contractsAsLessee?.some(c => c.status === 'ACTIVE');
                      const isDeleting = deletingId === tenant.id;

                      return (
                        <tr key={tenant.id} className="group hover:bg-gray-50/80 transition-colors border-t border-gray-50">
                          <td className="px-8 py-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-bold shadow-sm">
                                {tenant.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-gray-900">{tenant.name}</p>
                                <p className="text-[11px] text-gray-500 font-medium">{tenant.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${
                              tenant.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                            }`}>
                              {tenant.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${
                              tenant.isVerified ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {tenant.isVerified ? 'Verified' : 'Pending'}
                            </span>
                          </td>
                          <td className="px-8 py-5">
                            <span className="font-bold text-gray-900">{tenant.contractsAsLessee?.length || 0}</span>
                            {hasActiveContract && <span className="ml-2 w-2 h-2 rounded-full bg-green-500 inline-block" title="Has active lease"></span>}
                          </td>
                          <td className="px-8 py-5">
                            <div className="flex items-center justify-end gap-4">
                              <Link to={`/tenants/${tenant.id}`} className="text-xs font-bold text-black hover:underline uppercase tracking-wider transition-all">Details</Link>
                              <button 
                                onClick={() => handleDelete(tenant.id, tenant.name)}
                                disabled={isDeleting || hasActiveContract}
                                className="text-xs font-bold text-red-500 hover:text-red-700 uppercase tracking-wider disabled:opacity-20 transition-colors"
                              >
                                {isDeleting ? '...' : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile/Tablet Card View */}
          <div className="lg:hidden grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredTenants.map((tenant) => {
              const hasActiveContract = tenant.contractsAsLessee?.some(c => c.status === 'ACTIVE');
              return (
                <div key={tenant.id} className="card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-black text-white flex items-center justify-center font-bold text-xl">
                          {tenant.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900">{tenant.name}</h3>
                          <p className="text-xs text-gray-500 font-medium">{tenant.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${tenant.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {tenant.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${tenant.isVerified ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {tenant.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm font-medium text-gray-600 mt-6">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-bold text-gray-400 uppercase">Leases</span>
                        <span className="text-gray-900 font-bold">{tenant.contractsAsLessee?.length || 0} Total</span>
                      </div>
                      {hasActiveContract && (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full border border-green-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                          <span className="text-[10px] font-black uppercase">Active Lease</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-8 flex gap-3">
                    <Link to={`/tenants/${tenant.id}`} className="flex-1 btn-secondary text-xs text-center py-2.5">View Details</Link>
                    <button 
                      onClick={() => handleDelete(tenant.id, tenant.name)}
                      disabled={hasActiveContract}
                      className="btn-secondary text-xs text-red-500 border-red-100 hover:bg-red-50 px-4 py-2.5 disabled:opacity-20"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default TenantsListPage;
