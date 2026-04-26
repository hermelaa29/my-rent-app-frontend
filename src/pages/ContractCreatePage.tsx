import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePropertyStore } from '../store/property.store';
import { useTenantStore } from '../store/tenant.store';
import api from '../utils/api';

const ContractCreatePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const propertyIdFromQuery = searchParams.get('propertyId');
  
  const navigate = useNavigate();
  const { properties, fetchProperties } = usePropertyStore();
  const { tenants, fetchTenants } = useTenantStore();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    propertyId: propertyIdFromQuery || '',
    lesseeId: '',
    startDate: new Date().toISOString().split('T')[0],
    rentAmount: 0,
    reminderDay: 5,
  });

  useEffect(() => {
    fetchProperties();
    fetchTenants();
  }, [fetchProperties, fetchTenants]);

  useEffect(() => {
    if (formData.propertyId) {
      const p = properties.find(prop => prop.id === formData.propertyId);
      if (p) {
        setFormData(prev => ({ ...prev, rentAmount: p.price }));
      }
    }
  }, [formData.propertyId, properties]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post('/contracts', {
        ...formData,
        startDate: new Date(formData.startDate).toISOString(),
      });
      navigate('/contracts');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create contract');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Create New Contract</h2>
        <p className="text-gray-600">Link a property to a tenant and set the rent terms.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 text-sm">{error}</div>}
        
        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Select Property</label>
          <select
            required
            value={formData.propertyId}
            onChange={(e) => setFormData({ ...formData, propertyId: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
          >
            <option value="">-- Choose a property --</option>
            {properties.filter(p => p.isAvailable || p.id === propertyIdFromQuery).map(p => (
              <option key={p.id} value={p.id}>{p.title} (${p.price}/mo)</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Select Tenant</label>
          <select
            required
            value={formData.lesseeId}
            onChange={(e) => setFormData({ ...formData, lesseeId: e.target.value })}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
          >
            <option value="">-- Choose a tenant --</option>
            {tenants.map(t => (
              <option key={t.id} value={t.id}>{t.name} ({t.email})</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Start Date</label>
            <input
              required
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Monthly Rent ($)</label>
            <input
              required
              type="number"
              value={formData.rentAmount}
              onChange={(e) => setFormData({ ...formData, rentAmount: Number(e.target.value) })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-gray-700">Monthly Reminder Day (1-31)</label>
          <input
            required
            type="number"
            min="1"
            max="31"
            value={formData.reminderDay}
            onChange={(e) => setFormData({ ...formData, reminderDay: Number(e.target.value) })}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-black outline-none"
          />
          <p className="text-xs text-gray-400 italic">Day of the month the tenant will be reminded to pay.</p>
        </div>

        <div className="pt-4 flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/contracts')}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg font-bold text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-2 px-8 py-3 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create Contract'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ContractCreatePage;
