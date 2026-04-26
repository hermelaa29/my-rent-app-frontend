import React from 'react';
import { useNavigate } from 'react-router-dom';
import { usePropertyStore } from '../store/property.store';
import PropertyForm, { type PropertyFormData } from '../components/properties/PropertyForm';

const PropertyCreatePage: React.FC = () => {
  const { addProperty, loading, error } = usePropertyStore();
  const navigate = useNavigate();

  const handleSubmit = async (data: PropertyFormData) => {
    try {
      await addProperty(data);
      navigate('/properties');
    } catch (err) {
      // Error is handled in the store
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-black">
          ← Back
        </button>
        <h2 className="text-2xl font-bold text-gray-900">Add New Property</h2>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 max-w-2xl">{error}</div>}

      <PropertyForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
};

export default PropertyCreatePage;
