import React from 'react';
import { Link } from 'react-router-dom';
import { type Property, usePropertyStore } from '../../store/property.store';

interface PropertyCardProps {
  property: Property;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { toggleAvailability, deleteProperty } = usePropertyStore();

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        await deleteProperty(property.id);
      } catch (err: any) {
        alert(err.response?.data?.message || 'Failed to delete property');
      }
    }
  };

  return (
    <div className="card group flex flex-col h-full hover:-translate-y-1 transition-all duration-300">
      <div className="relative h-48 bg-gray-100 flex items-center justify-center overflow-hidden">
        <div className="text-6xl group-hover:scale-110 transition-transform duration-500 opacity-20">🏘️</div>
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-lg shadow-sm border ${
            property.isAvailable 
              ? 'bg-green-500 text-white border-green-400' 
              : 'bg-red-500 text-white border-red-400'
          }`}>
            {property.isAvailable ? 'Available' : 'Occupied'}
          </span>
        </div>
      </div>
      
      <div className="p-6 flex-1 flex flex-col">
        <div className="mb-4">
          <h3 className="text-xl font-black text-[#171717] group-hover:text-[#171717] transition-colors mb-1 truncate">
            {property.title}
          </h3>
          <p className="text-sm font-bold text-gray-400 flex items-center gap-1">
            <span>📍</span> {property.location}
          </p>
        </div>
        
        <p className="text-sm text-gray-500 font-medium line-clamp-2 mb-6 flex-1 italic">
          {property.description || 'No description provided for this premium property.'}
        </p>
        
        <div className="flex items-end justify-between mt-auto pt-4 border-t border-gray-50">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">Monthly Rent</p>
            <p className="text-2xl font-black text-[#171717]">${property.price.toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <Link 
              to={`/properties/${property.id}/edit`} 
              className="p-2.5 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors border border-gray-100"
              title="Edit Property"
            >
              ✏️
            </Link>
            <button 
              onClick={handleDelete}
              disabled={!property.isAvailable}
              className="p-2.5 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition-colors border border-red-50 disabled:opacity-20"
              title="Delete Property"
            >
              🗑️
            </button>
          </div>
        </div>
      </div>

      <div className="px-6 pb-6 pt-2">
        {property.isAvailable ? (
          <Link to={`/contracts/new?propertyId=${property.id}`} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
            Initiate Lease Agreement <span>→</span>
          </Link>
        ) : (
          <button 
            onClick={() => toggleAvailability(property.id)}
            className="btn-secondary w-full py-3 text-xs uppercase tracking-widest font-black"
          >
            Mark as Available
          </button>
        )}
      </div>
    </div>
  );
};

export default PropertyCard;
