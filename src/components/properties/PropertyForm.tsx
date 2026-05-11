import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const propertySchema = z.object({
  title: z.string().min(1, 'Title is required').max(300),
  description: z.string().max(10000).optional().nullable().transform(val => val === '' ? null : val),
  location: z.string().min(1, 'Location is required').max(500),
  price: z.coerce.number({ invalid_type_error: 'Price must be a number' }).positive('Price must be positive').finite(),
});

export type PropertyFormData = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  initialData?: Partial<PropertyFormData>;
  onSubmit: (data: PropertyFormData) => Promise<void>;
  loading: boolean;
}

const PropertyForm: React.FC<PropertyFormProps> = ({ initialData, onSubmit, loading }) => {
  const { register, handleSubmit, formState: { errors } } = useForm<PropertyFormData>({
    resolver: zodResolver(propertySchema),
    defaultValues: initialData || {
      title: '',
      description: '',
      location: '',
      price: undefined as any,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-2xl animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="card p-8 md:p-10 space-y-6">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Property Title</label>
          <input
            {...register('title')}
            className="input-field"
            placeholder="e.g. Modern Penthouse in Bole"
          />
          {errors.title && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tighter mt-2 ml-1">{errors.title.message}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Location</label>
            <input
              {...register('location')}
              className="input-field"
              placeholder="Addis Ababa, Bole"
            />
            {errors.location && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tighter mt-2 ml-1">{errors.location.message}</p>}
          </div>

          <div className="md:col-span-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Monthly Rent ($)</label>
            <input
              type="number"
              step="0.01"
              {...register('price')}
              className="input-field"
              placeholder="1500"
            />
            {errors.price && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tighter mt-2 ml-1">{errors.price.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3 ml-1">Detailed Description</label>
          <textarea
            {...register('description')}
            className="input-field h-40 resize-none"
            placeholder="Provide details about amenities, floor, view, etc."
          />
          {errors.description && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tighter mt-2 ml-1">{errors.description.message}</p>}
        </div>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 btn-primary py-5 flex items-center justify-center gap-3 text-lg"
        >
          {loading ? (
            <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
          ) : (
            <>
              <span>{initialData ? 'Update' : 'Register'} Property</span>
              <span className="text-xl">🏠</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default PropertyForm;
