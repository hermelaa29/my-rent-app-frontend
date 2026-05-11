import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContractStore } from '../store/contract.store';

const ContractsPage: React.FC = () => {
  const { contracts, loading, error, fetchContracts } = useContractStore();

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  return (
    <div className="space-y-10 max-w-7xl mx-auto">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Lease Agreements</h1>
          <p className="text-gray-500 mt-2 font-medium">Monitor active, pending, and historical rental contracts.</p>
        </div>
        <Link to="/contracts/new" className="btn-primary flex items-center gap-2 px-6">
          <span>+</span> New Agreement
        </Link>
      </header>

      {error && (
        <div className="bg-red-50 text-red-700 p-6 rounded-2xl border border-red-100 font-bold animate-in fade-in slide-in-from-top-4">
          ⚠️ {error}
        </div>
      )}

      <div className="card overflow-hidden">
        {loading && contracts.length === 0 ? (
          <div className="h-64 bg-gray-50/50 animate-pulse"></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">
                  <th className="px-8 py-4">Property & Tenant</th>
                  <th className="px-8 py-4">Financials</th>
                  <th className="px-8 py-4">Term Duration</th>
                  <th className="px-8 py-4">Status</th>
                  <th className="px-8 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {contracts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-20 text-center">
                      <p className="text-gray-400 font-medium italic">No contracts found in the system.</p>
                    </td>
                  </tr>
                ) : (
                  contracts.map((contract) => (
                    <tr key={contract.id} className="group hover:bg-gray-50/80 transition-colors border-t border-gray-50">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center text-xl shadow-sm">🏢</div>
                          <div>
                            <p className="font-bold text-gray-900">{contract.property?.title || 'Unknown'}</p>
                            <p className="text-[11px] text-gray-500 font-medium">{contract.lessee?.name || 'Unknown'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <p className="font-black text-gray-900">${contract.rentAmount.toLocaleString()}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Monthly Base</p>
                      </td>
                      <td className="px-8 py-5">
                        <p className="font-bold text-gray-700">{new Date(contract.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase">
                          to {contract.endDate ? new Date(contract.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Indefinite'}
                        </p>
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${
                          contract.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {contract.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Link to={`/contracts/${contract.id}`} className="text-xs font-bold text-black hover:underline uppercase tracking-widest transition-all">
                          View Details →
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractsPage;
