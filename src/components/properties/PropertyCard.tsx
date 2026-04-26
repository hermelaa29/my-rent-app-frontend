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
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden flex flex-col">
      <div className="p-4 flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-900">{property.title}</h3>
          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${property.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
            {property.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{property.description || 'No description provided.'}</p>
        <div className="flex items-center text-sm text-gray-500 mb-2">
          <span className="mr-2">📍 {property.location}</span>
        </div>
        <div className="text-xl font-bold text-gray-900">${property.price.toLocaleString()} / month</div>
      </div>
      <div className="bg-gray-50 p-4 flex flex-wrap gap-2">
        <Link to={`/properties/${property.id}/edit`} className="flex-1 text-center bg-white border border-gray-300 py-2 rounded text-sm font-medium hover:bg-gray-50">
          Edit
        </Link>
        {property.isAvailable && (
          <Link to={`/contracts/new?propertyId=${property.id}`} className="flex-1 text-center bg-black text-white py-2 rounded text-sm font-medium hover:bg-gray-800">
            Create Contract
          </Link>
        )}
        <button 
          onClick={() => toggleAvailability(property.id)}
          className="flex-1 bg-white border border-gray-300 py-2 rounded text-sm font-medium hover:bg-gray-50"
        >
          {property.isAvailable ? 'Deactivate' : 'Activate'}
        </button>
        <button 
          onClick={handleDelete}
          disabled={!property.isAvailable}
          className={`px-3 py-2 rounded text-sm font-medium transition-colors ${
            property.isAvailable 
              ? 'bg-white border border-red-300 text-red-600 hover:bg-red-50' 
              : 'bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed'
          }`}
          title={!property.isAvailable ? "Cannot delete property under active contract" : "Delete Property"}
        >
          🗑️
        </button>
      </div>
    </div>
  );
};

export default PropertyCard;
