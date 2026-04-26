import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const propertySchema = z.object({
  title: z.string().min(1, 'Title is required').max(300),
  description: z.string().max(10000).optional().nullable(),
  location: z.string().min(1, 'Location is required').max(500),
  price: z.coerce.number().positive('Price must be positive'),
});

export type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  initialData?: Partial<PropertyFormData>;
  onSubmit: (data: PropertyFormData) => Promise<void>;
  loading: boolean;
}

const PropertyForm: React.FC<PropertyFormProps> = ({ initialData, onSubmit, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<any>({
    resolver: zodResolver(propertySchema),
    defaultValues: initialData,
  });

  return (
    <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4 max-w-2xl bg-white p-6 rounded-lg shadow-sm border border-gray-200">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
        <input
          {...register('title')}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-black outline-none"
          placeholder="Modern Apartment in Bole"
        />
        {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message?.toString()}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
        <input
          {...register('location')}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-black outline-none"
          placeholder="Addis Ababa, Bole"
        />
        {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location.message?.toString()}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent ($)</label>
        <input
          type="number"
          {...register('price')}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-black outline-none"
          placeholder="1500"
        />
        {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message?.toString()}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
        <textarea
          {...register('description')}
          className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-black outline-none h-32"
          placeholder="Describe the property, amenities, etc."
        />
        {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message?.toString()}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-black text-white py-3 rounded-lg font-bold hover:bg-gray-800 disabled:bg-gray-400 transition-colors"
      >
        {loading ? 'Saving...' : 'Save Property'}
      </button>
    </form>
  );
};

export default PropertyForm;
