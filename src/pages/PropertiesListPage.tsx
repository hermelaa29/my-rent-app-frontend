import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { usePropertyStore } from '../store/property.store';
import PropertyCard from '../components/properties/PropertyCard';

const PropertiesListPage: React.FC = () => {
  const { properties, loading, error, fetchProperties } = usePropertyStore();

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Properties</h1>
          <p className="text-gray-500 mt-2 font-medium max-w-lg">
            Manage your real estate portfolio, track availability, and initiate new lease agreements.
          </p>
        </div>
        <Link to="/properties/new" className="btn-primary whitespace-nowrap flex items-center gap-2 px-6">
          <span className="text-lg">+</span> Add Property
        </Link>
      </header>

      {error && (
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 font-bold animate-in fade-in slide-in-from-top-4">
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card h-[400px] animate-pulse bg-gray-50/50"></div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-32 card bg-gray-50/30 border-dashed border-2">
          <div className="text-6xl mb-6">🏘️</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No properties listed</h3>
          <p className="text-gray-500 font-medium mb-8">Start by adding your first rental property to the system.</p>
          <Link to="/properties/new" className="btn-primary">
            Create First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertiesListPage;
