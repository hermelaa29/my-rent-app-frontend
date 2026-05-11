import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../utils/api';

const PaymentSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get('tx_ref');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (txRef) {
      verifyPayment();
    } else {
      setStatus('error');
      setError('Missing transaction reference');
    }
  }, [txRef]);

  const verifyPayment = async () => {
    try {
      const response = await api.get(`/payments/chapa/verify?tx_ref=${txRef}`);
      if (response.data.success) {
        setStatus('success');
      } else {
        setStatus('error');
        setError('Payment verification failed');
      }
    } catch (err: any) {
      setStatus('error');
      setError(err.response?.data?.error?.message || 'Failed to verify payment');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      {status === 'loading' && (
        <div className="space-y-4">
          <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Verifying Payment...</h2>
          <p className="text-gray-500 font-medium">Please wait while we confirm your transaction with Chapa.</p>
        </div>
      )}

      {status === 'success' && (
        <div className="space-y-6 animate-in zoom-in-95 duration-500">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-5xl mx-auto shadow-inner shadow-green-200">
            ✓
          </div>
          <div className="space-y-2">
            <h2 className="text-4xl font-black text-gray-900 tracking-tight uppercase">Payment Success!</h2>
            <p className="text-gray-500 font-medium max-w-md mx-auto">
              Thank you! Your payment has been received and processed. Your lessor has been notified.
            </p>
          </div>
          <div className="pt-8 flex gap-4 justify-center">
            <Link to="/dashboard" className="btn-primary px-8 py-3 uppercase tracking-widest text-xs font-black shadow-xl shadow-black/10">Go to Dashboard</Link>
            <Link to="/my-contract" className="btn-secondary px-8 py-3 uppercase tracking-widest text-xs font-black">View Leases</Link>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="space-y-6 animate-in shake duration-500">
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-5xl mx-auto shadow-inner shadow-red-200">
            ✕
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight uppercase">Payment Error</h2>
            <p className="text-red-500 font-bold">{error || 'Something went wrong during verification.'}</p>
            <p className="text-gray-500 font-medium text-sm">If you believe this is an error, please contact support.</p>
          </div>
          <div className="pt-8">
            <Link to="/dashboard" className="btn-primary px-8 py-3 uppercase tracking-widest text-xs font-black">Back to Safety</Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentSuccessPage;
