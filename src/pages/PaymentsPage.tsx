import React, { useEffect, useState } from 'react';
import { usePaymentStore, type Payment } from '../store/payment.store';
import api from '../utils/api';

const PaymentsPage: React.FC = () => {
  const { payments, pagination, summary, loading, error, fetchLessorPayments, fetchSummary, approvePayment, rejectPayment } = usePaymentStore();
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchLessorPayments(page);
    fetchSummary();
  }, [fetchLessorPayments, fetchSummary, page]);

  const getStatusDisplay = (p: Payment) => {
    if (p.status === 'APPROVED' || p.status === 'PAID') return { label: 'PAID', color: 'bg-green-100 text-green-800' };
    if (p.status === 'REJECTED') return { label: 'REJECTED', color: 'bg-red-100 text-red-800' };

    if (p.status === 'LATE') return { label: 'LATE', color: 'bg-red-100 text-red-800 font-bold' };
    return { label: 'PENDING', color: 'bg-yellow-100 text-yellow-800' };
  };

  const handleExportPdf = async () => {
    try {
      const response = await api.get('/payments/export/pdf', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'payments.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Failed to export PDF', err);
    }
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payments</h2>
          <p className="text-gray-600">Track and manage all rental payments.</p>
        </div>
        <button 
          onClick={handleExportPdf}
          className="bg-black text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors"
        >
          Export as PDF
        </button>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase">Total Paid</p>
            <p className="text-2xl font-bold text-gray-900">${summary.totalPaid.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <p className="text-xs font-semibold text-gray-400 uppercase">Total Unpaid</p>
            <p className="text-2xl font-bold text-gray-900">${summary.totalUnpaid.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-red-500">
            <p className="text-xs font-semibold text-gray-400 uppercase">Overdue</p>
            <p className="text-2xl font-bold text-red-600">{summary.overdueCount}</p>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm border-l-4 border-l-yellow-500">
            <p className="text-xs font-semibold text-gray-400 uppercase">Upcoming Due</p>
            <p className="text-2xl font-bold text-yellow-600">{summary.upcomingDueCount}</p>
          </div>
        </div>
      )}

      {error && <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">{error}</div>}

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {loading && payments.length === 0 ? (
          <div className="h-64 bg-gray-50 animate-pulse"></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3">Tenant / Property</th>
                  <th className="px-6 py-3">Month</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Method</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {payments.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-500">No payment history found.</td></tr>
                ) : (
                  payments.map((p) => {
                    const status = getStatusDisplay(p);
                    return (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <p className="font-bold text-gray-900 truncate max-w-[200px]">{p.payer?.name}</p>
                          <p className="text-xs text-gray-500">{p.contract?.property?.title || 'Unknown'}</p>
                        </td>
                        <td className="px-6 py-4">{p.month}/{p.year}</td>
                        <td className="px-6 py-4 font-bold">${p.amount.toLocaleString()}</td>
                        <td className="px-6 py-4">
                          <span className="text-gray-500">{p.method}</span>
                          {p.proofImageURL && (
                            <a href={api.defaults.baseURL + p.proofImageURL} target="_blank" rel="noreferrer" className="ml-2 text-xs text-black font-bold underline">View Proof</a>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${status.color}`}>
                            {status.label}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {(p.status === 'PENDING' || p.status === 'LATE') && (
                            <div className="flex gap-3">
                              <button 
                                onClick={() => approvePayment(p.id).then(() => { fetchLessorPayments(page); fetchSummary(); })}
                                className="text-green-700 font-bold hover:underline text-xs"
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => rejectPayment(p.id).then(() => { fetchLessorPayments(page); fetchSummary(); })}
                                className="text-red-700 font-bold hover:underline text-xs"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {pagination && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">Page {pagination.page} of {pagination.totalPages}</p>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 border border-gray-300 rounded text-xs font-medium disabled:opacity-50 hover:bg-gray-50"
              >
                Previous
              </button>
              <button 
                disabled={page === pagination.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 border border-gray-300 rounded text-xs font-medium disabled:opacity-50 hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentsPage;
