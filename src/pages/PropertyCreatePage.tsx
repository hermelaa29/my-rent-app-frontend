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
    <div className="space-y-10 max-w-2xl mx-auto">
      <header className="flex flex-col gap-4">
        <button 
          onClick={() => navigate(-1)} 
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-gray-100 text-gray-400 hover:text-black hover:border-gray-200 transition-all shadow-sm"
        >
          ←
        </button>
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">New Property</h1>
          <p className="text-gray-500 mt-2 font-medium">Enter the details of your property to list it for rent.</p>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 font-bold animate-in fade-in slide-in-from-top-4">
          ⚠️ {error}
        </div>
      )}

      <PropertyForm onSubmit={handleSubmit} loading={loading} />
    </div>
  );
};

export default PropertyCreatePage;
