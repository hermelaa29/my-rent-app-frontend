import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePropertyStore, type Property } from '../store/property.store';
import PropertyForm, { type PropertyFormData } from '../components/properties/PropertyForm';

const PropertyEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { properties, updateProperty, loading, error, fetchProperties } = usePropertyStore();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);

  useEffect(() => {
    if (properties.length === 0) {
      fetchProperties();
    }
  }, [fetchProperties, properties.length]);

  useEffect(() => {
    const found = properties.find((p) => p.id === id);
    if (found) {
      setProperty(found);
    }
  }, [id, properties]);

  const handleSubmit = async (data: PropertyFormData) => {
    if (!id) return;
    try {
      await updateProperty(id, data);
      navigate('/properties');
    } catch (err) {
      // Error is handled in the store
    }
  };

  if (!property && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-4">
        <span className="text-6xl">🔍</span>
        <h3 className="text-xl font-bold text-gray-900">Property not found</h3>
        <button onClick={() => navigate('/properties')} className="btn-secondary">Back to Listings</button>
      </div>
    );
  }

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
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Edit Listing</h1>
          <p className="text-gray-500 mt-2 font-medium text-lg">Update the information for <span className="text-black font-bold">"{property?.title}"</span></p>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 font-bold animate-in fade-in slide-in-from-top-4">
          ⚠️ {error}
        </div>
      )}

      {property && (
        <PropertyForm 
          initialData={{
            title: property.title,
            description: property.description || '',
            location: property.location,
            price: property.price,
          }} 
          onSubmit={handleSubmit} 
          loading={loading} 
        />
      )}
    </div>
  );
};

export default PropertyEditPage;
