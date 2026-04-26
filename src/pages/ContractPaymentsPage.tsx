import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePaymentStore } from '../store/payment.store';
import { useContractStore } from '../store/contract.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const addPaymentSchema = z.object({
  month: z.coerce.number().min(1).max(12),
  year: z.coerce.number().min(2000).max(2100),
  amount: z.coerce.number().positive(),
  method: z.enum(['CASH', 'CHAPA', 'OTHER']),
});

const ContractPaymentsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contractPayments, loading, fetchPaymentsForContract, approvePayment, createPayment } = usePaymentStore();
  const { selectedContract, fetchContractById } = useContractStore();
  const [showAddModal, setShowAddModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPaymentsForContract(id);
      fetchContractById(id);
    }
  }, [id, fetchPaymentsForContract, fetchContractById]);

  const { register, handleSubmit, formState: { errors } } = useForm<any>({
    resolver: zodResolver(addPaymentSchema),
    defaultValues: {
      amount: selectedContract?.rentAmount || 0,
      year: new Date().getFullYear(),
      month: new Date().getMonth() + 1,
      method: 'CASH',
    }
  });

  const onSubmit = async (data: any) => {
    if (!id) return;
    try {
      await createPayment({ ...data, contractId: id });
      setShowAddModal(false);
      fetchPaymentsForContract(id);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && contractPayments.length === 0) return <div className="animate-pulse h-64 bg-gray-50 rounded-xl"></div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-black">← Back</button>
          <h2 className="text-2xl font-bold text-gray-900">Payment Timeline</h2>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800"
        >
          Add Manual Payment
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-6">
        <div className="space-y-8 relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-100"></div>
          {contractPayments.length === 0 ? (
            <p className="text-gray-500 text-center py-10 ml-8">No payments recorded for this contract.</p>
          ) : (
            contractPayments.map((p) => (
              <div key={p.id} className="relative pl-10 flex items-start justify-between">
                <div className={`absolute left-0 w-8 h-8 rounded-full border-4 border-white shadow-sm flex items-center justify-center z-10 ${
                  p.status === 'APPROVED' ? 'bg-green-500 text-white' : 
                  p.status === 'LATE' ? 'bg-red-500 text-white' : 'bg-yellow-500 text-white'
                }`}>
                  {p.status === 'APPROVED' ? '✓' : p.status === 'LATE' ? '✖' : '!'}
                </div>
                <div>
                  <p className="font-bold text-gray-900">Payment for {p.month}/{p.year}</p>
                  <p className="text-sm text-gray-500">Method: {p.method} • ${p.amount.toLocaleString()}</p>
                  <p className="text-[10px] text-gray-400 uppercase mt-1">Created: {new Date(p.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    p.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                    p.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                    p.status === 'LATE' ? 'bg-red-100 text-red-800 font-bold' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {p.status === 'APPROVED' ? 'PAID' : p.status}
                  </span>
                  {(p.status === 'PENDING' || p.status === 'LATE') && (
                    <button 
                      onClick={() => approvePayment(p.id).then(() => fetchPaymentsForContract(id!))}
                      className="block mt-2 text-xs font-bold hover:underline ml-auto"
                    >
                      Approve
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-6">Add Manual Payment</h3>
            <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Month (1-12)</label>
                  <input type="number" {...register('month')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
                  {errors.month && <p className="text-red-500 text-xs">{errors.month.message?.toString()}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                  <input type="number" {...register('year')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
                  {errors.year && <p className="text-red-500 text-xs">{errors.year.message?.toString()}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount ($)</label>
                <input type="number" {...register('amount')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
                {errors.amount && <p className="text-red-500 text-xs">{errors.amount.message?.toString()}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Method</label>
                <select {...register('method')} className="w-full border border-gray-300 rounded-lg px-4 py-2 bg-white">
                  <option value="CASH">Cash</option>
                  <option value="CHAPA">Chapa</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 border border-gray-300 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-black text-white rounded-xl font-bold">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractPaymentsPage;
