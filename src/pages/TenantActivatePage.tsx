import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';

const TenantActivatePage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [status, setStatus] = useState<'loading' | 'error'>('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const activate = async () => {
      try {
        await api.post('/auth/tenant/activate', { token });
        // Redirect to set-password with the token
        navigate(`/tenant/set-password?token=${token}`);
      } catch (err: any) {
        setStatus('error');
        setError(err.response?.data?.message || 'Invalid or expired activation link.');
      }
    };
    activate();
  }, [token, navigate]);

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-gray-200 shadow-xl text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Activation Failed</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <button 
            onClick={() => navigate('/login')}
            className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-all"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
        <p className="text-gray-600 font-medium">Verifying your activation link...</p>
      </div>
    </div>
  );
};

export default TenantActivatePage;
