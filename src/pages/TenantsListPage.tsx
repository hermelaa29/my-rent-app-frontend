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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Tenants</h2>
          <p className="text-gray-600">Tenants you have registered in the system.</p>
        </div>
        <Link
          to="/tenants/new"
          className="bg-black text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors"
        >
          + Add Tenant
        </Link>
      </div>

      <div className="flex gap-4">
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
        />
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-sm">{error}</div>
      )}
      {deleteError && (
        <div className="bg-orange-50 text-orange-700 p-4 rounded-lg border border-orange-200 text-sm">
          ⚠️ {deleteError}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
          <div className="h-64 bg-gray-50" />
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3">Name / Contact</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Contracts</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-gray-400">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-4xl">🏠</span>
                      <p className="font-semibold text-gray-500">No tenants yet</p>
                      <p className="text-xs text-gray-400">Add your first tenant using the button above.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTenants.map((tenant) => {
                  const hasActiveContract = tenant.contractsAsLessee?.some(c => c.status === 'ACTIVE');
                  const isDeleting = deletingId === tenant.id;

                  return (
                    <tr key={tenant.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900">{tenant.name}</p>
                        <p className="text-xs text-gray-500">{tenant.email} • {tenant.phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tenant.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                            {tenant.isActive ? 'Active' : 'Inactive'}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tenant.isVerified ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {tenant.isVerified ? 'Verified' : 'Pending'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${hasActiveContract ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                          {tenant.contractsAsLessee?.length || 0} Contract{tenant.contractsAsLessee?.length !== 1 ? 's' : ''}
                          {hasActiveContract && ' • Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/tenants/${tenant.id}`}
                            className="text-black font-bold hover:underline text-sm"
                          >
                            Details
                          </Link>
                          <button
                            onClick={() => handleDelete(tenant.id, tenant.name)}
                            disabled={isDeleting || hasActiveContract}
                            title={hasActiveContract ? 'Cannot delete tenant with an active contract' : 'Delete tenant'}
                            className="text-red-500 hover:text-red-700 font-medium text-sm disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            {isDeleting ? 'Deleting…' : 'Delete'}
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
      )}
    </div>
  );
};

export default TenantsListPage;
