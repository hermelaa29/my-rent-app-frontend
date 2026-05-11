import React, { useEffect, useState } from 'react';
import { useContractStore } from '../store/contract.store';
import { usePaymentStore } from '../store/payment.store';
import { useForm } from 'react-hook-form';

const MyContractPage: React.FC = () => {
  const { activeContracts, fetchActiveContracts, loading: contractLoading } = useContractStore();
  const { createPayment, initChapaPayment, loading: paymentLoading, error: paymentError } = usePaymentStore();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchActiveContracts();
  }, [fetchActiveContracts]);

  const contract = activeContracts[0];

  const { register, handleSubmit, reset, watch } = useForm({
    defaultValues: {
      method: 'CHAPA',
      amount: contract?.rentAmount || 0,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
    }
  });

  const selectedMethod = watch('method');

  const onSubmit = async (data: any) => {
    if (!contract) return;
    try {
      if (data.method === 'CHAPA') {
        const checkoutUrl = await initChapaPayment({
          contractId: contract.id,
          amount: Number(data.amount),
          month: Number(data.month),
          year: Number(data.year),
        });
        window.location.href = checkoutUrl;
      } else {
        await createPayment({
          ...data,
          amount: Number(data.amount),
          month: Number(data.month),
          year: Number(data.year),
          contractId: contract.id,
        });
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          setShowPaymentModal(false);
          reset();
        }, 2000);
      }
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
    <div className="space-y-8 max-w-5xl mx-auto pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase">My Lease</h2>
          <p className="text-gray-500 font-medium mt-1">Manage your active rental agreement and payments.</p>
        </div>
        <button 
          onClick={() => setShowPaymentModal(true)}
          className="btn-primary px-8 py-3.5 flex items-center gap-3 shadow-2xl shadow-black/10 active:scale-95 transition-transform"
        >
          <span className="text-lg">💳</span> Pay Rent Now
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Details Card */}
        <div className="lg:col-span-2 space-y-8">
          <div className="card p-8 bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gray-50 rounded-bl-full -mr-16 -mt-16 transition-all group-hover:scale-110"></div>
            
            <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Property</label>
                  <h3 className="text-2xl font-black text-gray-900 leading-tight">{contract.property?.title}</h3>
                  <p className="text-gray-500 font-medium flex items-center gap-2 mt-1">
                    <span className="text-xs">📍</span> {contract.property?.location}
                  </p>
                </div>
                
                <div className="flex gap-10">
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Start Date</label>
                    <p className="font-bold text-gray-900">{new Date(contract.startDate).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p>
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Billing Day</label>
                    <p className="font-bold text-gray-900">Day {contract.reminderDay}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 md:text-right md:flex md:flex-col md:items-end">
                <div className="bg-green-50 p-6 rounded-2xl border border-green-100 inline-block">
                  <label className="text-[10px] font-black text-green-700 uppercase tracking-widest block mb-1">Monthly Rent</label>
                  <p className="text-4xl font-black text-green-900 tracking-tighter">
                    {contract.rentAmount.toLocaleString()} <span className="text-sm font-bold text-green-700/60 ml-1">ETB</span>
                  </p>
                </div>
                
                <div className="pt-4">
                  <span className="px-3 py-1 bg-black text-white text-[10px] font-black uppercase tracking-widest rounded-lg">
                    {contract.status}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment History Section */}
          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <h3 className="text-xl font-black text-gray-900 tracking-tight uppercase">Payment History</h3>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Showing Recent</p>
            </div>
            <div className="card overflow-hidden border border-gray-100 shadow-sm">
              <table className="w-full text-left">
                <thead className="bg-gray-50/50">
                  <tr className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    <th className="px-8 py-4">Billing Period</th>
                    <th className="px-8 py-4">Amount Paid</th>
                    <th className="px-8 py-4">Method</th>
                    <th className="px-8 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  <tr>
                    <td colSpan={4} className="px-8 py-16 text-center">
                      <p className="text-gray-400 font-medium italic">Your detailed payment history will appear here as you make payments.</p>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <div className="card p-8 bg-black text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/5 rounded-full blur-3xl group-hover:bg-white/10 transition-colors"></div>
            <div className="relative z-10 space-y-8">
              <div>
                <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] block mb-3">Your Lessor</label>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center font-black text-xl">
                    {contract.lessor?.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-black text-lg">{contract.lessor?.name}</h4>
                    <p className="text-xs text-gray-400 font-medium">Verified Property Owner</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 pt-8 border-t border-white/10">
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-gray-500 text-base">📧</span>
                  <span className="font-medium text-gray-300">{contract.lessor?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-gray-500 text-base">📞</span>
                  <span className="font-medium text-gray-300">{contract.lessor?.phone}</span>
                </div>
              </div>
              
              <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-colors">
                Contact Management
              </button>
            </div>
          </div>

          <div className="card p-8 bg-blue-50 border border-blue-100 space-y-4">
            <h4 className="text-blue-900 font-black uppercase text-xs tracking-widest">Pro Tip</h4>
            <p className="text-blue-800/80 text-sm font-medium leading-relaxed">
              Use Chapa for instant payment confirmation. Payments made via Cash or Bank Transfer require manual approval by your lessor.
            </p>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in">
          <div className="bg-white p-10 rounded-[2.5rem] max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button 
              onClick={() => setShowPaymentModal(false)} 
              className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 text-gray-400 hover:text-black hover:bg-gray-100 transition-all"
            >
              ✕
            </button>
            
            <header className="mb-8">
              <h3 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Pay Rent</h3>
              <p className="text-gray-500 font-medium mt-1">Select your preferred payment method.</p>
            </header>
            
            {success ? (
              <div className="py-12 text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto text-3xl shadow-inner">✓</div>
                <div className="space-y-2">
                  <p className="font-black text-2xl text-gray-900 uppercase tracking-tighter">Request Sent!</p>
                  <p className="text-gray-500 font-medium">Your lessor will review and approve shortly.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Payment Method</label>
                    <div className="grid grid-cols-1 gap-3">
                      <button 
                        type="button"
                        onClick={() => reset({ ...watch(), method: 'CHAPA' })}
                        className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${selectedMethod === 'CHAPA' ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50 hover:border-gray-200'}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">⚡</span>
                          <div>
                            <p className="font-black text-sm uppercase tracking-tighter">Chapa Integration</p>
                            <p className={`text-[10px] font-bold ${selectedMethod === 'CHAPA' ? 'text-gray-400' : 'text-gray-500'}`}>INSTANT • MOBILE • CARD</p>
                          </div>
                        </div>
                        {selectedMethod === 'CHAPA' && <span>✓</span>}
                      </button>
                      
                      <button 
                        type="button"
                        onClick={() => reset({ ...watch(), method: 'CASH' })}
                        className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${selectedMethod === 'CASH' ? 'border-black bg-black text-white' : 'border-gray-100 bg-gray-50 hover:border-gray-200'}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">💵</span>
                          <div>
                            <p className="font-black text-sm uppercase tracking-tighter">Manual / Cash</p>
                            <p className={`text-[10px] font-bold ${selectedMethod === 'CASH' ? 'text-gray-400' : 'text-gray-500'}`}>REQUIRES MANUAL APPROVAL</p>
                          </div>
                        </div>
                        {selectedMethod === 'CASH' && <span>✓</span>}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Rent Amount (ETB)</label>
                    <input 
                      type="number" 
                      {...register('amount')} 
                      className="input-field py-4 font-black text-xl tracking-tighter"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Month</label>
                      <input type="number" {...register('month')} className="input-field py-4 font-bold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Year</label>
                      <input type="number" {...register('year')} className="input-field py-4 font-bold" />
                    </div>
                  </div>
                </div>
                
                {paymentError && (
                  <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-[11px] font-bold border border-red-100 flex items-center gap-3">
                    <span>⚠️</span> {paymentError}
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={paymentLoading}
                  className="btn-primary w-full py-5 text-sm font-black uppercase tracking-[0.2em] shadow-2xl shadow-black/20 active:scale-95 transition-transform"
                >
                  {paymentLoading ? 'Processing...' : selectedMethod === 'CHAPA' ? 'Pay with Chapa →' : 'Submit for Approval'}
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
