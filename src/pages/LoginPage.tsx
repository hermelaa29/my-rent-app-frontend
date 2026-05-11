import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

import api from '../utils/api';
import { useAuthStore, type UserRole } from '../store/auth.store';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('LESSOR');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = role === 'LESSOR' ? '/auth/lessor/login' : '/auth/lessee/login';
      const response = await api.post(endpoint, { email, password });
      
      const { user, token } = response.data.data;
      login(user, token);
      
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex overflow-hidden">
      {/* Left Side - Visual/Marketing */}
      <div className="hidden lg:flex lg:w-1/2 bg-[var(--text-primary)] items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-gray-700 via-transparent to-transparent opacity-50 animate-pulse"></div>
          <div className="grid grid-cols-6 gap-4 p-8 transform -rotate-12 scale-150">
            {[...Array(24)].map((_, i) => (
              <div key={i} className="h-32 bg-white/5 rounded-2xl border border-white/10"></div>
            ))}
          </div>
        </div>
        
        <div className="relative z-10 max-w-lg text-center lg:text-left">
          <div className="w-16 h-16 bg-[var(--bg-primary)] rounded-2xl flex items-center justify-center text-[var(--text-primary)] font-black text-3xl mb-8 shadow-2xl">R</div>
          <h1 className="text-5xl font-black text-white leading-tight mb-6">
            Manage Your Assets <br/>
            <span className="text-gray-400">With Absolute Confidence.</span>
          </h1>
          <p className="text-gray-400 text-lg font-medium leading-relaxed">
            The all-in-one platform for modern landlords and tenants to handle leases, payments, and communication seamlessly.
          </p>
          <div className="mt-12 flex items-center gap-6">
            <div className="flex -space-x-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-12 h-12 rounded-full border-4 border-[var(--text-primary)] bg-gray-800 flex items-center justify-center text-[10px] font-bold text-white uppercase tracking-tighter">User {i}</div>
              ))}
            </div>
            <p className="text-sm text-gray-400 font-bold tracking-widest uppercase">Trusted by 2,000+ Property Managers</p>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 md:p-12">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-right-8 duration-700">
          <div className="lg:hidden mb-12 flex items-center gap-3">
             <div className="w-10 h-10 bg-[var(--text-primary)] rounded-xl flex items-center justify-center text-[var(--bg-primary)] font-bold text-xl">R</div>
             <h2 className="text-2xl font-black text-gray-900 tracking-tight">RentManager</h2>
          </div>

          <div className="mb-10">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Sign in</h2>
            <p className="text-gray-500 mt-2 font-medium">Welcome back! Please enter your details.</p>
          </div>

          <div className="flex gap-1 bg-gray-100 p-1 rounded-2xl mb-8">
            <button 
              onClick={() => setRole('LESSOR')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${role === 'LESSOR' ? 'bg-white text-[var(--text-primary)] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Lessor
            </button>
            <button 
              onClick={() => setRole('LESSEE')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${role === 'LESSEE' ? 'bg-white text-[var(--text-primary)] shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Lessee
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="daniel.solomon@rentms.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input id="remember" type="checkbox" className="w-4 h-4 text-[var(--text-primary)] border-gray-300 rounded focus:ring-[var(--text-primary)]" />
                <label htmlFor="remember" className="ml-2 text-xs font-bold text-gray-500">Remember me</label>
              </div>
              <a href="#" className="text-xs font-bold text-[var(--text-primary)] hover:underline transition-all">Forgot password?</a>
            </div>

            {error && (
              <div className="text-red-600 text-xs font-bold bg-red-50 p-4 rounded-2xl border border-red-100 animate-in fade-in zoom-in-95">
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-4 flex items-center justify-center gap-2 group"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
              ) : (
                <>
                  <span>Sign in to Dashboard</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </>
              )}
            </button>
          </form>

          <p className="mt-10 text-center text-sm text-gray-500 font-medium">
            New here? <Link to="/signup" className="text-[var(--text-primary)] font-bold hover:underline transition-all">Sign up as a Lessor</Link>
          </p>
          <p className="mt-2 text-center text-sm text-gray-500 font-medium border-t border-gray-100 pt-4">
            Are you a Tenant? <Link to="/tenant/signup" className="text-[var(--text-primary)] font-bold hover:underline transition-all">Complete your signup</Link>
          </p>



        </div>
      </div>
    </div>
  );
};

export default LoginPage;
