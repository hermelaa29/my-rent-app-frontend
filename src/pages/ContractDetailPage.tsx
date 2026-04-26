import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useContractStore } from '../store/contract.store';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const renewSchema = z.object({
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional().nullable(),
  rentAmount: z.coerce.number().positive().optional(),
});

const ContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { selectedContract: contract, loading, fetchContractById, endContract, renewContract, archiveContract } = useContractStore();
  const [showRenewModal, setShowRenewModal] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);

  useEffect(() => {
    if (id) fetchContractById(id);
  }, [id, fetchContractById]);

  const handleEnd = async () => {
    if (!id) return;
    try {
      await endContract(id);
      setShowEndModal(false);
      fetchContractById(id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleArchive = async () => {
    if (!id) return;
    try {
      await archiveContract(id);
      fetchContractById(id);
    } catch (err) {
      console.error(err);
    }
  };

  const { register, handleSubmit, formState: { errors } } = useForm<any>({
    resolver: zodResolver(renewSchema),
    defaultValues: {
      startDate: new Date().toISOString().split('T')[0],
      rentAmount: contract?.rentAmount,
    }
  });

  const onRenew = async (data: any) => {
    if (!id) return;
    try {
      await renewContract(id, {
        ...data,
        startDate: new Date(data.startDate).toISOString(),
        endDate: data.endDate ? new Date(data.endDate).toISOString() : null,
      });
      setShowRenewModal(false);
      fetchContractById(id);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !contract) return <div className="animate-pulse h-64 bg-gray-50 rounded-xl"></div>;
  if (!contract) return <div className="text-center py-20">Contract not found.</div>;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-black">← Back</button>
          <h2 className="text-2xl font-bold text-gray-900">Contract Detail</h2>
        </div>
        <div className="flex gap-3">
          {contract.status === 'ACTIVE' && (
            <>
              <button 
                onClick={() => setShowRenewModal(true)}
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Renew Contract
              </button>
              <button 
                onClick={() => setShowEndModal(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
              >
                End Contract
              </button>
            </>
          )}
          {contract.status === 'ENDED' && (
            <button 
              onClick={handleArchive}
              className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800"
            >
              Archive Contract
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Property Info</p>
                <p className="text-lg font-bold mt-1">{contract.property?.title}</p>
                <p className="text-sm text-gray-500">{contract.property?.location}</p>
              </div>
              <div className="flex gap-8">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase">Start Date</p>
                  <p className="font-bold">{new Date(contract.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase">End Date</p>
                  <p className="font-bold">{contract.endDate ? new Date(contract.endDate).toLocaleDateString() : 'Open Ended'}</p>
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Financials</p>
                <p className="text-3xl font-bold mt-1">${contract.rentAmount.toLocaleString()}<span className="text-sm font-normal text-gray-400"> / month</span></p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Reminder Day</p>
                <p className="font-bold">Day {contract.reminderDay} of each month</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <h3 className="font-bold text-gray-900">Payment History</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3">Amount</th>
                    <th className="px-6 py-3">Month</th>
                    <th className="px-6 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {!contract.payments || contract.payments.length === 0 ? (
                    <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-500">No payments yet.</td></tr>
                  ) : (
                    contract.payments.map((p: any) => (
                      <tr key={p.id}>
                        <td className="px-6 py-4 font-bold">${p.amount.toLocaleString()}</td>
                        <td className="px-6 py-4 text-gray-500">{p.month}/{p.year}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            p.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 
                            p.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                            p.status === 'LATE' ? 'bg-red-100 text-red-800 font-bold' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {p.status === 'APPROVED' ? 'PAID' : p.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-4">Tenant Information</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center font-bold">
                {contract.lessee?.name ? contract.lessee.name[0] : '?'}
              </div>
              <div>
                <p className="font-bold">{contract.lessee?.name || 'Unknown'}</p>
                <p className="text-xs text-gray-500">{contract.lessee?.email}</p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t">
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Phone</p>
                <p className="text-sm">{contract.lessee?.phone}</p>
              </div>
            </div>
          </div>

          <div className="bg-black text-white p-6 rounded-xl shadow-lg">
            <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Contract Status</h3>
            <div className="flex items-baseline gap-2">
              <div className={`w-3 h-3 rounded-full ${
                contract.status === 'ACTIVE' ? 'bg-green-500' : 
                contract.status === 'ENDED' ? 'bg-gray-500' : 'bg-red-500'
              }`}></div>
              <span className="text-lg font-bold uppercase">{contract.status}</span>
            </div>
          </div>
        </div>
      </div>

      {/* End Contract Modal */}
      {showEndModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-4">End Contract?</h3>
            <p className="text-gray-600 mb-8">This will set the contract status to ENDED and make the property available for new tenants immediately.</p>
            <div className="flex gap-4">
              <button 
                onClick={() => setShowEndModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-bold hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={handleEnd}
                className="flex-1 px-4 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700"
              >
                Confirm End
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Renew Modal */}
      {showRenewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-6">Renew Contract</h3>
            <form onSubmit={handleSubmit(onRenew as any)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Start Date</label>
                <input type="date" {...register('startDate')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
                {errors.startDate && <p className="text-red-500 text-xs">{errors.startDate.message?.toString()}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New End Date (Optional)</label>
                <input type="date" {...register('endDate')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">New Rent Amount ($)</label>
                <input type="number" {...register('rentAmount')} className="w-full border border-gray-300 rounded-lg px-4 py-2" />
                {errors.rentAmount && <p className="text-red-500 text-xs">{errors.rentAmount.message?.toString()}</p>}
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowRenewModal(false)} className="flex-1 py-3 border border-gray-300 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-black text-white rounded-xl font-bold">Renew</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractDetailPage;
