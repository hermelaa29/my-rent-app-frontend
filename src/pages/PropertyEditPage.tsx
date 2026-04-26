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
    return <div className="text-center py-20">Property not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-black">
          ← Back
        </button>
        <h2 className="text-2xl font-bold text-gray-900">Edit Property</h2>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200 max-w-2xl">{error}</div>}

      {property && (
        <PropertyForm 
          initialData={{
            title: property.title,
            description: property.description || undefined,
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
