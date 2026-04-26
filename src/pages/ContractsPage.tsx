import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useContractStore } from '../store/contract.store';

const ContractsPage: React.FC = () => {
  const { contracts, loading, error, fetchContracts } = useContractStore();

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Contracts</h2>
          <p className="text-gray-600">Overview of all rental agreements.</p>
        </div>
        <Link to="/contracts/new" className="bg-black text-white px-4 py-2 rounded-lg font-medium hover:bg-gray-800 transition-colors">
          + New Contract
        </Link>
      </div>

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading && contracts.length === 0 ? (
          <div className="h-64 bg-gray-50 animate-pulse"></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Property</th>
                  <th className="px-6 py-3">Tenant</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Start</th>
                  <th className="px-6 py-3">End</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-sm">
                {contracts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500">No contracts found.</td>
                  </tr>
                ) : (
                  contracts.map((contract) => (
                    <tr key={contract.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{contract.property?.title || 'Unknown'}</td>
                      <td className="px-6 py-4 text-gray-600">{contract.lessee?.name || 'Unknown'}</td>
                      <td className="px-6 py-4 text-gray-900 font-bold">${contract.rentAmount.toLocaleString()}</td>
                      <td className="px-6 py-4 text-gray-500">{new Date(contract.startDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 text-gray-500">{contract.endDate ? new Date(contract.endDate).toLocaleDateString() : '—'}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          contract.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          {contract.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link to={`/contracts/${contract.id}`} className="text-black font-bold hover:underline">
                          View Details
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
