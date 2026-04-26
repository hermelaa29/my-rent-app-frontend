import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTenantStore } from '../store/tenant.store';

const TenantDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getTenantById, deleteTenant } = useTenantStore();
  const [tenant, setTenant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      getTenantById(id).then(data => {
        setTenant(data);
        setLoading(false);
      });
    }
  }, [id, getTenantById]);

  const hasActiveContract = tenant?.contractsAsLessee?.some((c: any) => c.status === 'ACTIVE');

  const handleDelete = async () => {
    if (!tenant) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete tenant "${tenant.name}"?\n\nThis cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteTenant(tenant.id);
      navigate('/tenants');
    } catch (err: any) {
      const message = err.response?.data?.error?.message || 'Failed to delete tenant';
      setDeleteError(message);
      setDeleting(false);
    }
  };

  if (loading) return <div className="animate-pulse h-64 bg-gray-50 rounded-xl" />;
  if (!tenant) return <div className="text-center py-20 text-gray-500">Tenant not found.</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-black">
            ← Back
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Tenant Profile</h2>
        </div>

        <button
          onClick={handleDelete}
          disabled={deleting || hasActiveContract}
          title={hasActiveContract ? 'Cannot delete tenant with an active contract' : 'Delete tenant'}
          className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {deleting ? 'Deleting…' : 'Delete Tenant'}
        </button>
      </div>

      {deleteError && (
        <div className="bg-orange-50 border border-orange-200 text-orange-700 p-4 rounded-lg text-sm">
          ⚠️ {deleteError}
        </div>
      )}

      {hasActiveContract && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-4 rounded-lg text-sm">
          ⚠️ This tenant has an active contract. Deletion is blocked until the contract ends.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-fit">
          <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center text-2xl font-bold mb-4 mx-auto">
            {tenant.name[0]}
          </div>
          <h3 className="text-xl font-bold text-center mb-1">{tenant.name}</h3>
          <p className="text-gray-500 text-center text-sm mb-4">{tenant.email}</p>
          <div className="space-y-3 border-t pt-4">
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase">Phone</p>
              <p className="text-sm font-medium">{tenant.phone}</p>
            </div>
            {tenant.address && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Address</p>
                <p className="text-sm font-medium">{tenant.address}</p>
              </div>
            )}
            {tenant.passportInfo && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">ID / Passport</p>
                <p className="text-sm font-medium">{tenant.passportInfo}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase">Registered On</p>
              <p className="text-sm font-medium">{new Date(tenant.createdAt).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase">Account Status</p>
              <div className="flex gap-2 mt-1">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tenant.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
                  {tenant.isActive ? 'Active' : 'Inactive'}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${tenant.isVerified ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {tenant.isVerified ? 'Verified' : 'Pending Activation'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Assigned Contracts</h3>
            </div>
            <div className="p-6">
              {!tenant.contractsAsLessee || tenant.contractsAsLessee.length === 0 ? (
                <p className="text-gray-400 text-sm">No contracts found for this tenant.</p>
              ) : (
                <div className="space-y-4">
                  {tenant.contractsAsLessee.map((contract: any) => (
                    <div key={contract.id} className="border rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <p className="font-bold">{contract.property?.title || 'Property Deleted'}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(contract.startDate).toLocaleDateString()} –{' '}
                          {contract.endDate ? new Date(contract.endDate).toLocaleDateString() : 'Present'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{contract.rentAmount?.toLocaleString()} ETB/mo</p>
                        <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${contract.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {contract.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDetailPage;
