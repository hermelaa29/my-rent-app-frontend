import React, { useEffect, useState } from 'react';
import { useContractStore } from '../store/contract.store';
import { usePaymentStore } from '../store/payment.store';
import { useForm } from 'react-hook-form';

const MyContractPage: React.FC = () => {
  const { activeContracts, fetchActiveContracts, loading: contractLoading } = useContractStore();
  const { createPayment, loading: paymentLoading } = usePaymentStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchActiveContracts();
  }, [fetchActiveContracts]);

  const contract = activeContracts[0]; // Assuming one active contract for lessee as per spec

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      method: 'CASH',
      amount: contract?.rentAmount || 0,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    }
  });

  const onSubmit = async (data: any) => {
    if (!contract) return;
    try {
      await createPayment({
        ...data,
        contractId: contract.id,
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setShowPaymentModal(false);
        reset();
      }, 2000);
    } catch (err) {
      console.error(err);
    }
  };

  if (contractLoading) return <div className="animate-pulse h-64 bg-gray-50 rounded-xl"></div>;
  
  if (!contract) return (
    <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
      <p className="text-gray-500">You do not have any active rental contracts.</p>
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Rental Contract</h2>
          <p className="text-gray-600">Details of your current active lease.</p>
        </div>
        <button 
          onClick={() => setShowPaymentModal(true)}
          className="px-6 py-2.5 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg"
        >
          Pay Rent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white p-8 rounded-xl border border-gray-200 shadow-sm space-y-8">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Property</p>
              <p className="text-xl font-bold mt-1">{contract.property?.title}</p>
              <p className="text-sm text-gray-500">{contract.property?.location}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Monthly Rent</p>
              <p className="text-2xl font-bold mt-1 text-green-700">${contract.rentAmount.toLocaleString()}</p>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-100 grid grid-cols-2 gap-8">
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Start Date</p>
              <p className="font-bold">{new Date(contract.startDate).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Reminder Day</p>
              <p className="font-bold">Day {contract.reminderDay} of each month</p>
            </div>
          </div>
        </div>

        <div className="bg-black text-white p-8 rounded-xl shadow-xl flex flex-col justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Lessor Contact</p>
            <p className="text-lg font-bold">{contract.lessor?.name}</p>
            <p className="text-sm text-gray-400 mt-1">{contract.lessor?.email}</p>
            <p className="text-sm text-gray-400">{contract.lessor?.phone}</p>
          </div>
          <div className="mt-8 pt-8 border-t border-white/10">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Status</p>
            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs font-bold uppercase tracking-wider">
              {contract.status}
            </span>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-3xl max-w-md w-full shadow-2xl relative">
            <button onClick={() => setShowPaymentModal(false)} className="absolute top-6 right-6 text-gray-400 hover:text-black">✕</button>
            <h3 className="text-2xl font-bold mb-2">Submit Payment</h3>
            <p className="text-gray-500 text-sm mb-8">Initiate your rent payment for the current month.</p>
            
            {success ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-2xl">✓</div>
                <p className="font-bold text-lg text-gray-900">Payment Submitted!</p>
                <p className="text-gray-500">Wait for lessor approval.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Payment Method</label>
                  <select {...register('method')} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black transition-all">
                    <option value="CHAPA">CHAPA (Auto-Approved)</option>
                    <option value="CASH">CASH (Requires Approval)</option>
                    <option value="OTHER">OTHER (Bank/Check)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Amount</label>
                  <input 
                    type="number" 
                    {...register('amount')} 
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black transition-all font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Month</label>
                    <input type="number" {...register('month')} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Year</label>
                    <input type="number" {...register('year')} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-black transition-all" />
                  </div>
                </div>
                <button 
                  type="submit" 
                  disabled={paymentLoading}
                  className="w-full py-4 bg-black text-white rounded-2xl font-bold shadow-lg hover:bg-gray-800 transition-all disabled:opacity-50"
                >
                  {paymentLoading ? 'Processing...' : 'Confirm & Submit'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyContractPage;
